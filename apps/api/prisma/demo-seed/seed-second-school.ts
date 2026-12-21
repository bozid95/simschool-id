import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { seedAcademicExtra } from './seed-academic-extra.js';
import { seedCommunityExtra } from './seed-community-extra.js';
import { seedServicesExtra } from './seed-services-extra.js';

const SECOND_SCHOOL_SLUG = 'smp-nusantara';
const YEAR = { name: '2026/2027', start: '2026-07-13', end: '2027-06-30' };
const ENROLL_START = '2026-07-13';

const TERMS = [
  { name: 'Ganjil', start: '2026-07-13', end: '2026-12-19' },
  { name: 'Genap', start: '2027-01-04', end: '2027-06-30' },
];

const GRADES = [
  { name: 'VII', order: 1, birthYear: 2013 },
  { name: 'VIII', order: 2, birthYear: 2012 },
  { name: 'IX', order: 3, birthYear: 2011 },
];

const SMP_TEACHERS = [
  {
    nip: '198404112009021011',
    nuptk: '4143762663110091',
    name: 'Agus Setiawan, S.Pd., M.Pd.',
    gender: 'MALE' as const,
    phone: '081328100201',
    email: 'agus.setiawan@smpnusantara.sch.id',
    employmentType: 'PNS',
    subjectSpecialty: 'Matematika',
  },
  {
    nip: '198609182011012012',
    nuptk: '6250764665210092',
    name: 'Ratna Wulandari, S.Pd.',
    gender: 'FEMALE' as const,
    phone: '081328100202',
    email: 'ratna.wulandari@smpnusantara.sch.id',
    employmentType: 'PNS',
    subjectSpecialty: 'Ilmu Pengetahuan Alam',
  },
  {
    nip: '199102072019031013',
    nuptk: '8539769670110093',
    name: 'Fajar Nugroho, S.Pd.',
    gender: 'MALE' as const,
    phone: '081328100203',
    email: 'fajar.nugroho@smpnusantara.sch.id',
    employmentType: 'PPPK',
    subjectSpecialty: 'Bahasa Indonesia',
  },
  {
    nip: '199307252020122014',
    nuptk: '9057771672210094',
    name: 'Larasati Putri, S.Pd.',
    gender: 'FEMALE' as const,
    phone: '081328100204',
    email: 'larasati.putri@smpnusantara.sch.id',
    employmentType: 'PPPK',
    subjectSpecialty: 'Bahasa Inggris',
  },
];

const SMP_STUDENTS = [
  {
    nis: '261001',
    nisn: '0135100101',
    name: 'Bima Mahendra',
    gender: 'MALE' as const,
    gradeIdx: 0,
    guardian: 'Slamet Mahendra',
    phone: '081392001001',
  },
  {
    nis: '261002',
    nisn: '0135100102',
    name: 'Kirana Sekar Ayu',
    gender: 'FEMALE' as const,
    gradeIdx: 0,
    guardian: 'Siti Aminah',
    phone: '081392001002',
  },
  {
    nis: '261003',
    nisn: '0135100103',
    name: 'Galang Pradipta',
    gender: 'MALE' as const,
    gradeIdx: 0,
    guardian: 'Haryanto Pradipta',
    phone: '081392001003',
  },
  {
    nis: '261004',
    nisn: '0135100104',
    name: 'Nayla Azzahra',
    gender: 'FEMALE' as const,
    gradeIdx: 0,
    guardian: 'Nurhayati',
    phone: '081392001004',
  },
  {
    nis: '261005',
    nisn: '0125100105',
    name: 'Raka Danendra',
    gender: 'MALE' as const,
    gradeIdx: 1,
    guardian: 'Darmawan',
    phone: '081392001005',
  },
  {
    nis: '261006',
    nisn: '0125100106',
    name: 'Aulia Ramadhani',
    gender: 'FEMALE' as const,
    gradeIdx: 1,
    guardian: 'Endang Sulistyowati',
    phone: '081392001006',
  },
  {
    nis: '261007',
    nisn: '0125100107',
    name: 'Satria Wicaksono',
    gender: 'MALE' as const,
    gradeIdx: 1,
    guardian: 'Bambang Wicaksono',
    phone: '081392001007',
  },
  {
    nis: '261008',
    nisn: '0125100108',
    name: 'Citra Kusuma Dewi',
    gender: 'FEMALE' as const,
    gradeIdx: 1,
    guardian: 'Tri Wahyuni',
    phone: '081392001008',
  },
  {
    nis: '261009',
    nisn: '0115100109',
    name: 'Bagas Kurniawan',
    gender: 'MALE' as const,
    gradeIdx: 2,
    guardian: 'Joko Kurniawan',
    phone: '081392001009',
  },
  {
    nis: '261010',
    nisn: '0115100110',
    name: 'Sekar Arum Sari',
    gender: 'FEMALE' as const,
    gradeIdx: 2,
    guardian: 'Wiwik Sari',
    phone: '081392001010',
  },
  {
    nis: '261011',
    nisn: '0115100111',
    name: 'Dimas Arya Pratama',
    gender: 'MALE' as const,
    gradeIdx: 2,
    guardian: 'Eko Pratama',
    phone: '081392001011',
  },
  {
    nis: '261012',
    nisn: '0115100112',
    name: 'Tiara Maharani',
    gender: 'FEMALE' as const,
    gradeIdx: 2,
    guardian: 'Rini Maharani',
    phone: '081392001012',
  },
];

