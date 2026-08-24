import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class MilkCollectionsService {
  constructor(private readonly prisma: PrismaService) {}

  // --------------------------------------------------
  // GET ALL MILK COLLECTIONS
  // --------------------------------------------------

  async findAll(tenantId: string) {
    return this.prisma.milkCollection.findMany({
      where: {
        tenantId,
      },
      include: {
        animal: true,
      },
      orderBy: [
        {
          collectionDate: 'desc',
        },
        {
          session: 'asc',
        },
      ],
    });
  }

  // --------------------------------------------------
  // GET ONE MILK COLLECTION
  // --------------------------------------------------

  async findOne(tenantId: string, collectionId: string) {
    const collection = await this.prisma.milkCollection.findFirst({
      where: {
        id: collectionId,
        tenantId,
      },
      include: {
        animal: true,
      },
    });

    if (!collection) {
      throw new NotFoundException('Milk collection not found');
    }

    return collection;
  }

  // --------------------------------------------------
  // CREATE MILK COLLECTION
  // --------------------------------------------------

  async create(
    tenantId: string,
    data: {
      animalId: string;
      collectionDate: string;
      session: string;
      quantityLitres: number;
      fat?: number;
      snf?: number;
      ratePerLitre?: number;
      amount?: number;
      notes?: string;
    },
  ) {
    // --------------------------------------------------
    // Verify animal belongs to this tenant
    // --------------------------------------------------

    const animal = await this.prisma.animal.findFirst({
      where: {
        id: data.animalId,
        tenantId,
      },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found');
    }

    // --------------------------------------------------
    // Prevent duplicate collection
    // --------------------------------------------------

    const collectionDate = new Date(data.collectionDate);

    const existingCollection = await this.prisma.milkCollection.findFirst({
      where: {
        tenantId,
        animalId: data.animalId,
        collectionDate,
        session: data.session,
      },
    });

    if (existingCollection) {
      throw new ConflictException(
        'Milk collection already exists for this animal, date and session',
      );
    }

    // --------------------------------------------------
    // Create collection
    // --------------------------------------------------

    return this.prisma.milkCollection.create({
      data: {
        tenantId,
        animalId: data.animalId,
        collectionDate,
        session: data.session,
        quantityLitres: data.quantityLitres,
        fat: data.fat,
        snf: data.snf,
        ratePerLitre: data.ratePerLitre,
        amount: data.amount,
        notes: data.notes,
      },
      include: {
        animal: true,
      },
    });
  }

  // --------------------------------------------------
  // UPDATE MILK COLLECTION
  // --------------------------------------------------

  async update(
    tenantId: string,
    collectionId: string,
    data: {
      animalId?: string;
      collectionDate?: string;
      session?: string;
      quantityLitres?: number;
      fat?: number;
      snf?: number;
      ratePerLitre?: number;
      amount?: number;
      notes?: string;
    },
  ) {
    // --------------------------------------------------
    // Find existing collection within tenant
    // --------------------------------------------------

    const existing = await this.prisma.milkCollection.findFirst({
      where: {
        id: collectionId,
        tenantId,
      },
    });

    if (!existing) {
      throw new NotFoundException('Milk collection not found');
    }

    const animalId = data.animalId ?? existing.animalId;
    const collectionDate = data.collectionDate
      ? new Date(data.collectionDate)
      : existing.collectionDate;
    const session = data.session ?? existing.session;

    // --------------------------------------------------
    // Verify animal belongs to tenant
    // --------------------------------------------------

    const animal = await this.prisma.animal.findFirst({
      where: {
        id: animalId,
        tenantId,
      },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found');
    }

    // --------------------------------------------------
    // Prevent duplicate collection
    // --------------------------------------------------

    const duplicate = await this.prisma.milkCollection.findFirst({
      where: {
        tenantId,
        animalId,
        collectionDate,
        session,
        NOT: {
          id: collectionId,
        },
      },
    });

    if (duplicate) {
      throw new ConflictException(
        'Milk collection already exists for this animal, date and session',
      );
    }

    // --------------------------------------------------
    // Update collection
    // --------------------------------------------------

    return this.prisma.milkCollection.update({
      where: {
        id: collectionId,
      },
      data: {
        animalId: data.animalId,
        collectionDate: data.collectionDate
          ? new Date(data.collectionDate)
          : undefined,
        session: data.session,
        quantityLitres: data.quantityLitres,
        fat: data.fat,
        snf: data.snf,
        ratePerLitre: data.ratePerLitre,
        amount: data.amount,
        notes: data.notes,
      },
      include: {
        animal: true,
      },
    });
  }

  // --------------------------------------------------
  // DELETE MILK COLLECTION
  // --------------------------------------------------

  async remove(tenantId: string, collectionId: string) {
    const collection = await this.prisma.milkCollection.findFirst({
      where: {
        id: collectionId,
        tenantId,
      },
    });

    if (!collection) {
      throw new NotFoundException('Milk collection not found');
    }

    await this.prisma.milkCollection.delete({
      where: {
        id: collectionId,
      },
    });

    return {
      message: 'Milk collection deleted successfully',
    };
  }
}
