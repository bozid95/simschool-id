import type { PrismaClient } from '../../src/generated/prisma/client.js';

const THIRD_SCHOOL_SLUG = 'sd-harapan';

const SD_TEACHERS = [
  {
    nip: '198805102014022001',
    name: 'Ratna Wulandari, S.Pd.SD.',
    gender: 'FEMALE' as const,
    phone: '081355100101',
    email: 'ratna@sdharapan.sch.id',
    subjectSpecialty: 'Guru Kelas I',
  },
  {
    nip: '199002182016031002',
    name: 'Fajar Hidayat, S.Pd.',
    gender: 'MALE' as const,
    phone: '081355100102',
    email: 'fajar@sdharapan.sch.id',
    subjectSpecialty: 'Guru Kelas II',
  },
  {
    nip: '199207252019022003',
    name: 'Niken Pratiwi, S.Pd.',
    gender: 'FEMALE' as const,
    phone: '081355100103',
    email: 'niken@sdharapan.sch.id',
    subjectSpecialty: 'Guru Kelas III',
  },
];

const SD_STUDENTS = [
  {
    nis: 'SD2601',
    nisn: '0185100101',
    name: 'Arjuna Mahendra',
    gender: 'MALE' as const,
    birthDate: '2019-04-12',
    gradeIdx: 0,
    guardian: 'Darmawan Putra',
    phone: '081355200101',
  },
  {
    nis: 'SD2602',
    nisn: '0185100102',
    name: 'Kirana Putri',
    gender: 'FEMALE' as const,
    birthDate: '2019-08-22',
    gradeIdx: 0,
    guardian: 'Siti Aminah',
    phone: '081355200102',
  },
  {
    nis: 'SD2603',
    nisn: '0175100103',
    name: 'Bima Sakti',
    gender: 'MALE' as const,
    birthDate: '2018-02-05',
    gradeIdx: 1,
    guardian: 'Heri Susanto',
    phone: '081355200103',
  },
  {
    nis: 'SD2604',
    nisn: '0175100104',
    name: 'Aurel Azzahra',
    gender: 'FEMALE' as const,
    birthDate: '2018-11-17',
    gradeIdx: 1,
    guardian: 'Lina Marlina',
    phone: '081355200104',
  },
  {
    nis: 'SD2605',
    nisn: '0165100105',
    name: 'Rafa Ramadhan',
    gender: 'MALE' as const,
    birthDate: '2017-06-09',
    gradeIdx: 2,
    guardian: 'Agus Setiawan',
    phone: '081355200105',
  },
  {
    nis: 'SD2606',
    nisn: '0165100106',
    name: 'Salma Nafisa',
    gender: 'FEMALE' as const,
    birthDate: '2017-09-28',
    gradeIdx: 2,
    guardian: 'Yuni Kartika',
    phone: '081355200106',
  },
];

