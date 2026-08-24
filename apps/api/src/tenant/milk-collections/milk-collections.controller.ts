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

import { CreateMilkCollectionDto } from './dto/create-milk-collection.dto/create-milk-collection.dto';
import { UpdateMilkCollectionDto } from './dto/update-milk-collection.dto/update-milk-collection.dto';

import { MilkCollectionsService } from './milk-collections.service';

@Controller('tenant/milk-collections')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TENANT')
export class MilkCollectionsController {
  constructor(
    private readonly milkCollectionsService: MilkCollectionsService,
    private readonly tenantContext: TenantContextService,
  ) {}

  // --------------------------------------------------
  // GET /tenant/milk-collections
  // --------------------------------------------------

  @Get()
  findAll(@Req() request: any) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkCollectionsService.findAll(tenantId);
  }

  // --------------------------------------------------
  // GET /tenant/milk-collections/:id
  // --------------------------------------------------

  @Get(':id')
  findOne(@Req() request: any, @Param('id') collectionId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkCollectionsService.findOne(tenantId, collectionId);
  }

  // --------------------------------------------------
  // POST /tenant/milk-collections
  // --------------------------------------------------

  @Post()
  create(@Req() request: any, @Body() body: CreateMilkCollectionDto) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkCollectionsService.create(tenantId, body);
  }

  // --------------------------------------------------
  // PATCH /tenant/milk-collections/:id
  // --------------------------------------------------

  @Patch(':id')
  update(
    @Req() request: any,
    @Param('id') collectionId: string,
    @Body() body: UpdateMilkCollectionDto,
  ) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkCollectionsService.update(tenantId, collectionId, body);
  }

  // --------------------------------------------------
  // DELETE /tenant/milk-collections/:id
  // --------------------------------------------------

  @Delete(':id')
  remove(@Req() request: any, @Param('id') collectionId: string) {
    const tenantId = this.tenantContext.getTenantId(request.user);

    return this.milkCollectionsService.remove(tenantId, collectionId);
  }
}
