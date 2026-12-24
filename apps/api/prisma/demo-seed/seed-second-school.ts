import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { seedAcademicExtra } from './seed-academic-extra.js';
import { seedCommunityExtra } from './seed-community-extra.js';
import { seedServicesExtra } from './seed-services-extra.js';
import { DEFAULT_OFFICIAL_PARTNERS } from '../../src/modules/blog/website/website-starter-partner-logos.js';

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
  await prisma.school.updateMany({
    where: { id: schoolId, latitude: null },
    data: { latitude: -7.7956, longitude: 110.3695, locationSource: 'MANUAL' },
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

      for (const t of TERMS) {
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
            },
          });
          await tx.studentGuardian.create({
            data: {
              schoolId,
              studentId: student.id,
              guardianId: guardian.id,
              relation: idx % 2 === 0 ? 'FATHER' : 'MOTHER',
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
      const activeTeachers = await tx.teacher.findMany({
        where: { schoolId, status: 'ACTIVE' },
        orderBy: { name: 'asc' },
        select: { id: true, name: true, gender: true, subjectSpecialty: true },
      });
      const maleTeacherPhotos = [
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&h=400&q=80',
      ];
      const femaleTeacherPhotos = [
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&h=400&q=80',
      ];
      const teacherProfiles: Record<
        string,
        { photoUrl: string; roleTitle: string; hidden: boolean }
      > = {};
      let maleIdx = 0;
      let femaleIdx = 0;
      activeTeachers.forEach((t, idx) => {
        const photoUrl =
          t.gender === 'MALE'
            ? maleTeacherPhotos[maleIdx++ % maleTeacherPhotos.length]
            : femaleTeacherPhotos[femaleIdx++ % femaleTeacherPhotos.length];
        const roleTitle =
          idx === 0
            ? 'Wakil Kepala Sekolah Bid. Kurikulum'
            : idx === 1
              ? 'Wakil Kepala Sekolah Bid. Kesiswaan'
              : idx === 2
                ? 'Koordinator Sarpras'
                : t.subjectSpecialty
                  ? `Guru ${t.subjectSpecialty}`
                  : 'Guru Mata Pelajaran';
        teacherProfiles[t.id] = { photoUrl, roleTitle, hidden: false };
      });
      const smpExtracurricularDefs = [
        {
          name: 'Pramuka Penggalang',
          coachName: 'Agus Setiawan, S.Pd., M.Pd.',
          isMandatory: true,
          photoUrl:
            'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
          schedule: 'Jumat, 14.00 – 16.00 WIB',
          description:
            'Melatih kemandirian, kerja sama tim, dan jiwa kepemimpinan siswa penggalang.',
        },
        {
          name: 'PMR (Palang Merah Remaja)',
          coachName: 'Ratna Wulandari, S.Pd.',
          isMandatory: false,
          photoUrl:
            'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
          schedule: 'Rabu, 14.30 – 16.00 WIB',
          description:
            'Pembinaan pertolongan pertama, kepedulian kesehatan, dan aksi sosial kemanusiaan.',
        },
        {
          name: 'KIR & Olimpiade Sains',
          coachName: 'Fajar Nugroho, S.Pd.',
          isMandatory: false,
          photoUrl:
            'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80',
          schedule: 'Selasa & Kamis, 15.00 WIB',
          description:
            'Riset ilmiah remaja, eksperimen sains, dan pembinaan olimpiade tingkat kabupaten.',
        },
        {
          name: 'Seni Tari & Musik',
          coachName: 'Larasati Putri, S.Pd.',
          isMandatory: false,
          photoUrl:
            'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
          schedule: 'Sabtu, 09.00 – 11.00 WIB',
          description: 'Melestarikan seni budaya daerah dan mengasah kreativitas musik serta tari.',
        },
      ];
      const smpExtracurricularMetaByName = new Map(smpExtracurricularDefs.map((e) => [e.name, e]));
      for (const ex of smpExtracurricularDefs) {
        await tx.academicExtracurricular.upsert({
          where: { schoolId_name: { schoolId, name: ex.name } },
          update: {
            coachName: ex.coachName,
            isMandatory: ex.isMandatory,
            isActive: true,
          },
          create: {
            schoolId,
            name: ex.name,
            coachName: ex.coachName,
            isMandatory: ex.isMandatory,
            isActive: true,
          },
        });
      }
      const activeSmpExtracurriculars = await tx.academicExtracurricular.findMany({
        where: { schoolId, isActive: true },
        select: { id: true, name: true },
      });
      const smpExtracurricularExtras: Record<
        string,
        { photoUrl: string | null; schedule: string; description: string; hidden: boolean }
      > = {};
      for (const ex of activeSmpExtracurriculars) {
        const meta = smpExtracurricularMetaByName.get(ex.name);
        if (!meta) continue;
        smpExtracurricularExtras[ex.id] = {
          photoUrl: meta.photoUrl,
          schedule: meta.schedule,
          description: meta.description,
          hidden: false,
        };
      }
      const smpRichExtras = {
        announcement: {
          enabled: true,
          text: 'SPMB SMP Nusantara Contoh Tahun Ajaran 2027/2028 Resmi Dibuka!',
          linkLabel: 'Info SPMB',
          linkUrl: '/ppdb',
          expiresAt: '2027-07-31',
        },
        navItems: [
          { id: 'nav-home', label: 'Beranda', target: 'home', visible: true, parentId: null },
          { id: 'nav-profil', label: 'Profil', target: 'group', visible: true, parentId: null },
          {
            id: 'nav-sambutan',
            label: 'Sambutan',
            target: 'sambutan',
            visible: true,
            parentId: 'nav-profil',
          },
          {
            id: 'nav-visi',
            label: 'Visi & Misi',
            target: 'visi-misi',
            visible: true,
            parentId: 'nav-profil',
          },
          {
            id: 'nav-guru',
            label: 'Direktori PTK',
            target: 'guru',
            visible: true,
            parentId: 'nav-profil',
          },
          {
            id: 'nav-p-profil',
            label: 'Profil Sekolah',
            target: 'page:profil',
            visible: true,
            parentId: 'nav-profil',
          },
          {
            id: 'nav-p-tatib',
            label: 'Tata Tertib',
            target: 'page:tata-tertib',
            visible: true,
            parentId: 'nav-profil',
          },
          {
            id: 'nav-akademik',
            label: 'Akademik',
            target: 'group',
            visible: true,
            parentId: null,
          },
          {
            id: 'nav-ekskul',
            label: 'Ekstrakurikuler',
            target: 'ekskul',
            visible: true,
            parentId: 'nav-akademik',
          },
          {
            id: 'nav-prestasi',
            label: 'Prestasi',
            target: 'prestasi',
            visible: true,
            parentId: 'nav-akademik',
          },
          {
            id: 'nav-info',
            label: 'Informasi',
            target: 'group',
            visible: true,
            parentId: null,
          },
          { id: 'nav-blog', label: 'Berita', target: 'blog', visible: true, parentId: 'nav-info' },
          {
            id: 'nav-agenda',
            label: 'Agenda',
            target: 'agenda',
            visible: true,
            parentId: 'nav-info',
          },
          {
            id: 'nav-galeri',
            label: 'Galeri',
            target: 'galeri',
            visible: true,
            parentId: 'nav-info',
          },
          {
            id: 'nav-unduhan',
            label: 'Unduhan',
            target: 'unduhan',
            visible: true,
            parentId: 'nav-info',
          },
          { id: 'nav-ppdb', label: 'SPMB', target: 'ppdb', visible: true, parentId: null },
        ],
        pages: [
          {
            slug: 'profil',
            title: 'Profil Sekolah',
            showInNav: true,
            content:
              '<h2>Tentang SMP Nusantara Contoh</h2><p>Sekolah ramah anak di Kabupaten Sleman yang mengedepankan pembiasaan literasi, numerasi, dan kepedulian lingkungan hidup.</p><h2>Sarana Prasarana</h2><ul><li>Laboratorium IPA &amp; Komputer</li><li>Perpustakaan &amp; Pojok Baca Kelas</li><li>Lapangan Basket &amp; Futsal</li><li>Taman Adiwiyata Sekolah</li></ul>',
          },
          {
            slug: 'struktur-organisasi',
            title: 'Struktur Organisasi',
            showInNav: false,
            content:
              '<h2>Struktur Pimpinan</h2><ul><li><strong>Kepala Sekolah:</strong> Dra. Sri Lestari, M.Pd.</li><li><strong>Urusan Kurikulum:</strong> Tim Akademik &amp; Evaluasi</li><li><strong>Urusan Kesiswaan:</strong> Tim OSIS &amp; Ekstrakurikuler</li><li><strong>Urusan Sarpras:</strong> Tim Fasilitas &amp; Lingkungan</li></ul>',
          },
          {
            slug: 'tata-tertib',
            title: 'Tata Tertib Siswa',
            showInNav: true,
            content:
              '<h2>Komitmen Sekolah Ramah Anak</h2><p>Seluruh siswa membiasakan hadir tepat waktu, berseragam rapi, menghormati guru dan teman, serta menjaga lingkungan belajar bebas perundungan.</p>',
          },
        ],
        albums: [
          {
            id: 'smp-alb-1',
            title: 'Pembiasaan Literasi & Kelas Aktif',
            description: 'Aktivitas belajar kreatif dan literasi pagi siswa SMP Nusantara Contoh.',
            date: '2026-10-20',
            photos: [
              {
                url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=80&auto=format&fit=crop',
                caption: 'Kegiatan membaca pagi sebelum pembelajaran dimulai.',
              },
              {
                url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=900&q=80&auto=format&fit=crop',
                caption: 'Pendampingan pembelajaran aktif di ruang kelas.',
              },
            ],
          },
          {
            id: 'smp-alb-2',
            title: 'Lingkungan Adiwiyata & Ekskul',
            description: 'Dokumentasi kegiatan ekstrakurikuler dan peduli lingkungan.',
            date: '2026-11-12',
            photos: [
              {
                url: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?w=900&q=80&auto=format&fit=crop',
                caption: 'Kerja bakti dan kegiatan kepemimpinan OSIS.',
              },
            ],
          },
        ],
        events: [
          {
            id: 'smp-evt-1',
            title: 'Olimpiade Sains Nasional (OSN) Tingkat Sekolah',
            startDate: '2027-02-22',
            endDate: '2027-02-23',
            time: '08.00 – 11.30 WIB',
            location: 'Ruang Lab IPA & Komputer',
            category: 'akademik',
            description:
              'Seleksi internal siswa bidang Matematika, IPA, dan IPS menuju tingkat kabupaten.',
          },
          {
            id: 'smp-evt-2',
            title: 'Kemah Bakti & Pelantikan Penggalang',
            startDate: '2027-04-16',
            endDate: '2027-04-18',
            time: '07.00 WIB',
            location: 'Bumi Perkemahan Kaliurang',
            category: 'kesiswaan',
            description: 'Kegiatan perkemahan tahunan Pramuka Penggalang kelas VII dan VIII.',
          },
          {
            id: 'smp-evt-3',
            title: 'Libur Awal Ramadan',
            startDate: '2027-02-08',
            endDate: '2027-02-10',
            time: 'Seharian',
            location: '-',
            category: 'libur',
            description: 'Libur awal bulan suci Ramadan sesuai kalender Dinas Pendidikan.',
          },
          {
            id: 'smp-evt-4',
            title: 'Pentas Literasi & Pameran Karya P5',
            startDate: '2026-12-12',
            endDate: '',
            time: '08.00 – 12.00 WIB',
            location: 'Halaman Sekolah',
            category: 'umum',
            description:
              'Pameran proyek penguatan profil pelajar Pancasila bersama orang tua siswa.',
          },
        ],
        showTeachersPublic: true,
        teacherProfiles,
        showExtracurricularsPublic: true,
        extracurricularExtras: smpExtracurricularExtras,
        customExtracurriculars: [],
        achievements: [
          {
            id: 'smp-prs-1',
            title: 'Juara 1 Olimpiade IPA Tingkat Kabupaten',
            studentOrTeam: 'Aulia Rahma (VIII-A)',
            level: 'kabupaten',
            year: '2026',
            category: 'Akademik',
            description: 'Lolos mewakili Kabupaten Sleman ke tingkat provinsi DIY.',
            photoUrl: null,
          },
          {
            id: 'smp-prs-2',
            title: 'Juara 2 Festival Literasi Pelajar',
            studentOrTeam: 'Tim Literasi SMP Nusantara',
            level: 'provinsi',
            year: '2026',
            category: 'Literasi',
            description: 'Penghargaan karya antologi cerpen dan resensi buku terbaik.',
            photoUrl: null,
          },
          {
            id: 'smp-prs-3',
            title: 'Juara 1 Turnamen Bola Basket Pelajar',
            studentOrTeam: 'Tim Basket Putra',
            level: 'kabupaten',
            year: '2025',
            category: 'Olahraga',
            description: 'Meraih gelar juara pada kompetisi antar-SMP se-Sleman.',
            photoUrl: null,
          },
          {
            id: 'smp-prs-4',
            title: 'Penghargaan Sekolah Adiwiyata',
            studentOrTeam: 'SMP Nusantara Contoh',
            level: 'provinsi',
            year: '2025',
            category: 'Lingkungan',
            description: 'Apresiasi konsistensi program pengelolaan sampah dan penghijauan.',
            photoUrl: null,
          },
        ],
        downloads: [
          {
            id: 'smp-dl-1',
            title: 'Brosur SPMB 2027/2028',
            category: 'SPMB',
            url: 'https://smpnusantara.sch.id/dokumen/brosur-spmb-2027.pdf',
            description: 'Panduan jalur prestasi, zonasi, afirmasi, dan jadwal pendaftaran.',
            publishedDate: '2026-11-05',
          },
          {
            id: 'smp-dl-2',
            title: 'Kalender Pendidikan 2026/2027',
            category: 'Akademik',
            url: 'https://smpnusantara.sch.id/dokumen/kalender-pendidikan.pdf',
            description: 'Agenda belajar efektif, asesmen sumatif, dan libur semester.',
            publishedDate: '2026-07-12',
          },
          {
            id: 'smp-dl-3',
            title: 'Buku Tata Tertib & Sekolah Ramah Anak',
            category: 'Kesiswaan',
            url: 'https://smpnusantara.sch.id/dokumen/tata-tertib.pdf',
            description: 'Ketentuan etika, seragam, dan hak perlindungan peserta didik.',
            publishedDate: '2026-07-15',
          },
        ],
        partnersTitle: 'Mitra & Kerja Sama',
        heroImages: [
          'https://images.unsplash.com/photo-1562774053-701939374585?w=1600&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1600&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1600&q=80&auto=format&fit=crop',
        ],
        partners: DEFAULT_OFFICIAL_PARTNERS,
      };
      const smpNeedsRichExtras =
        !Array.isArray(curCfg.heroImages) ||
        curCfg.heroImages.length === 0 ||
        !Array.isArray(curCfg.events) ||
        curCfg.events.length === 0 ||
        !Array.isArray(curCfg.achievements) ||
        curCfg.achievements.length === 0 ||
        !Array.isArray(curCfg.downloads) ||
        curCfg.downloads.length === 0 ||
        !Array.isArray(curCfg.partners) ||
        curCfg.partners.length === 0 ||
        !curCfg.partners.some((p: { id?: unknown }) => p.id === 'prt-kemdikbud') ||
        !curCfg.teacherProfiles ||
        typeof curCfg.teacherProfiles !== 'object' ||
        Object.keys(curCfg.teacherProfiles).length === 0 ||
        !curCfg.extracurricularExtras ||
        typeof curCfg.extracurricularExtras !== 'object' ||
        Object.keys(curCfg.extracurricularExtras).length === 0 ||
        (Array.isArray(curCfg.customExtracurriculars) && curCfg.customExtracurriculars.length > 0);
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
              ...smpRichExtras,
            },
          },
        });
      } else if (smpNeedsRichExtras) {
        await tx.schoolModule.update({
          where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
          data: {
            config: {
              ...curCfg,
              ...smpRichExtras,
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
        where: { schoolId },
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
