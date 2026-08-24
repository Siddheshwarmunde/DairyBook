import { Controller, Get, Req, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { Roles } from '../auth/roles/roles.decorator';
import { RolesGuard } from '../auth/roles/roles.guard';

import { TenantContextService } from './tenant-context/tenant-context.service';
@Controller('tenant')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class TenantController {
  constructor(private readonly tenantContext: TenantContextService) {}

  @Get('me')
  getMyTenant(@Req() request: any) {
    const membership = this.tenantContext.getMembership(request.user);

    return {
      tenant: membership.tenant,
      role: membership.role,
    };
  }
}
