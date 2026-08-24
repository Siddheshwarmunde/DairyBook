import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class MilkSalesService {
  constructor(private readonly prisma: PrismaService) {}

  // --------------------------------------------------
  // GET ALL
  // --------------------------------------------------

  async findAll(tenantId: string) {
    return this.prisma.milkSale.findMany({
      where: {
        tenantId,
      },
      include: {
        customer: true,
      },
      orderBy: [
        {
          saleDate: 'desc',
        },
        {
          createdAt: 'desc',
        },
      ],
    });
  }

  // --------------------------------------------------
  // GET ONE
  // --------------------------------------------------

  async findOne(tenantId: string, saleId: string) {
    const sale = await this.prisma.milkSale.findFirst({
      where: {
        id: saleId,
        tenantId,
      },
      include: {
        customer: true,
      },
    });

    if (!sale) {
      throw new NotFoundException('Milk sale not found');
    }

    return sale;
  }

  // --------------------------------------------------
  // CREATE
  // --------------------------------------------------

  async create(
    tenantId: string,
    data: {
      customerId: string;
      saleDate: string;
      quantityLitres: number;
      ratePerLitre: number;
      amount: number;
      paymentStatus?: 'UNPAID' | 'PARTIAL' | 'PAID';
      notes?: string;
    },
  ) {
    // --------------------------------------------------
    // Verify customer belongs to current tenant
    // --------------------------------------------------

    const customer = await this.prisma.customer.findFirst({
      where: {
        id: data.customerId,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    // --------------------------------------------------
    // Create sale
    // --------------------------------------------------

    return this.prisma.milkSale.create({
      data: {
        tenantId,
        customerId: data.customerId,
        saleDate: new Date(data.saleDate),
        quantityLitres: data.quantityLitres,
        ratePerLitre: data.ratePerLitre,
        amount: data.amount,
        paymentStatus: data.paymentStatus ?? 'UNPAID',
        notes: data.notes,
      },
      include: {
        customer: true,
      },
    });
  }

  // --------------------------------------------------
  // UPDATE
  // --------------------------------------------------

  async update(
    tenantId: string,
    saleId: string,
    data: {
      saleDate?: string;
      quantityLitres?: number;
      ratePerLitre?: number;
      amount?: number;
      paymentStatus?: 'UNPAID' | 'PARTIAL' | 'PAID';
      notes?: string;
    },
  ) {
    const sale = await this.prisma.milkSale.findFirst({
      where: {
        id: saleId,
        tenantId,
      },
    });

    if (!sale) {
      throw new NotFoundException('Milk sale not found');
    }

    return this.prisma.milkSale.update({
      where: {
        id: sale.id,
      },
      data: {
        saleDate: data.saleDate ? new Date(data.saleDate) : undefined,

        quantityLitres: data.quantityLitres,
        ratePerLitre: data.ratePerLitre,
        amount: data.amount,
        paymentStatus: data.paymentStatus,
        notes: data.notes,
      },
      include: {
        customer: true,
      },
    });
  }

  // --------------------------------------------------
  // DELETE
  // --------------------------------------------------

  async remove(tenantId: string, saleId: string) {
    const sale = await this.prisma.milkSale.findFirst({
      where: {
        id: saleId,
        tenantId,
      },
    });

    if (!sale) {
      throw new NotFoundException('Milk sale not found');
    }

    await this.prisma.milkSale.delete({
      where: {
        id: sale.id,
      },
    });

    return {
      message: 'Milk sale deleted successfully',
    };
  }
}
