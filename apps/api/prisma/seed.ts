import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';
import { formatCatalogSummary, syncCatalog } from '../src/bootstrap/catalog.js';
import { bootstrapSchool } from '../src/bootstrap/school.js';
import { assertSeedTarget } from '../src/bootstrap/seed-guard.js';
import { env } from '../src/config/env.js';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { MODULES } from '../src/modules/access/permissions/permissions.js';
import { hashPassword } from '../src/modules/auth/session/password.js';

const seedEnvSchema = z.object({
  SEED_ADMIN_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
  SEED_ADMIN_PASSWORD: z.string().min(1),
});

const SCHOOL = {
  name: 'SMK Contoh',
  slug: 'smk-contoh',
  timezone: 'Asia/Jakarta',
  institutionType: 'smk',
  primaryColor: '#1e3a8a',
  accentColor: '#fbbf24',
};

const SECOND_SCHOOL = {
  name: 'SMP Nusantara Contoh',
  slug: 'smp-nusantara',
  timezone: 'Asia/Jakarta',
  institutionType: 'smp',
  primaryColor: '#065f46',
  accentColor: '#f59e0b',
  latitude: -7.7956,
  longitude: 110.3695,
};

const THIRD_SCHOOL = {
  name: 'SD Harapan Nusantara Contoh',
  slug: 'sd-harapan',
  timezone: 'Asia/Jakarta',
  institutionType: 'sd',
  primaryColor: '#7f1d1d',
  accentColor: '#fbbf24',
  latitude: -7.2575,
  longitude: 112.7521,
};

