import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // ---------------------------------------------
  // GET ALL TENANTS
  // ---------------------------------------------

  async findAll() {
    return this.prisma.tenant.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ---------------------------------------------
  // GET ONE TENANT
  // ---------------------------------------------

  async findOne(id: string) {
    const tenant =
      await this.prisma.tenant.findUnique({
        where: {
          id,
        },
      });

    if (!tenant) {
      throw new NotFoundException(
        'Tenant not found',
      );
    }

    return tenant;
  }

  // ---------------------------------------------
  // CREATE TENANT
  // ---------------------------------------------

  async create(dto: CreateTenantDto) {
    const existingTenant =
      await this.prisma.tenant.findFirst({
        where: {
          OR: [
            {
              name: dto.name,
            },
            {
              slug: dto.slug,
            },
          ],
        },
      });

    if (existingTenant) {
      throw new ConflictException(
        'Tenant name or slug already exists',
      );
    }

    return this.prisma.tenant.create({
      data: {
        name: dto.name,
        slug: dto.slug,
      },
    });
  }

  // ---------------------------------------------
  // UPDATE TENANT
  // ---------------------------------------------

  async update(
    id: string,
    dto: UpdateTenantDto,
  ) {
    const tenant =
      await this.prisma.tenant.findUnique({
        where: {
          id,
        },
      });

    if (!tenant) {
      throw new NotFoundException(
        'Tenant not found',
      );
    }

    if (dto.slug) {
      const existingTenant =
        await this.prisma.tenant.findFirst({
          where: {
            slug: dto.slug,
            NOT: {
              id,
            },
          },
        });

      if (existingTenant) {
        throw new ConflictException(
          'Tenant slug already exists',
        );
      }
    }

    return this.prisma.tenant.update({
      where: {
        id,
      },

      data: {
        ...(dto.name !== undefined && {
          name: dto.name,
        }),

        ...(dto.slug !== undefined && {
          slug: dto.slug,
        }),

        ...(dto.status !== undefined && {
          status: dto.status,
        }),
      },
    });
  }
}
