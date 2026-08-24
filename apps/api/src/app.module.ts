import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PlatformModule } from './platform/platform.module';

import { TenantController } from './tenant/tenant.controller';
import { TenantContextService } from './tenant/tenant-context/tenant-context.service';

import { DashboardController } from './tenant/dashboard/dashboard.controller';
import { DashboardService } from './tenant/dashboard/dashboard.service';

import { CustomersController } from './tenant/customers/customers.controller';
import { CustomersService } from './tenant/customers/customers.service';

import { AnimalsController } from './tenant/animals/animals.controller';
import { AnimalsService } from './tenant/animals/animals.service';

import { MilkCollectionsController } from './tenant/milk-collections/milk-collections.controller';
import { MilkCollectionsService } from './tenant/milk-collections/milk-collections.service';

import { MilkSalesController } from './tenant/milk-sales/milk-sales.controller';
import { MilkSalesService } from './tenant/milk-sales/milk-sales.service';

import { PaymentsController } from './tenant/payments/payments.controller';
import { PaymentsService } from './tenant/payments/payments.service';

import { ReportsController } from './tenant/reports/reports.controller';
import { ReportsService } from './tenant/reports/reports.service';

@Module({
  imports: [PrismaModule, AuthModule, PlatformModule],

  controllers: [
    AppController,
    TenantController,

    DashboardController,

    CustomersController,
    AnimalsController,
    MilkCollectionsController,
    MilkSalesController,
    PaymentsController,

    ReportsController,
  ],

  providers: [
    AppService,
    TenantContextService,

    DashboardService,

    CustomersService,
    AnimalsService,
    MilkCollectionsService,
    MilkSalesService,
    PaymentsService,

    ReportsService,
  ],
})
export class AppModule {}
