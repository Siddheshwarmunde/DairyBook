import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================================================
  // DAILY REPORT
  // ==================================================

  async getDailyReport(tenantId: string, date: string) {
    const startDate = new Date(`${date}T00:00:00.000`);
    const endDate = new Date(`${date}T23:59:59.999`);

    const [milkCollections, milkSales, payments] = await Promise.all([
      this.prisma.milkCollection.findMany({
        where: {
          tenantId,
          collectionDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          animal: true,
        },
        orderBy: [
          {
            session: 'asc',
          },
          {
            collectionDate: 'asc',
          },
        ],
      }),

      this.prisma.milkSale.findMany({
        where: {
          tenantId,
          saleDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          customer: true,
        },
        orderBy: {
          saleDate: 'asc',
        },
      }),

      this.prisma.payment.findMany({
        where: {
          tenantId,
          paymentDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          customer: true,
          milkSale: true,
        },
        orderBy: {
          paymentDate: 'asc',
        },
      }),
    ]);

    const totalMilkCollected = milkCollections.reduce(
      (total, collection) => total + Number(collection.quantityLitres),
      0,
    );

    const morningMilk = milkCollections
      .filter((collection) => collection.session.toUpperCase() === 'MORNING')
      .reduce(
        (total, collection) => total + Number(collection.quantityLitres),
        0,
      );

    const eveningMilk = milkCollections
      .filter((collection) => collection.session.toUpperCase() === 'EVENING')
      .reduce(
        (total, collection) => total + Number(collection.quantityLitres),
        0,
      );

    const totalMilkSoldLitres = milkSales.reduce(
      (total, sale) => total + Number(sale.quantityLitres),
      0,
    );

    const totalMilkSales = milkSales.reduce(
      (total, sale) => total + Number(sale.amount),
      0,
    );

    const totalPayments = payments.reduce(
      (total, payment) => total + Number(payment.amount),
      0,
    );

    return {
      date,

      milkCollection: {
        totalLitres: totalMilkCollected,
        morningLitres: morningMilk,
        eveningLitres: eveningMilk,

        entries: milkCollections.map((collection) => ({
          id: collection.id,
          animalId: collection.animalId,
          animalTagNumber: collection.animal.tagNumber,
          animalName: collection.animal.name,
          session: collection.session,
          quantityLitres: Number(collection.quantityLitres),
          fat: collection.fat ? Number(collection.fat) : null,
          snf: collection.snf ? Number(collection.snf) : null,
          ratePerLitre: collection.ratePerLitre
            ? Number(collection.ratePerLitre)
            : null,
          amount: collection.amount ? Number(collection.amount) : null,
        })),
      },

      sales: {
        totalLitres: totalMilkSoldLitres,
        totalAmount: totalMilkSales,
        count: milkSales.length,

        entries: milkSales.map((sale) => ({
          id: sale.id,
          customerId: sale.customerId,
          customerName: sale.customer.name,
          quantityLitres: Number(sale.quantityLitres),
          ratePerLitre: Number(sale.ratePerLitre),
          amount: Number(sale.amount),
          paymentStatus: sale.paymentStatus,
        })),
      },

      payments: {
        totalAmount: totalPayments,
        count: payments.length,

        entries: payments.map((payment) => ({
          id: payment.id,
          customerId: payment.customerId,
          customerName: payment.customer.name,
          milkSaleId: payment.milkSaleId,
          amount: Number(payment.amount),
          method: payment.method,
          reference: payment.reference,
        })),
      },
    };
  }

  // ==================================================
  // CUSTOMER REPORT
  // ==================================================

  async getCustomerReport(tenantId: string, customerId: string) {
    const customer = await this.prisma.customer.findFirst({
      where: {
        id: customerId,
        tenantId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const [sales, payments] = await Promise.all([
      this.prisma.milkSale.findMany({
        where: {
          customerId,
          tenantId,
        },
        orderBy: {
          saleDate: 'asc',
        },
      }),

      this.prisma.payment.findMany({
        where: {
          customerId,
          tenantId,
        },
        orderBy: {
          paymentDate: 'asc',
        },
      }),
    ]);

    const totalSales = sales.reduce(
      (total, sale) => total + Number(sale.amount),
      0,
    );

    const totalPayments = payments.reduce(
      (total, payment) => total + Number(payment.amount),
      0,
    );

    const outstanding = totalSales - totalPayments;

    return {
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
      },

      summary: {
        totalSales,
        totalPayments,
        outstanding,
      },

      sales: sales.map((sale) => ({
        id: sale.id,
        date: sale.saleDate,
        quantityLitres: Number(sale.quantityLitres),
        ratePerLitre: Number(sale.ratePerLitre),
        amount: Number(sale.amount),
        paymentStatus: sale.paymentStatus,
        notes: sale.notes,
      })),

      payments: payments.map((payment) => ({
        id: payment.id,
        date: payment.paymentDate,
        amount: Number(payment.amount),
        method: payment.method,
        reference: payment.reference,
        milkSaleId: payment.milkSaleId,
        notes: payment.notes,
      })),
    };
  }

  // ==================================================
  // MONTHLY REPORT
  // ==================================================

  async getMonthlyReport(tenantId: string, year: number, month: number) {
    const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));

    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const [
      milkCollections,
      milkSales,
      payments,
      customerCount,
      activeAnimalCount,
    ] = await Promise.all([
      this.prisma.milkCollection.findMany({
        where: {
          tenantId,
          collectionDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: {
          collectionDate: 'asc',
        },
      }),

      this.prisma.milkSale.findMany({
        where: {
          tenantId,
          saleDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: {
          saleDate: 'asc',
        },
      }),

      this.prisma.payment.findMany({
        where: {
          tenantId,
          paymentDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: {
          paymentDate: 'asc',
        },
      }),

      this.prisma.customer.count({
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
    ]);

    const totalMilkCollected = milkCollections.reduce(
      (total, collection) => total + Number(collection.quantityLitres),
      0,
    );

    const morningMilk = milkCollections
      .filter((collection) => collection.session.toUpperCase() === 'MORNING')
      .reduce(
        (total, collection) => total + Number(collection.quantityLitres),
        0,
      );

    const eveningMilk = milkCollections
      .filter((collection) => collection.session.toUpperCase() === 'EVENING')
      .reduce(
        (total, collection) => total + Number(collection.quantityLitres),
        0,
      );

    const totalMilkSold = milkSales.reduce(
      (total, sale) => total + Number(sale.quantityLitres),
      0,
    );

    const totalSalesAmount = milkSales.reduce(
      (total, sale) => total + Number(sale.amount),
      0,
    );

    const totalPayments = payments.reduce(
      (total, payment) => total + Number(payment.amount),
      0,
    );

    const outstanding = totalSalesAmount - totalPayments;

    // ----------------------------------------------
    // DAILY BREAKDOWN
    // ----------------------------------------------

    const dailyMap = new Map<
      string,
      {
        milkCollectedLitres: number;
        milkSoldLitres: number;
        salesAmount: number;
        paymentsReceived: number;
      }
    >();

    for (const collection of milkCollections) {
      const dateKey = collection.collectionDate.toISOString().slice(0, 10);

      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, {
          milkCollectedLitres: 0,
          milkSoldLitres: 0,
          salesAmount: 0,
          paymentsReceived: 0,
        });
      }

      const day = dailyMap.get(dateKey)!;

      day.milkCollectedLitres += Number(collection.quantityLitres);
    }

    for (const sale of milkSales) {
      const dateKey = sale.saleDate.toISOString().slice(0, 10);

      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, {
          milkCollectedLitres: 0,
          milkSoldLitres: 0,
          salesAmount: 0,
          paymentsReceived: 0,
        });
      }

      const day = dailyMap.get(dateKey)!;

      day.milkSoldLitres += Number(sale.quantityLitres);

      day.salesAmount += Number(sale.amount);
    }

    for (const payment of payments) {
      const dateKey = payment.paymentDate.toISOString().slice(0, 10);

      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, {
          milkCollectedLitres: 0,
          milkSoldLitres: 0,
          salesAmount: 0,
          paymentsReceived: 0,
        });
      }

      const day = dailyMap.get(dateKey)!;

      day.paymentsReceived += Number(payment.amount);
    }

    const dailyBreakdown = Array.from(dailyMap.entries())
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, data]) => ({
        date,
        ...data,
      }));

    return {
      year,
      month,

      summary: {
        milkCollectedLitres: totalMilkCollected,

        morningMilkLitres: morningMilk,

        eveningMilkLitres: eveningMilk,

        milkSoldLitres: totalMilkSold,

        salesAmount: totalSalesAmount,

        paymentsReceived: totalPayments,

        outstanding,

        customerCount,

        activeAnimalCount,

        milkCollectionEntries: milkCollections.length,

        salesCount: milkSales.length,

        paymentsCount: payments.length,
      },

      dailyBreakdown,
    };
  }
}
