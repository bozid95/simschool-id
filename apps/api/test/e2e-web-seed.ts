import { PERMISSIONS, type PermissionCode } from '../src/modules/access/permissions/permissions.js';
import { buildStarterWebsiteConfig } from '../src/modules/blog/website/website-starter-config.js';
import { disconnectTestPrisma, getTestPrisma, resetDatabase } from './db.js';
import {
  createAcademicYear,
  createClassroom,
  createSchool,
  createStudent,
  createUser,
} from './factories.js';
import globalSetup from './global-setup.js';
import { loadTestEnv } from './test-env.js';

async function main(): Promise<void> {
  loadTestEnv();
  await globalSetup();
  await resetDatabase();

  const all: PermissionCode[] = PERMISSIONS.map((p) => p.code);
  const password = 'password-123';

  const school = await createSchool({ name: 'SMK E2E', modules: ['core', 'finance', 'blog'] });
  const prisma = getTestPrisma();
  await prisma.school.update({
    where: { id: school.id },
    data: { slug: 'smk-e2e', institutionType: 'SMK' },
  });
  await prisma.schoolModule.update({
    where: { schoolId_moduleKey: { schoolId: school.id, moduleKey: 'blog' } },
    data: {
      config: buildStarterWebsiteConfig({
        schoolName: 'SMK E2E',
        institutionType: 'SMK',
      }),
    },
  });
  await createUser({ school, permissions: all, email: 'admin@e2e.test', password });
  await createUser({
    school,
    permissions: ['core.student.read'],
    email: 'staf@e2e.test',
    password,
  });
  await createUser({
    school,
    permissions: ['core.student.read'],
    email: 'reset@e2e.test',
    password,
  });

  const schoolC = await createSchool({ name: 'SMP C E2E', modules: ['core', 'attendance'] });
  await createUser({ school: schoolC, permissions: all, email: 'absensi@e2e.test', password });
  const yearC = await createAcademicYear(schoolC, { name: '2026/2027', isActive: true });
  const classA = await createClassroom(schoolC, { name: 'VII A', academicYearId: yearC.id });
  await createClassroom(schoolC, { name: 'VII B', academicYearId: yearC.id });
  for (const [nis, name] of [
    ['9001', 'Ani Lestari'],
    ['9002', 'Budi Santoso'],
    ['9003', 'Citra Dewi'],
  ] as const) {
    await createStudent(schoolC, { nis, name, classroomId: classA.id });
  }
  const teacher = await createUser({
    school: schoolC,
    permissions: [],
    email: 'wali@e2e.test',
    password,
  });
  const homeroomPerms = await getTestPrisma().permission.findMany({
    where: {
      code: { in: ['attendance.record.read', 'attendance.record.write', 'attendance.report.read'] },
    },
  });
  const homeroom = await getTestPrisma().role.create({
    data: {
      schoolId: schoolC.id,
      name: 'Wali kelas',
      permissions: { create: homeroomPerms.map((x) => ({ permissionId: x.id })) },
    },
  });
  await getTestPrisma().schoolUserRole.deleteMany({
    where: { schoolUserId: teacher.schoolUser.id },
  });
  await getTestPrisma().schoolUserRole.create({
    data: {
      schoolId: schoolC.id,
      schoolUserId: teacher.schoolUser.id,
      roleId: homeroom.id,
      scopeType: 'CLASSROOM',
      scopeId: classA.id,
    },
  });

  const schoolB = await createSchool({ name: 'SMA B E2E', modules: ['core', 'finance'] });
  await getTestPrisma().schoolSubscription.updateMany({
    where: { schoolId: schoolB.id, moduleKey: 'finance' },
    data: { endsAt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
  });
  await createUser({ school: schoolB, permissions: all, email: 'b@e2e.test', password });
}

main()
  .then(() => disconnectTestPrisma())
  .catch(async (error: unknown) => {
    console.error(error);
    await disconnectTestPrisma();
    process.exit(1);
  });
