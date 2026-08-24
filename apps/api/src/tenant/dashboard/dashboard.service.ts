import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(tenantId: string) {
    const today = new Date();

    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const [
      totalCustomers,
      totalAnimals,
      activeAnimals,
      todayMilk,
      todaySales,
      todayPayments,
      salesTotal,
      paymentsTotal,
    ] = await Promise.all([
      this.prisma.customer.count({
        where: {
          tenantId,
        },
      }),

      this.prisma.animal.count({
        where: {
          tenantId,
        },
      }),

      this.prisma.animal.count({
        where: {
          tenantId,
          status: 'ACTIVE',
        },
      }),

      this.prisma.milkCollection.aggregate({
        where: {
          tenantId,
          collectionDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
        _sum: {
          quantityLitres: true,
        },
      }),

      this.prisma.milkSale.aggregate({
        where: {
          tenantId,
          saleDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
        _sum: {
          amount: true,
          quantityLitres: true,
        },
      }),

      this.prisma.payment.aggregate({
        where: {
          tenantId,
          paymentDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
        _sum: {
          amount: true,
        },
      }),

      this.prisma.milkSale.aggregate({
        where: {
          tenantId,
        },
        _sum: {
          amount: true,
        },
      }),

      this.prisma.payment.aggregate({
        where: {
          tenantId,
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    const totalSales = Number(salesTotal._sum.amount ?? 0);
    const totalPayments = Number(paymentsTotal._sum.amount ?? 0);

    return {
      today: {
        milkCollectedLitres: Number(todayMilk._sum.quantityLitres ?? 0),
        milkSalesLitres: Number(todaySales._sum.quantityLitres ?? 0),
        milkSalesAmount: Number(todaySales._sum.amount ?? 0),
        paymentsReceived: Number(todayPayments._sum.amount ?? 0),
      },

      customers: {
        total: totalCustomers,
        outstanding: totalSales - totalPayments,
      },

      animals: {
        total: totalAnimals,
        active: activeAnimals,
      },
    };
  }
}
