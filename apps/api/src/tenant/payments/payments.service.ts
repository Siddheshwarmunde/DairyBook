import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

import { CreatePaymentDto } from './dto/create-payment.dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto/update-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  // --------------------------------------------------
  // RECALCULATE MILK SALE PAYMENT STATUS
  // --------------------------------------------------

  private async recalculateMilkSaleStatus(
    tenantId: string,
    milkSaleId: string,
  ) {
    const milkSale = await this.prisma.milkSale.findFirst({
      where: {
        id: milkSaleId,
        tenantId,
      },
    });

    if (!milkSale) {
      return;
    }

    const payments = await this.prisma.payment.findMany({
      where: {
        tenantId,
        milkSaleId,
      },
      select: {
        amount: true,
      },
    });

    const totalPaid = payments.reduce(
      (total, payment) => total + Number(payment.amount),
      0,
    );

    const saleAmount = Number(milkSale.amount);

    let paymentStatus: 'UNPAID' | 'PARTIAL' | 'PAID';

    if (totalPaid <= 0) {
      paymentStatus = 'UNPAID';
    } else if (totalPaid < saleAmount) {
      paymentStatus = 'PARTIAL';
    } else {
      paymentStatus = 'PAID';
    }

    await this.prisma.milkSale.update({
      where: {
        id: milkSaleId,
      },
      data: {
        paymentStatus,
      },
    });
  }

  // --------------------------------------------------
  // GET ALL PAYMENTS
  // --------------------------------------------------

  async findAll(tenantId: string) {
    return this.prisma.payment.findMany({
      where: {
        tenantId,
      },
      include: {
        customer: true,
        milkSale: true,
      },
      orderBy: {
        paymentDate: 'desc',
      },
    });
  }

  // --------------------------------------------------
  // GET ONE PAYMENT
  // --------------------------------------------------

  async findOne(tenantId: string, paymentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        tenantId,
      },
      include: {
        customer: true,
        milkSale: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  // --------------------------------------------------
  // CREATE PAYMENT
  // --------------------------------------------------

  async create(tenantId: string, dto: CreatePaymentDto) {
    // Verify customer belongs to tenant
    const customer = await this.prisma.customer.findFirst({
      where: {
        id: dto.customerId,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    let milkSaleId: string | undefined;

    // ------------------------------------------------
    // Verify milk sale if supplied
    // ------------------------------------------------

    if (dto.milkSaleId) {
      const milkSale = await this.prisma.milkSale.findFirst({
        where: {
          id: dto.milkSaleId,
          tenantId,
          customerId: dto.customerId,
        },
      });

      if (!milkSale) {
        throw new NotFoundException('Milk sale not found for this customer');
      }

      // Calculate existing payments
      const existingPayments = await this.prisma.payment.findMany({
        where: {
          tenantId,
          milkSaleId: dto.milkSaleId,
        },
        select: {
          amount: true,
        },
      });

      const alreadyPaid = existingPayments.reduce(
        (total, payment) => total + Number(payment.amount),
        0,
      );

      const saleAmount = Number(milkSale.amount);
      const newPaymentAmount = Number(dto.amount);

      // Prevent overpayment
      if (alreadyPaid + newPaymentAmount > saleAmount) {
        throw new BadRequestException(
          `Payment exceeds outstanding milk sale amount. Outstanding amount: ${(
            saleAmount - alreadyPaid
          ).toFixed(2)}`,
        );
      }

      milkSaleId = dto.milkSaleId;
    }

    // ------------------------------------------------
    // Create payment
    // ------------------------------------------------

    const payment = await this.prisma.payment.create({
      data: {
        tenantId,
        customerId: dto.customerId,
        milkSaleId,
        paymentDate: new Date(dto.paymentDate),
        amount: dto.amount,
        method: dto.method,
        reference: dto.reference,
        notes: dto.notes,
      },
      include: {
        customer: true,
        milkSale: true,
      },
    });

    // ------------------------------------------------
    // Update milk sale status
    // ------------------------------------------------

    if (milkSaleId) {
      await this.recalculateMilkSaleStatus(tenantId, milkSaleId);
    }

    return this.findOne(tenantId, payment.id);
  }

  // --------------------------------------------------
  // UPDATE PAYMENT
  // --------------------------------------------------

  async update(tenantId: string, paymentId: string, dto: UpdatePaymentDto) {
    const existingPayment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        tenantId,
      },
    });

    if (!existingPayment) {
      throw new NotFoundException('Payment not found');
    }

    const oldMilkSaleId = existingPayment.milkSaleId;

    const newMilkSaleId =
      dto.milkSaleId !== undefined
        ? dto.milkSaleId
        : existingPayment.milkSaleId;

    // ------------------------------------------------
    // Validate milk sale
    // ------------------------------------------------

    if (newMilkSaleId) {
      const milkSale = await this.prisma.milkSale.findFirst({
        where: {
          id: newMilkSaleId,
          tenantId,
          customerId: existingPayment.customerId,
        },
      });

      if (!milkSale) {
        throw new NotFoundException('Milk sale not found for this customer');
      }

      // Determine new payment amount
      const newAmount =
        dto.amount !== undefined
          ? Number(dto.amount)
          : Number(existingPayment.amount);

      // Calculate other payments
      const otherPayments = await this.prisma.payment.findMany({
        where: {
          tenantId,
          milkSaleId: newMilkSaleId,
          NOT: {
            id: paymentId,
          },
        },
        select: {
          amount: true,
        },
      });

      const alreadyPaid = otherPayments.reduce(
        (total, payment) => total + Number(payment.amount),
        0,
      );

      const saleAmount = Number(milkSale.amount);

      if (alreadyPaid + newAmount > saleAmount) {
        throw new BadRequestException(
          `Payment exceeds outstanding milk sale amount. Outstanding amount: ${(
            saleAmount - alreadyPaid
          ).toFixed(2)}`,
        );
      }
    }

    // ------------------------------------------------
    // Update payment
    // ------------------------------------------------

    const updatedPayment = await this.prisma.payment.update({
      where: {
        id: paymentId,
      },
      data: {
        milkSaleId: dto.milkSaleId !== undefined ? dto.milkSaleId : undefined,

        paymentDate:
          dto.paymentDate !== undefined ? new Date(dto.paymentDate) : undefined,

        amount: dto.amount !== undefined ? dto.amount : undefined,

        method: dto.method !== undefined ? dto.method : undefined,

        reference: dto.reference !== undefined ? dto.reference : undefined,

        notes: dto.notes !== undefined ? dto.notes : undefined,
      },
    });

    // ------------------------------------------------
    // Recalculate OLD sale
    // ------------------------------------------------

    if (oldMilkSaleId && oldMilkSaleId !== newMilkSaleId) {
      await this.recalculateMilkSaleStatus(tenantId, oldMilkSaleId);
    }

    // ------------------------------------------------
    // Recalculate NEW sale
    // ------------------------------------------------

    if (newMilkSaleId) {
      await this.recalculateMilkSaleStatus(tenantId, newMilkSaleId);
    }

    return this.findOne(tenantId, updatedPayment.id);
  }

  // --------------------------------------------------
  // DELETE PAYMENT
  // --------------------------------------------------

  async remove(tenantId: string, paymentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        tenantId,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    const milkSaleId = payment.milkSaleId;

    await this.prisma.payment.delete({
      where: {
        id: paymentId,
      },
    });

    // Recalculate sale after deletion
    if (milkSaleId) {
      await this.recalculateMilkSaleStatus(tenantId, milkSaleId);
    }

    return {
      message: 'Payment deleted successfully',
    };
  }
}
