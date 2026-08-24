import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { Roles } from '../../auth/roles/roles.decorator';
import { RolesGuard } from '../../auth/roles/roles.guard';

import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantsService } from './tenants.service';

@Controller('platform/tenants')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('PLATFORM')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  // ---------------------------------------------
  // GET ALL TENANTS
  // ---------------------------------------------

  @Get()
  findAll() {
    return this.tenantsService.findAll();
  }

  // ---------------------------------------------
  // GET ONE TENANT
  // ---------------------------------------------

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tenantsService.findOne(id);
  }

  // ---------------------------------------------
  // CREATE TENANT
  // ---------------------------------------------

  @Post()
  create(@Body() dto: CreateTenantDto) {
    return this.tenantsService.create(dto);
  }

  // ---------------------------------------------
  // UPDATE TENANT
  // ---------------------------------------------

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTenantDto) {
    return this.tenantsService.update(id, dto);
  }
}
