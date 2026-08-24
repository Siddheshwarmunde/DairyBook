import 'dotenv/config';

import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

async function main() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });

  const prisma = new PrismaClient({ adapter });

  // --------------------------------------------------
  // Platform Admin Role
  // --------------------------------------------------

  const platformAdminRole = await prisma.role.upsert({
    where: {
      name_type: {
        name: 'Platform Admin',
        type: 'PLATFORM',
      },
    },
    update: {},
    create: {
      name: 'Platform Admin',
      description: 'Full platform-level administration',
      type: 'PLATFORM',
    },
  });

  // --------------------------------------------------
  // Platform Admin User
  // --------------------------------------------------

  const platformAdminPasswordHash = await bcrypt.hash('Admin@12345', 12);

  const platformAdmin = await prisma.user.upsert({
    where: {
      email: 'admin@dairybook.com',
    },
    update: {
      passwordHash: platformAdminPasswordHash,
      firstName: 'Platform',
      lastName: 'Administrator',
      status: 'ACTIVE',
    },
    create: {
      email: 'admin@dairybook.com',
      passwordHash: platformAdminPasswordHash,
      firstName: 'Platform',
      lastName: 'Administrator',
      status: 'ACTIVE',
    },
  });

  // --------------------------------------------------
  // Assign Platform Admin Role
  // --------------------------------------------------

  await prisma.userPlatformRole.upsert({
    where: {
      userId_roleId: {
        userId: platformAdmin.id,
        roleId: platformAdminRole.id,
      },
    },
    update: {},
    create: {
      userId: platformAdmin.id,
      roleId: platformAdminRole.id,
    },
  });

  // --------------------------------------------------
  // Tenant Admin Role
  // --------------------------------------------------

  const tenantAdminRole = await prisma.role.upsert({
    where: {
      name_type: {
        name: 'Tenant Admin',
        type: 'TENANT',
      },
    },
    update: {},
    create: {
      name: 'Tenant Admin',
      description: 'Full administration within a tenant',
      type: 'TENANT',
    },
  });

  // ==================================================
  // ANAND DAIRY
  // ==================================================

  // --------------------------------------------------
  // Anand Dairy Tenant
  // --------------------------------------------------

  const anandDairy = await prisma.tenant.findUnique({
    where: {
      slug: 'anand-dairy',
    },
  });

  if (!anandDairy) {
    throw new Error(
      'Tenant "anand-dairy" not found. Create the tenant before running the seed.',
    );
  }

  // --------------------------------------------------
  // Anand Dairy Admin
  // --------------------------------------------------

  const anandAdminPasswordHash = await bcrypt.hash('TenantAdmin@12345', 12);

  const anandAdmin = await prisma.user.upsert({
    where: {
      email: 'admin@ananddairy.com',
    },
    update: {
      passwordHash: anandAdminPasswordHash,
      firstName: 'Anand Dairy',
      lastName: 'Administrator',
      status: 'ACTIVE',
    },
    create: {
      email: 'admin@ananddairy.com',
      passwordHash: anandAdminPasswordHash,
      firstName: 'Anand Dairy',
      lastName: 'Administrator',
      status: 'ACTIVE',
    },
  });

  // --------------------------------------------------
  // Anand Dairy Admin Membership
  // --------------------------------------------------

  await prisma.tenantMembership.upsert({
    where: {
      tenantId_userId: {
        tenantId: anandDairy.id,
        userId: anandAdmin.id,
      },
    },
    update: {
      roleId: tenantAdminRole.id,
    },
    create: {
      tenantId: anandDairy.id,
      userId: anandAdmin.id,
      roleId: tenantAdminRole.id,
    },
  });

  // ==================================================
  // BHARAT DAIRY
  // ==================================================

  // --------------------------------------------------
  // Bharat Dairy Tenant
  // --------------------------------------------------

  const bharatDairy = await prisma.tenant.upsert({
    where: {
      slug: 'bharat-dairy',
    },
    update: {
      name: 'Bharat Dairy',
      status: 'TRIAL',
    },
    create: {
      name: 'Bharat Dairy',
      slug: 'bharat-dairy',
      status: 'TRIAL',
    },
  });

  // --------------------------------------------------
  // Bharat Dairy Admin
  // --------------------------------------------------

  const bharatAdminPasswordHash = await bcrypt.hash('TenantAdmin@12345', 12);

  const bharatAdmin = await prisma.user.upsert({
    where: {
      email: 'admin@bharatdairy.com',
    },
    update: {
      passwordHash: bharatAdminPasswordHash,
      firstName: 'Bharat Dairy',
      lastName: 'Administrator',
      status: 'ACTIVE',
    },
    create: {
      email: 'admin@bharatdairy.com',
      passwordHash: bharatAdminPasswordHash,
      firstName: 'Bharat Dairy',
      lastName: 'Administrator',
      status: 'ACTIVE',
    },
  });

  // --------------------------------------------------
  // Bharat Dairy Admin Membership
  // --------------------------------------------------

  await prisma.tenantMembership.upsert({
    where: {
      tenantId_userId: {
        tenantId: bharatDairy.id,
        userId: bharatAdmin.id,
      },
    },
    update: {
      roleId: tenantAdminRole.id,
    },
    create: {
      tenantId: bharatDairy.id,
      userId: bharatAdmin.id,
      roleId: tenantAdminRole.id,
    },
  });

  // --------------------------------------------------
  // Output
  // --------------------------------------------------

  console.log('========================================');
  console.log('PLATFORM');
  console.log('========================================');

  console.log('Platform role:', platformAdminRole.id);
  console.log('Platform admin:', platformAdmin.id);
  console.log('Platform admin email:', platformAdmin.email);

  console.log('');
  console.log('========================================');
  console.log('TENANT ROLE');
  console.log('========================================');

  console.log('Tenant role:', tenantAdminRole.id);
  console.log('Tenant role name:', tenantAdminRole.name);

  console.log('');
  console.log('========================================');
  console.log('ANAND DAIRY');
  console.log('========================================');

  console.log('Tenant:', anandDairy.id);
  console.log('Tenant name:', anandDairy.name);

  console.log('Tenant admin:', anandAdmin.id);
  console.log('Tenant admin email:', anandAdmin.email);

  console.log('');
  console.log('========================================');
  console.log('BHARAT DAIRY');
  console.log('========================================');

  console.log('Tenant:', bharatDairy.id);
  console.log('Tenant name:', bharatDairy.name);

  console.log('Tenant admin:', bharatAdmin.id);
  console.log('Tenant admin email:', bharatAdmin.email);

  console.log('');
  console.log('========================================');
  console.log('SEED COMPLETE');
  console.log('========================================');

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  process.exit(1);
});
