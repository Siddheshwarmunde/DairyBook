import { Controller, Get, Req, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { RolesGuard } from '../../auth/roles/roles.guard';

import { TenantContextService } from '../tenant-context/tenant-context.service';

import { DashboardService } from './dashboard.service';

@Controller('tenant/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly tenantContext: TenantContextService,
  ) {}

  @Get()
  getDashboard(@Req() request: any) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.dashboardService.getDashboard(tenantId);
  }
}
