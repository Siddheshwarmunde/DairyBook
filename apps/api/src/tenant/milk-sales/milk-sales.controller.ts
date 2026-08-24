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

import { CreateMilkSaleDto } from './dto/create-milk-sale.dto/create-milk-sale.dto';
import { UpdateMilkSaleDto } from './dto/update-milk-sale.dto/update-milk-sale.dto';

import { MilkSalesService } from './milk-sales.service';

@Controller('tenant/milk-sales')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class MilkSalesController {
  constructor(
    private readonly milkSalesService: MilkSalesService,
    private readonly tenantContext: TenantContextService,
  ) {}

  // --------------------------------------------------
  // GET /tenant/milk-sales
  // --------------------------------------------------

  @Get()
  findAll(@Req() request: any) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkSalesService.findAll(tenantId);
  }

  // --------------------------------------------------
  // GET /tenant/milk-sales/:id
  // --------------------------------------------------

  @Get(':id')
  findOne(@Req() request: any, @Param('id') saleId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkSalesService.findOne(tenantId, saleId);
  }

  // --------------------------------------------------
  // POST /tenant/milk-sales
  // --------------------------------------------------

  @Post()
  create(@Req() request: any, @Body() body: CreateMilkSaleDto) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkSalesService.create(tenantId, body);
  }

  // --------------------------------------------------
  // PATCH /tenant/milk-sales/:id
  // --------------------------------------------------

  @Patch(':id')
  update(
    @Req() request: any,
    @Param('id') saleId: string,
    @Body() body: UpdateMilkSaleDto,
  ) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkSalesService.update(tenantId, saleId, body);
  }

  // --------------------------------------------------
  // DELETE /tenant/milk-sales/:id
  // --------------------------------------------------

  @Delete(':id')
  remove(@Req() request: any, @Param('id') saleId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkSalesService.remove(tenantId, saleId);
  }
}