export async function seedSecondDemoSchool(prisma: PrismaClient): Promise<void> {
  const school = await prisma.school.findUnique({
    where: { slug: SECOND_SCHOOL_SLUG },
    select: { id: true, name: true },
  });
  if (!school) return;

  const schoolId = school.id;
  const adminMembership = await prisma.schoolUser.findFirst({
    where: { schoolId, status: 'ACTIVE' },
    select: { id: true, userId: true },
  });
  if (!adminMembership) return;

  await prisma.$transaction(
    async (tx) => {
      const year =
        (await tx.academicYear.findUnique({
          where: { schoolId_name: { schoolId, name: YEAR.name } },
        })) ??
        (await tx.academicYear.create({
          data: {
            schoolId,
            name: YEAR.name,
            startDate: new Date(YEAR.start),
            endDate: new Date(YEAR.end),
            isActive: true,
          },
        }));

      for (const [idx, t] of TERMS.entries()) {
        const exists = await tx.term.findUnique({
          where: { academicYearId_name: { academicYearId: year.id, name: t.name } },
        });
        if (!exists) {
          await tx.term.create({
            data: {
              schoolId,
              academicYearId: year.id,
              name: t.name,
              startDate: new Date(t.start),
              endDate: new Date(t.end),
              isActive: idx === 0,
            },
          });
        }
      }

      const grades = [];
      for (const g of GRADES) {
        const row =
          (await tx.gradeLevel.findUnique({
            where: { schoolId_name: { schoolId, name: g.name } },
          })) ??
          (await tx.gradeLevel.create({
            data: { schoolId, name: g.name, order: g.order },
          }));
        grades.push(row);
      }

      const teachers = [];
      for (const t of SMP_TEACHERS) {
        const row =
          (await tx.teacher.findUnique({
            where: { schoolId_nip: { schoolId, nip: t.nip } },
          })) ??
          (await tx.teacher.create({
            data: {
              schoolId,
              nip: t.nip,
              nuptk: t.nuptk,
              name: t.name,
              gender: t.gender,
              phone: t.phone,
              email: t.email,
              employmentType: t.employmentType,
              subjectSpecialty: t.subjectSpecialty,
              status: 'ACTIVE',
            },
          }));
        teachers.push(row);
      }

      const classrooms = [];
      for (const [idx, g] of grades.entries()) {
        const name = `${g.name} A`;
        const row =
          (await tx.classroom.findUnique({
            where: { schoolId_academicYearId_name: { schoolId, academicYearId: year.id, name } },
          })) ??
          (await tx.classroom.create({
            data: {
              schoolId,
              academicYearId: year.id,
              gradeLevelId: g.id,
              majorId: null,
              name,
              capacity: 32,
              homeroomTeacherId: teachers[idx % teachers.length]?.id ?? null,
            },
          }));
        classrooms.push(row);
      }

      const students = [];
      for (const [idx, s] of SMP_STUDENTS.entries()) {
        const student =
          (await tx.student.findUnique({
            where: { schoolId_nis: { schoolId, nis: s.nis } },
          })) ??
          (await tx.student.create({
            data: {
              schoolId,
              nis: s.nis,
              nisn: s.nisn,
              name: s.name,
              gender: s.gender,
              birthDate: new Date(`${GRADES[s.gradeIdx].birthYear}-0${(idx % 9) + 1}-14`),
              birthPlace: 'Yogyakarta',
              address: `Jl. Kaliurang KM ${idx + 3}, Sleman, DI Yogyakarta`,
              phone: s.phone,
              status: 'ACTIVE',
            },
          }));
        students.push(student);

        const existingLink = await tx.studentGuardian.findFirst({
          where: { studentId: student.id },
        });
        if (!existingLink) {
          const guardian = await tx.guardian.create({
            data: {
              schoolId,
              name: s.guardian,
              phone: s.phone,
              address: `Jl. Kaliurang KM ${idx + 3}, Sleman, DI Yogyakarta`,
            },
          });
          await tx.studentGuardian.create({
            data: {
              schoolId,
              studentId: student.id,
              guardianId: guardian.id,
              relation: idx % 2 === 0 ? 'FATHER' : 'MOTHER',
              isPrimary: true,
            },
          });
        }

        const classroom = classrooms[s.gradeIdx];
        const existingEnrollment = await tx.enrollment.findFirst({
          where: { schoolId, studentId: student.id, classroomId: classroom.id },
        });
        if (!existingEnrollment) {
          await tx.enrollment.create({
            data: {
              schoolId,
              studentId: student.id,
              classroomId: classroom.id,
              academicYearId: year.id,
              startDate: new Date(ENROLL_START),
              status: 'ACTIVE',
            },
          });
        }
      }

      // Keuangan ringkas: 1 jenis biaya SPP, 6 tagihan, 4 pembayaran
      const spp =
        (await tx.feeType.findUnique({
          where: { schoolId_code: { schoolId, code: 'SPP' } },
        })) ??
        (await tx.feeType.create({
          data: {
            schoolId,
            code: 'SPP',
            name: 'SPP Bulanan',
            recurrence: 'MONTHLY',
            isActive: true,
          },
        }));

      const sampleInvoices = [
        {
          student: students[0],
          num: 'INV/2026/11/0001',
          period: '2026-11',
          total: '200000.00',
          paid: '200000.00',
          status: 'PAID' as const,
          rcp: 'KW/2026/0001',
          method: 'TRANSFER' as const,
        },
        {
          student: students[1],
          num: 'INV/2026/11/0002',
          period: '2026-11',
          total: '200000.00',
          paid: '200000.00',
          status: 'PAID' as const,
          rcp: 'KW/2026/0002',
          method: 'CASH' as const,
        },
        {
          student: students[2],
          num: 'INV/2026/11/0003',
          period: '2026-11',
          total: '200000.00',
          paid: '100000.00',
          status: 'PARTIAL' as const,
          rcp: 'KW/2026/0003',
          method: 'CASH' as const,
        },
        {
          student: students[4],
          num: 'INV/2026/12/0001',
          period: '2026-12',
          total: '200000.00',
          paid: '200000.00',
          status: 'PAID' as const,
          rcp: 'KW/2026/0004',
          method: 'TRANSFER' as const,
        },
        {
          student: students[5],
          num: 'INV/2026/12/0002',
          period: '2026-12',
          total: '200000.00',
          paid: '0.00',
          status: 'UNPAID' as const,
          rcp: null,
          method: null,
        },
        {
          student: students[8],
          num: 'INV/2026/12/0003',
          period: '2026-12',
          total: '200000.00',
          paid: '0.00',
          status: 'UNPAID' as const,
          rcp: null,
          method: null,
        },
      ];

      for (const invDef of sampleInvoices) {
        const exists = await tx.invoice.findUnique({
          where: { schoolId_number: { schoolId, number: invDef.num } },
        });
        if (!exists) {
          const due = new Date(`${invDef.period}-10`);
          const inv = await tx.invoice.create({
            data: {
              schoolId,
              studentId: invDef.student.id,
              number: invDef.num,
              issueDate: new Date(`${invDef.period}-01`),
              dueDate: due,
              total: invDef.total,
              paidAmount: invDef.paid,
              status: invDef.status,
              items: {
                create: {
                  schoolId,
                  studentId: invDef.student.id,
                  feeTypeId: spp.id,
                  description: `SPP Bulanan (${invDef.period})`,
                  period: invDef.period,
                  amount: invDef.total,
                  discount: '0.00',
                  isActive: true,
                },
              },
            },
          });
          if (invDef.rcp && invDef.method && Number(invDef.paid) > 0) {
            await tx.payment.create({
              data: {
                schoolId,
                studentId: invDef.student.id,
                receiptNumber: invDef.rcp,
                amount: invDef.paid,
                method: invDef.method,
                paidAt: new Date(`${invDef.period}-08`),
                receivedById: adminMembership.userId,
                status: 'VALID',
                allocations: {
                  create: { schoolId, invoiceId: inv.id, amount: invDef.paid },
                },
              },
            });
          }
        }
      }

      // Sinkronkan urutan nomor invoice & kwitansi agar pembuatan tagihan baru tidak bentrok.
      for (const seq of [
        { key: 'invoice', period: '2026-11', val: 3 },
        { key: 'invoice', period: '2026-12', val: 3 },
        { key: 'receipt', period: '2026', val: 4 },
      ]) {
        await tx.$executeRaw`
          INSERT INTO number_sequences (id, school_id, key, period, last_value, created_at, updated_at)
          VALUES (${randomUUID()}::uuid, ${schoolId}::uuid, ${seq.key}, ${seq.period}, ${seq.val}, NOW(), NOW())
          ON CONFLICT (school_id, key, period)
          DO UPDATE SET last_value = GREATEST(number_sequences.last_value, EXCLUDED.last_value),
                        updated_at = NOW()`;
      }

      // Website & Blog ringkas
      const catPengumuman =
        (await tx.blogCategory.findUnique({
          where: { schoolId_slug: { schoolId, slug: 'pengumuman' } },
        })) ??
        (await tx.blogCategory.create({
          data: { schoolId, name: 'Pengumuman', slug: 'pengumuman' },
        }));
      const catKegiatan =
        (await tx.blogCategory.findUnique({
          where: { schoolId_slug: { schoolId, slug: 'kegiatan' } },
        })) ??
        (await tx.blogCategory.create({
          data: { schoolId, name: 'Kegiatan', slug: 'kegiatan' },
        }));

      const posts = [
        {
          slug: 'selamat-datang-semester-ganjil-smp-nusantara',
          categoryId: catPengumuman.id,
          title: 'Selamat Datang Tahun Ajaran 2026/2027 di SMP Nusantara Contoh',
          excerpt:
            'Informasi jadwal belajar, kegiatan literasi pagi, dan ekstrakurikuler semester ganjil.',
          content:
            'Seluruh peserta didik kelas VII, VIII, dan IX diharapkan hadir pukul 07.00 WIB untuk pembiasaan literasi pagi sebelum jam pelajaran dimulai.',
          isPinned: true,
        },
        {
          slug: 'juara-olimpiade-sains-tingkat-kota',
          categoryId: catKegiatan.id,
          title: 'Tim IPA SMP Nusantara Contoh Raih Medali Perak OSN Kota',
          excerpt:
            'Siswa kelas VIII berhasil menorehkan prestasi pada ajang Olimpiade Sains Nasional tingkat kota.',
          content:
            'Selamat kepada tim pembina dan perwakilan siswa SMP Nusantara Contoh atas dedikasi dan prestasi yang membanggakan sekolah.',
          isPinned: false,
        },
      ];

      for (const p of posts) {
        const exists = await tx.blogPost.findUnique({
          where: { schoolId_slug: { schoolId, slug: p.slug } },
          select: { id: true },
        });
        if (!exists) {
          await tx.blogPost.create({
            data: {
              schoolId,
              categoryId: p.categoryId,
              authorId: adminMembership.userId,
              title: p.title,
              slug: p.slug,
              excerpt: p.excerpt,
              content: p.content,
              status: 'PUBLISHED',
              isPinned: p.isPinned,
              publishedAt: new Date('2026-10-15T02:00:00Z'),
            },
          });
        }
      }

      const blogMod = await tx.schoolModule.findUnique({
        where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
        select: { config: true },
      });
      const curCfg =
        blogMod?.config && typeof blogMod.config === 'object'
          ? (blogMod.config as Record<string, unknown>)
          : {};
      if (!curCfg.principalName) {
        await tx.schoolModule.update({
          where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
          data: {
            config: {
              tagline: 'Cerdas, Berkarakter, dan Peduli Lingkungan',
              heroTitle: 'Selamat Datang di SMP Nusantara Contoh',
              heroSubtitle:
                'Sekolah Menengah Pertama yang menumbuhkan budaya literasi, prestasi akademik, dan akhlak mulia.',
              principalName: 'Dra. Sri Lestari, M.Pd.',
              principalTitle: 'Kepala Sekolah',
              principalMessage:
                'Selamat datang di website resmi SMP Nusantara Contoh. Kami berkomitmen mendampingi tumbuh kembang siswa dengan pembelajaran yang aktif dan ramah anak.',
              vision:
                'Mewujudkan peserta didik yang unggul dalam prestasi, berkarakter mulia, dan berwawasan lingkungan.',
              missions: [
                'Melaksanakan pembelajaran aktif, kreatif, dan menyenangkan.',
                'Membudayakan literasi, numerasi, dan disiplin harian.',
                'Mengembangkan bakat siswa melalui kegiatan ekstrakurikuler.',
              ],
              address: 'Jl. Kaliurang KM 7, Sleman, DI Yogyakarta 55281',
              phone: '(0274) 881-234',
              email: 'info@smpnusantara.sch.id',
            },
          },
        });
      }
    },
    { timeout: 30_000 },
  );

  // Seed modul lanjutan (Absensi, SPMB, Akademik/Rapor, CBT, PKL, Alumni, Tabungan, HRIS, Pelanggaran, Perpustakaan, Buku Tamu, Inventaris, E-Voting, Surat, Sekolah Aman, 7 KAIH)
  const [activeYear, firstTerm, seededClassrooms, seededTeachers, seededStudents] =
    await Promise.all([
      prisma.academicYear.findFirst({ where: { schoolId, isActive: true }, select: { id: true } }),
      prisma.term.findFirst({
        where: { schoolId, isActive: true },
        orderBy: { startDate: 'asc' },
        select: { id: true },
      }),
      prisma.classroom.findMany({
        where: { schoolId },
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
      }),
      prisma.teacher.findMany({
        where: { schoolId },
        orderBy: { nip: 'asc' },
        select: { id: true, name: true },
      }),
      prisma.student.findMany({
        where: { schoolId },
        orderBy: { nis: 'asc' },
        select: { id: true, nis: true, name: true },
      }),
    ]);

  if (activeYear && firstTerm) {
    const extraCtx = {
      prisma,
      schoolId,
      adminUserId: adminMembership.userId,
      adminSchoolUserId: adminMembership.id,
      academicYearId: activeYear.id,
      termId: firstTerm.id,
      classrooms: seededClassrooms,
      teachers: seededTeachers,
      students: seededStudents,
      majors: [],
    };
    await seedAcademicExtra(extraCtx);
    await seedServicesExtra(extraCtx);
    await seedCommunityExtra(extraCtx);
  }

  console.log(
    `seed-demo sekolah 2 (${school.name}): kelas=${seededClassrooms.length}, guru=${seededTeachers.length}, siswa=${seededStudents.length}`,
  );
}