export async function seedThirdDemoSchool(prisma: PrismaClient): Promise<void> {
  const school = await prisma.school.findUnique({
    where: { slug: THIRD_SCHOOL_SLUG },
    select: { id: true, name: true },
  });
  if (!school) return;

  const schoolId = school.id;
  await prisma.school.updateMany({
    where: { id: schoolId, latitude: null },
    data: { latitude: -7.2575, longitude: 112.7521, locationSource: 'MANUAL' },
  });

  const adminMembership = await prisma.schoolUser.findFirst({
    where: { schoolId, status: 'ACTIVE' },
    select: { id: true, userId: true },
  });
  if (!adminMembership) return;

  await prisma.$transaction(
    async (tx) => {
      const year =
        (await tx.academicYear.findUnique({
          where: { schoolId_name: { schoolId, name: '2026/2027' } },
        })) ??
        (await tx.academicYear.create({
          data: {
            schoolId,
            name: '2026/2027',
            startDate: new Date('2026-07-13T00:00:00.000Z'),
            endDate: new Date('2027-06-19T00:00:00.000Z'),
            isActive: true,
          },
        }));

      for (const t of [
        { name: 'Ganjil', start: '2026-07-13', end: '2026-12-19' },
        { name: 'Genap', start: '2027-01-04', end: '2027-06-19' },
      ]) {
        const exists = await tx.term.findUnique({
          where: { academicYearId_name: { academicYearId: year.id, name: t.name } },
        });
        if (!exists) {
          await tx.term.create({
            data: {
              schoolId,
              academicYearId: year.id,
              name: t.name,
              startDate: new Date(`${t.start}T00:00:00.000Z`),
              endDate: new Date(`${t.end}T00:00:00.000Z`),
            },
          });
        }
      }

      const teachers: { id: string }[] = [];
      for (const t of SD_TEACHERS) {
        const teacher =
          (await tx.teacher.findUnique({ where: { schoolId_nip: { schoolId, nip: t.nip } } })) ??
          (await tx.teacher.create({
            data: {
              schoolId,
              nip: t.nip,
              name: t.name,
              gender: t.gender,
              phone: t.phone,
              email: t.email,
              employmentType: 'GTY',
              subjectSpecialty: t.subjectSpecialty,
              status: 'ACTIVE',
            },
          }));
        teachers.push({ id: teacher.id });
      }

      const classrooms: { id: string }[] = [];
      for (let i = 0; i < 3; i++) {
        const levelNum = i + 1;
        const gradeName = `Kelas ${levelNum}`;
        const grade =
          (await tx.gradeLevel.findUnique({
            where: { schoolId_name: { schoolId, name: gradeName } },
          })) ??
          (await tx.gradeLevel.create({
            data: { schoolId, name: gradeName, order: levelNum },
          }));

        const className = `${levelNum}A`;
        const classroom =
          (await tx.classroom.findUnique({
            where: {
              schoolId_academicYearId_name: { schoolId, academicYearId: year.id, name: className },
            },
          })) ??
          (await tx.classroom.create({
            data: {
              schoolId,
              academicYearId: year.id,
              gradeLevelId: grade.id,
              homeroomTeacherId: teachers[i]?.id ?? null,
              name: className,
            },
          }));
        classrooms.push({ id: classroom.id });
      }

      const studentIds: string[] = [];
      for (const s of SD_STUDENTS) {
        const student =
          (await tx.student.findUnique({ where: { schoolId_nis: { schoolId, nis: s.nis } } })) ??
          (await tx.student.create({
            data: {
              schoolId,
              nis: s.nis,
              nisn: s.nisn,
              name: s.name,
              gender: s.gender,
              birthDate: new Date(`${s.birthDate}T00:00:00.000Z`),
              status: 'ACTIVE',
            },
          }));
        studentIds.push(student.id);

        const enrolled = await tx.enrollment.findFirst({
          where: { schoolId, studentId: student.id, academicYearId: year.id },
        });
        if (!enrolled) {
          await tx.enrollment.create({
            data: {
              schoolId,
              studentId: student.id,
              academicYearId: year.id,
              classroomId: classrooms[s.gradeIdx].id,
              startDate: new Date('2026-07-13T00:00:00.000Z'),
              status: 'ACTIVE',
            },
          });
        }

        const existingGuardian = await tx.studentGuardian.findFirst({
          where: { studentId: student.id },
        });
        if (!existingGuardian) {
          const guardian = await tx.guardian.create({
            data: { schoolId, name: s.guardian, phone: s.phone },
          });
          await tx.studentGuardian.create({
            data: {
              schoolId,
              studentId: student.id,
              guardianId: guardian.id,
              relation: 'FATHER',
            },
          });
        }
      }

      // SPP sederhana agar ringkasan keuangan di Panel Pengelola ikut terisi
      const existingInvoices = await tx.invoice.count({ where: { schoolId } });
      if (existingInvoices === 0 && studentIds.length > 0) {
        const feeType =
          (await tx.feeType.findUnique({
            where: { schoolId_code: { schoolId, code: 'SPP' } },
          })) ??
          (await tx.feeType.create({
            data: {
              schoolId,
              code: 'SPP',
              name: 'SPP Bulanan SD',
              recurrence: 'MONTHLY',
              isActive: true,
            },
          }));

        const now = new Date();
        for (let i = 0; i < studentIds.length; i++) {
          const paid = i < 4;
          const invNumber = `INV-SD-${String(i + 1).padStart(4, '0')}`;
          const invoice = await tx.invoice.create({
            data: {
              schoolId,
              studentId: studentIds[i],
              number: invNumber,
              issueDate: now,
              dueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
              total: '250000.00',
              paidAmount: paid ? '250000.00' : '0.00',
              status: paid ? 'PAID' : 'UNPAID',
              items: {
                create: {
                  schoolId,
                  studentId: studentIds[i],
                  feeTypeId: feeType.id,
                  description: 'SPP Bulanan SD (2026-12)',
                  period: '2026-12',
                  amount: '250000.00',
                  discount: '0.00',
                  isActive: true,
                },
              },
            },
          });
          if (paid) {
            const payment = await tx.payment.create({
              data: {
                schoolId,
                studentId: studentIds[i],
                receiptNumber: `KW-SD-${String(i + 1).padStart(4, '0')}`,
                amount: 250000,
                method: 'TRANSFER',
                paidAt: now,
                receivedById: adminMembership.userId,
                status: 'VALID',
              },
            });
            await tx.paymentAllocation.create({
              data: {
                schoolId,
                paymentId: payment.id,
                invoiceId: invoice.id,
                amount: 250000,
              },
            });
          }
        }
      }

      // Konfigurasi Website SD
      await tx.schoolModule.updateMany({
        where: { schoolId, moduleKey: 'blog' },
        data: {
          config: {
            tagline: 'Ceria, Cerdas, dan Berakhlak Mulia',
            heroTitle: 'Selamat Datang di SD Harapan Nusantara Contoh',
            heroSubtitle:
              'Lingkungan belajar dasar yang aman, menyenangkan, dan membangun karakter anak sejak dini.',
            address: 'Jl. Dharmawangsa No. 18, Gubeng, Surabaya 60286',
            phone: '(031) 5031234',
            email: 'info@sdharapan.sch.id',
          },
        },
      });
    },
    { timeout: 30000 },
  );

  console.log(`seed-third-school selesai: ${school.name}`);
}
