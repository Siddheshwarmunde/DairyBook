import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { RolesGuard } from '../../auth/roles/roles.guard';

import { TenantContextService } from '../tenant-context/tenant-context.service';
import { PaymentsService } from './payments.service';

import { CreatePaymentDto } from './dto/create-payment.dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto/update-payment.dto';

@Controller('tenant/payments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly tenantContext: TenantContextService,
  ) {}

  // --------------------------------------------------
  // GET /tenant/payments
  // --------------------------------------------------

  @Get()
  findAll(@Req() request: any) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.paymentsService.findAll(tenantId);
  }

  // --------------------------------------------------
  // GET /tenant/payments/:id
  // --------------------------------------------------

  @Get(':id')
  findOne(@Req() request: any, @Param('id') paymentId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.paymentsService.findOne(tenantId, paymentId);
  }

  // --------------------------------------------------
  // POST /tenant/payments
  // --------------------------------------------------

  @Post()
  create(@Req() request: any, @Body() dto: CreatePaymentDto) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.paymentsService.create(tenantId, dto);
  }

  // --------------------------------------------------
  // PATCH /tenant/payments/:id
  // --------------------------------------------------

  @Patch(':id')
  update(
    @Req() request: any,
    @Param('id') paymentId: string,
    @Body() dto: UpdatePaymentDto,
  ) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.paymentsService.update(tenantId, paymentId, dto);
  }

  // --------------------------------------------------
  // DELETE /tenant/payments/:id
  // --------------------------------------------------

  @Delete(':id')
  remove(@Req() request: any, @Param('id') paymentId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.paymentsService.remove(tenantId, paymentId);
  }
}