function readSeedEnv(): z.infer<typeof seedEnvSchema> {
  const result = seedEnvSchema.safeParse(process.env);
  if (!result.success) {
    const details = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD wajib diisi dengan benar: ${details}`);
  }
  return result.data;
}

async function main(): Promise<void> {
  const dbName = assertSeedTarget('seed', env);
  const seedEnv = readSeedEnv();

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });
  try {
    console.log(`Seed ke database "${dbName}".`);
    console.log(formatCatalogSummary(await syncCatalog(prisma)));

    const existing = await prisma.school.findFirst({
      where: { OR: [{ slug: SCHOOL.slug }, { name: SCHOOL.name }] },
    });
    if (existing) {
      console.log(`  Sekolah     : ${SCHOOL.name} (${existing.id}) sudah ada`);
      if (process.env.DEMO_MODE === 'true') {
        const passwordHash = await hashPassword(seedEnv.SEED_ADMIN_PASSWORD);
        const existingAdmin = await prisma.user.findUnique({
          where: { email: seedEnv.SEED_ADMIN_EMAIL },
        });
        if (existingAdmin) {
          await prisma.user.update({
            where: { id: existingAdmin.id },
            data: { passwordHash, status: 'ACTIVE', mustChangePassword: false },
          });
          console.log(`  Admin demo  : ${seedEnv.SEED_ADMIN_EMAIL} (sandi disinkronkan)`);
        }
      }
    } else {
      const result = await bootstrapSchool(prisma, {
        name: SCHOOL.name,
        slug: SCHOOL.slug,
        timezone: SCHOOL.timezone,
        institutionType: SCHOOL.institutionType,
        modules: MODULES.map((m) => m.key),
        adminEmail: seedEnv.SEED_ADMIN_EMAIL,
        adminName: 'Admin Sekolah',
        adminPassword: seedEnv.SEED_ADMIN_PASSWORD,
      });
      await prisma.school.update({
        where: { id: result.schoolId },
        data: { primaryColor: SCHOOL.primaryColor, accentColor: SCHOOL.accentColor },
      });
      console.log(`  Sekolah     : ${SCHOOL.name} (${result.schoolId}) dibuat`);
      console.log(`  Admin       : ${result.adminEmail} dibuat`);
      console.log(`  Modul       : ${result.modules.join(', ')}`);
    }

    // Sekolah demo kedua (jenjang SMP) agar fitur multi-sekolah & Panel Pengelola langsung terasa.
    let secondSchoolId: string;
    const existingSecond = await prisma.school.findFirst({
      where: { OR: [{ slug: SECOND_SCHOOL.slug }, { name: SECOND_SCHOOL.name }] },
    });
    if (existingSecond) {
      secondSchoolId = existingSecond.id;
      console.log(`  Sekolah 2   : ${SECOND_SCHOOL.name} (${existingSecond.id}) sudah ada`);
    } else {
      const second = await bootstrapSchool(prisma, {
        name: SECOND_SCHOOL.name,
        slug: SECOND_SCHOOL.slug,
        timezone: SECOND_SCHOOL.timezone,
        institutionType: SECOND_SCHOOL.institutionType,
        modules: MODULES.map((m) => m.key),
        adminEmail: 'admin@smpnusantara.sch.id',
        adminName: 'Admin SMP Nusantara',
        adminPassword: seedEnv.SEED_ADMIN_PASSWORD,
      });
      secondSchoolId = second.schoolId;
      await prisma.school.update({
        where: { id: second.schoolId },
        data: {
          primaryColor: SECOND_SCHOOL.primaryColor,
          accentColor: SECOND_SCHOOL.accentColor,
          latitude: SECOND_SCHOOL.latitude,
          longitude: SECOND_SCHOOL.longitude,
          locationSource: 'MANUAL',
        },
      });
      console.log(`  Sekolah 2   : ${SECOND_SCHOOL.name} (${second.schoolId}) dibuat`);
    }

    // Pastikan akun admin demo utama juga menjadi admin di sekolah kedua agar bisa switch sekolah.
    // Sekolah demo ketiga (jenjang SD) agar demo multi-sekolah mencakup SD, SMP, dan SMK.
    let thirdSchoolId: string;
    const existingThird = await prisma.school.findFirst({
      where: { OR: [{ slug: THIRD_SCHOOL.slug }, { name: THIRD_SCHOOL.name }] },
    });
    if (existingThird) {
      thirdSchoolId = existingThird.id;
      console.log(`  Sekolah 3   : ${THIRD_SCHOOL.name} (${existingThird.id}) sudah ada`);
    } else {
      const third = await bootstrapSchool(prisma, {
        name: THIRD_SCHOOL.name,
        slug: THIRD_SCHOOL.slug,
        timezone: THIRD_SCHOOL.timezone,
        institutionType: THIRD_SCHOOL.institutionType,
        modules: MODULES.map((m) => m.key),
        adminEmail: 'admin@sdharapan.sch.id',
        adminName: 'Admin SD Harapan',
        adminPassword: seedEnv.SEED_ADMIN_PASSWORD,
      });
      thirdSchoolId = third.schoolId;
      await prisma.school.update({
        where: { id: third.schoolId },
        data: {
          primaryColor: THIRD_SCHOOL.primaryColor,
          accentColor: THIRD_SCHOOL.accentColor,
          latitude: THIRD_SCHOOL.latitude,
          longitude: THIRD_SCHOOL.longitude,
          locationSource: 'MANUAL',
        },
      });
      console.log(`  Sekolah 3   : ${THIRD_SCHOOL.name} (${third.schoolId}) dibuat`);
    }

    // Pastikan akun admin demo utama juga menjadi admin di sekolah kedua & ketiga agar bisa switch sekolah.
    const mainAdmin = await prisma.user.findUnique({
      where: { email: seedEnv.SEED_ADMIN_EMAIL },
      select: { id: true },
    });
    const secondAdminRole = await prisma.role.findFirst({
      where: { schoolId: secondSchoolId, systemKey: 'admin' },
      select: { id: true },
    });
    if (mainAdmin && secondAdminRole) {
      const member =
        (await prisma.schoolUser.findUnique({
          where: { schoolId_userId: { schoolId: secondSchoolId, userId: mainAdmin.id } },
          select: { id: true },
        })) ??
        (await prisma.schoolUser.create({
          data: { schoolId: secondSchoolId, userId: mainAdmin.id, status: 'ACTIVE' },
          select: { id: true },
        }));
      const hasRole = await prisma.schoolUserRole.findFirst({
        where: { schoolUserId: member.id, roleId: secondAdminRole.id },
    for (const extraSchoolId of [secondSchoolId, thirdSchoolId]) {
      const adminRole = await prisma.role.findFirst({
        where: { schoolId: extraSchoolId, systemKey: 'admin' },
        select: { id: true },
      });
      if (!hasRole) {
        await prisma.schoolUserRole.create({
          data: {
            schoolId: secondSchoolId,
            schoolUserId: member.id,
            roleId: secondAdminRole.id,
            scopeType: 'SCHOOL',
          },
      if (mainAdmin && adminRole) {
        const member =
          (await prisma.schoolUser.findUnique({
            where: { schoolId_userId: { schoolId: extraSchoolId, userId: mainAdmin.id } },
            select: { id: true },
          })) ??
          (await prisma.schoolUser.create({
            data: { schoolId: extraSchoolId, userId: mainAdmin.id, status: 'ACTIVE' },
            select: { id: true },
          }));
        const hasRole = await prisma.schoolUserRole.findFirst({
          where: { schoolUserId: member.id, roleId: adminRole.id },
          select: { id: true },
        });
        if (!hasRole) {
          await prisma.schoolUserRole.create({
            data: {
              schoolId: extraSchoolId,
              schoolUserId: member.id,
              roleId: adminRole.id,
              scopeType: 'SCHOOL',
            },
          });
        }
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
