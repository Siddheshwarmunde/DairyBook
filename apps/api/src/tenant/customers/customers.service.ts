import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

import { CreateCustomerDto } from './dto/create-customer.dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string) {
    const customers = await this.prisma.customer.findMany({
      where: {
        tenantId,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return {
      value: customers,
      Count: customers.length,
    };
  }

  async findOne(id: string, tenantId: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async create(dto: CreateCustomerDto, tenantId: string) {
    const existingCustomer = await this.prisma.customer.findFirst({
      where: {
        tenantId,
        phone: dto.phone,
      },
    });

    if (existingCustomer && dto.phone) {
      throw new ConflictException(
        'A customer with this phone number already exists',
      );
    }

    return this.prisma.customer.create({
      data: {
        tenantId,
        name: dto.name,
        phone: dto.phone,
      },
    });
  }

  async update(id: string, dto: UpdateCustomerDto, tenantId: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    if (dto.phone) {
      const existingCustomer = await this.prisma.customer.findFirst({
        where: {
          tenantId,
          phone: dto.phone,
          NOT: {
            id,
          },
        },
      });

      if (existingCustomer) {
        throw new ConflictException(
          'A customer with this phone number already exists',
        );
      }
    }

    return this.prisma.customer.update({
      where: {
        id,
      },
      data: {
        ...(dto.name !== undefined && {
          name: dto.name,
        }),
        ...(dto.phone !== undefined && {
          phone: dto.phone,
        }),
      },
    });
  }

  async remove(id: string, tenantId: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    await this.prisma.customer.delete({
      where: {
        id,
      },
    });

    return {
      message: 'Customer deleted successfully',
    };
  }

  async getOutstanding(customerId: string, tenantId: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id: customerId,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const sales = await this.prisma.milkSale.aggregate({
      where: {
        customerId,
        tenantId,
      },
      _sum: {
        amount: true,
      },
    });

    const payments = await this.prisma.payment.aggregate({
      where: {
        customerId,
        tenantId,
      },
      _sum: {
        amount: true,
      },
    });

    const totalSales = sales._sum.amount ?? 0;
    const totalPayments = payments._sum.amount ?? 0;

    const outstanding = Number(totalSales) - Number(totalPayments);

    return {
      customerId: customer.id,
      customerName: customer.name,
      totalSales,
      totalPayments,
      outstanding,
    };
  }

  async getLedger(customerId: string, tenantId: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id: customerId,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const sales = await this.prisma.milkSale.findMany({
      where: {
        customerId,
        tenantId,
      },
      orderBy: {
        saleDate: 'asc',
      },
    });

    const payments = await this.prisma.payment.findMany({
      where: {
        customerId,
        tenantId,
      },
      orderBy: {
        paymentDate: 'asc',
      },
    });

    const entries = [
      ...sales.map((sale) => ({
        date: sale.saleDate,
        type: 'SALE',
        description: 'Milk Sale',
        referenceId: sale.id,
        debit: Number(sale.amount),
        credit: 0,
      })),

      ...payments.map((payment) => ({
        date: payment.paymentDate,
        type: 'PAYMENT',
        description: `Payment - ${payment.method}`,
        referenceId: payment.id,
        debit: 0,
        credit: Number(payment.amount),
      })),
    ];

    entries.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    let balance = 0;

    const ledger = entries.map((entry) => {
      balance += entry.debit - entry.credit;

      return {
        ...entry,
        balance,
      };
    });

    return {
      customerId: customer.id,
      customerName: customer.name,
      ledger,
      outstanding: balance,
    };
  }
}
