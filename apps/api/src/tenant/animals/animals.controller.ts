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

import { CreateAnimalDto } from './dto/create-animal.dto/create-animal.dto';
import { UpdateAnimalDto } from './dto/update-animal.dto/update-animal.dto';

import { AnimalsService } from './animals.service';

@Controller('tenant/animals')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class AnimalsController {
  constructor(
    private readonly animalsService: AnimalsService,
    private readonly tenantContext: TenantContextService,
  ) {}

  // --------------------------------------------------
  // GET /tenant/animals
  // --------------------------------------------------

  @Get()
  findAll(@Req() request: any) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.animalsService.findAll(tenantId);
  }

  // --------------------------------------------------
  // GET /tenant/animals/:id
  // --------------------------------------------------

  @Get(':id')
  findOne(@Req() request: any, @Param('id') animalId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.animalsService.findOne(tenantId, animalId);
  }

  // --------------------------------------------------
  // POST /tenant/animals
  // --------------------------------------------------

  @Post()
  create(@Req() request: any, @Body() body: CreateAnimalDto) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.animalsService.create(tenantId, body);
  }

  // --------------------------------------------------
  // PATCH /tenant/animals/:id
  // --------------------------------------------------

  @Patch(':id')
  update(
    @Req() request: any,
    @Param('id') animalId: string,
    @Body() body: UpdateAnimalDto,
  ) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.animalsService.update(tenantId, animalId, body);
  }

  // --------------------------------------------------
  // DELETE /tenant/animals/:id
  // --------------------------------------------------

  @Delete(':id')
  remove(@Req() request: any, @Param('id') animalId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.animalsService.remove(tenantId, animalId);
  }
}
