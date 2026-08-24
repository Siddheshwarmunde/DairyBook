import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { RolesGuard } from '../../auth/roles/roles.guard';

import { TenantContextService } from '../tenant-context/tenant-context.service';

import { ReportsService } from './reports.service';

@Controller('tenant/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly tenantContext: TenantContextService,
  ) {}

  // ==================================================
  // DAILY REPORT
  // GET /tenant/reports/daily?date=2026-08-21
  // ==================================================

  @Get('daily')
  getDailyReport(@Req() request: any, @Query('date') date: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.reportsService.getDailyReport(tenantId, date);
  }

  // ==================================================
  // CUSTOMER REPORT
  // GET /tenant/reports/customer/:customerId
  // ==================================================

  @Get('customer/:customerId')
  getCustomerReport(
    @Req() request: any,
    @Param('customerId') customerId: string,
  ) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.reportsService.getCustomerReport(tenantId, customerId);
  }

  // ==================================================
  // MONTHLY REPORT
  // GET /tenant/reports/monthly?year=2026&month=8
  // ==================================================

  @Get('monthly')
  getMonthlyReport(
    @Req() request: any,
    @Query('year') year: string,
    @Query('month') month: string,
  ) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.reportsService.getMonthlyReport(
      tenantId,
      Number(year),
      Number(month),
    );
  }
}
