import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnimalsService {
  constructor(private readonly prisma: PrismaService) {}

  // --------------------------------------------------
  // GET ALL ANIMALS
  // --------------------------------------------------

  async findAll(tenantId: string) {
    return this.prisma.animal.findMany({
      where: {
        tenantId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // --------------------------------------------------
  // GET ONE ANIMAL
  // --------------------------------------------------

  async findOne(tenantId: string, animalId: string) {
    const animal = await this.prisma.animal.findFirst({
      where: {
        id: animalId,
        tenantId,
      },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found');
    }

    return animal;
  }

  // --------------------------------------------------
  // CREATE ANIMAL
  // --------------------------------------------------

  async create(
    tenantId: string,
    data: {
      tagNumber: string;
      name?: string;
      type: string;
      breed?: string;
      gender: string;
      dateOfBirth?: string;
      status?: string;
      notes?: string;
    },
  ) {
    const existingAnimal = await this.prisma.animal.findFirst({
      where: {
        tenantId,
        tagNumber: data.tagNumber,
      },
    });

    if (existingAnimal) {
      throw new ConflictException(
        'An animal with this tag number already exists',
      );
    }

    return this.prisma.animal.create({
      data: {
        tenantId,
        tagNumber: data.tagNumber,
        name: data.name,
        type: data.type,
        breed: data.breed,
        gender: data.gender,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        status: data.status ?? 'ACTIVE',
        notes: data.notes,
      },
    });
  }

  // --------------------------------------------------
  // UPDATE ANIMAL
  // --------------------------------------------------

  async update(
    tenantId: string,
    animalId: string,
    data: {
      tagNumber?: string;
      name?: string;
      type?: string;
      breed?: string;
      gender?: string;
      dateOfBirth?: string;
      status?: string;
      notes?: string;
    },
  ) {
    const animal = await this.prisma.animal.findFirst({
      where: {
        id: animalId,
        tenantId,
      },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found');
    }

    if (data.tagNumber && data.tagNumber !== animal.tagNumber) {
      const duplicate = await this.prisma.animal.findFirst({
        where: {
          tenantId,
          tagNumber: data.tagNumber,
          NOT: {
            id: animalId,
          },
        },
      });

      if (duplicate) {
        throw new ConflictException(
          'An animal with this tag number already exists',
        );
      }
    }

    return this.prisma.animal.update({
      where: {
        id: animalId,
      },
      data: {
        tagNumber: data.tagNumber,
        name: data.name,
        type: data.type,
        breed: data.breed,
        gender: data.gender,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        status: data.status,
        notes: data.notes,
      },
    });
  }

  // --------------------------------------------------
  // DELETE ANIMAL
  // --------------------------------------------------

  async remove(tenantId: string, animalId: string) {
    const animal = await this.prisma.animal.findFirst({
      where: {
        id: animalId,
        tenantId,
      },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found');
    }

    await this.prisma.animal.delete({
      where: {
        id: animalId,
      },
    });

    return {
      message: 'Animal deleted successfully',
    };
  }
}
