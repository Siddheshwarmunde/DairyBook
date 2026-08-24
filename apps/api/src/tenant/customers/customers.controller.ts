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

import { CustomersService } from './customers.service';

import { CreateCustomerDto } from './dto/create-customer.dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto/update-customer.dto';

@Controller('tenant/customers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class CustomersController {
  constructor(
    private readonly customersService: CustomersService,
    private readonly tenantContext: TenantContextService,
  ) {}

  @Get()
  findAll(@Req() request: any) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.customersService.findAll(tenantId);
  }

  @Get(':id/outstanding')
  getOutstanding(@Req() request: any, @Param('id') id: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.customersService.getOutstanding(id, tenantId);
  }

  @Get(':id/ledger')
  getLedger(@Req() request: any, @Param('id') id: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.customersService.getLedger(id, tenantId);
  }

  @Get(':id')
  findOne(@Req() request: any, @Param('id') id: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.customersService.findOne(id, tenantId);
  }

  @Post()
  create(@Req() request: any, @Body() dto: CreateCustomerDto) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.customersService.create(dto, tenantId);
  }

  @Patch(':id')
  update(
    @Req() request: any,
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.customersService.update(id, dto, tenantId);
  }

  @Delete(':id')
  remove(@Req() request: any, @Param('id') id: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.customersService.remove(id, tenantId);
  }
}
