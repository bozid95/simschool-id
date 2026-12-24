import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { DEFAULT_OFFICIAL_PARTNERS } from '../../src/modules/blog/website/website-starter-partner-logos.js';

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
      const activeTeachers = await tx.teacher.findMany({
        where: { schoolId, status: 'ACTIVE' },
        orderBy: { name: 'asc' },
        select: { id: true, name: true, gender: true, subjectSpecialty: true },
      });
      const maleTeacherPhotos = [
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=400&q=80',
      ];
      const femaleTeacherPhotos = [
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&h=400&q=80',
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&h=400&q=80',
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

      const sdExtracurricularDefs = [
        {
          name: 'Pramuka Siaga & Penggalang',
          coachName: 'Fajar Hidayat, S.Pd.',
          isMandatory: true,
          photoUrl:
            'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
          schedule: 'Jumat, 13.30 – 15.00 WIB',
          description: 'Membiasakan kedisiplinan, kemandirian, dan tolong-menolong sejak dini.',
        },
        {
          name: 'Seni Tari & Paduan Suara',
          coachName: 'Ratna Wulandari, S.Pd.SD.',
          isMandatory: false,
          photoUrl:
            'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
          schedule: 'Rabu, 14.00 – 15.30 WIB',
          description: 'Mengembangkan kepercayaan diri, ekspresi seni, dan kekompakan tim.',
        },
        {
          name: 'Tahfidz & Marawis',
          coachName: 'Niken Pratiwi, S.Pd.',
          isMandatory: false,
          photoUrl:
            'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
          schedule: 'Selasa & Kamis, 13.30 WIB',
          description: 'Pembiasaan membaca Al-Qur’an, hafalan surat pendek, dan seni islami.',
        },
        {
          name: 'Dokter Kecil & UKS',
          coachName: 'Ratna Wulandari, S.Pd.SD.',
          isMandatory: false,
          photoUrl:
            'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
          schedule: 'Sabtu, 08.00 – 09.30 WIB',
          description:
            'Edukasi perilaku hidup bersih dan sehat (PHBS) serta pertolongan pertama ringan.',
        },
      ];
      const sdExtracurricularMetaByName = new Map(sdExtracurricularDefs.map((e) => [e.name, e]));
      for (const ex of sdExtracurricularDefs) {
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
      const activeSdExtracurriculars = await tx.academicExtracurricular.findMany({
        where: { schoolId, isActive: true },
        select: { id: true, name: true },
      });
      const sdExtracurricularExtras: Record<
        string,
        { photoUrl: string | null; schedule: string; description: string; hidden: boolean }
      > = {};
      for (const ex of activeSdExtracurriculars) {
        const meta = sdExtracurricularMetaByName.get(ex.name);
        if (!meta) continue;
        sdExtracurricularExtras[ex.id] = {
          photoUrl: meta.photoUrl,
          schedule: meta.schedule,
          description: meta.description,
          hidden: false,
        };
      }

      await tx.schoolModule.updateMany({
        where: { schoolId, moduleKey: 'blog' },
        data: {
          config: {
            tagline: 'Ceria, Cerdas, dan Berakhlak Mulia',
            heroTitle: 'Selamat Datang di SD Harapan Nusantara Contoh',
            heroSubtitle:
              'Lingkungan belajar dasar yang aman, menyenangkan, dan membangun karakter anak sejak dini.',
            heroImages: [
              'https://images.unsplash.com/photo-1588072432836-e10032774350?w=1600&q=80&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1600&q=80&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1600&q=80&auto=format&fit=crop',
            ],
            address: 'Jl. Dharmawangsa No. 18, Gubeng, Surabaya 60286',
            phone: '(031) 5031234',
            email: 'info@sdharapan.sch.id',
            announcement: {
              enabled: true,
              text: 'Pendaftaran Peserta Didik Baru (SPMB) Tahun Ajaran 2027/2028 Telah Dibuka!',
              linkLabel: 'Daftar Sekarang',
              linkUrl: '/ppdb',
              expiresAt: '2027-07-31',
            },
            navItems: [
              { id: 'nav-home', label: 'Beranda', target: 'home', visible: true, parentId: null },
              {
                id: 'nav-profil',
                label: 'Profil',
                target: 'group',
                visible: true,
                parentId: null,
              },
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
              {
                id: 'nav-blog',
                label: 'Berita',
                target: 'blog',
                visible: true,
                parentId: 'nav-info',
              },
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
                  '<h2>Tentang SD Harapan Nusantara Contoh</h2><p>Sekolah dasar ramah anak yang menumbuhkan kegemaran belajar, kreativitas, budi pekerti, dan keterampilan dasar literasi-numerasi.</p>',
              },
              {
                slug: 'struktur-organisasi',
                title: 'Struktur Organisasi',
                showInNav: false,
                content:
                  '<h2>Pimpinan &amp; Tim Guru</h2><p>Didukung guru kelas berpengalaman, guru mata pelajaran agama dan olahraga, serta tenaga kependidikan yang ramah.</p>',
              },
              {
                slug: 'tata-tertib',
                title: 'Tata Tertib Siswa',
                showInNav: true,
                content:
                  '<h2>Kebiasaan Baik di Sekolah</h2><ul><li>Datang tepat waktu dengan senyum, salam, dan sapa.</li><li>Membawa botol minum sendiri dan menjaga kebersihan kelas.</li><li>Saling menyayangi teman dan menghormati bapak/ibu guru.</li></ul>',
              },
            ],
            albums: [
              {
                id: 'sd-alb-1',
                title: 'Belajar Sambil Bermain',
                description: 'Suasana ceria kegiatan belajar tematik di kelas.',
                date: '2026-10-08',
                photos: [
                  {
                    url: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=900&q=80&auto=format&fit=crop',
                    caption: 'Aktivitas belajar kelompok yang menyenangkan.',
                  },
                  {
                    url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=80&auto=format&fit=crop',
                    caption: 'Menumbuhkan minat membaca sejak bangku sekolah dasar.',
                  },
                ],
              },
              {
                id: 'sd-alb-2',
                title: 'Kegiatan Kreativitas Anak',
                description: 'Pengembangan seni, olahraga, dan karakter siswa.',
                date: '2026-11-18',
                photos: [
                  {
                    url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=900&q=80&auto=format&fit=crop',
                    caption: 'Kegiatan bercerita dan diskusi bersama wali kelas.',
                  },
                ],
              },
            ],
            events: [
              {
                id: 'sd-evt-1',
                title: 'Pekan Kreativitas & Lomba Mewarnai',
                startDate: '2027-02-25',
                endDate: '',
                time: '08.00 – 11.30 WIB',
                location: 'Aula SD Harapan Nusantara',
                category: 'kesiswaan',
                description: 'Kegiatan seni dan ekspresi diri bagi seluruh siswa kelas 1–6.',
              },
              {
                id: 'sd-evt-2',
                title: 'Kunjungan Edukatif (Outing Class)',
                startDate: '2027-03-18',
                endDate: '',
                time: '07.30 – 13.00 WIB',
                location: 'Taman Flora & Kebun Raya',
                category: 'akademik',
                description: 'Belajar mengenal keanekaragaman tanaman dan lingkungan hidup.',
              },
              {
                id: 'sd-evt-3',
                title: 'Libur Awal Ramadan',
                startDate: '2027-02-08',
                endDate: '2027-02-10',
                time: 'Seharian',
                location: '-',
                category: 'libur',
                description: 'Penyesuaian jadwal kegiatan belajar awal bulan Ramadan.',
              },
              {
                id: 'sd-evt-4',
                title: 'Pembagian Rapor Semester Ganjil',
                startDate: '2026-12-19',
                endDate: '',
                time: '08.00 – 11.00 WIB',
                location: 'Ruang Kelas Masing-Masing',
                category: 'akademik',
                description: 'Pertemuan wali kelas bersama orang tua murid.',
              },
            ],
            showTeachersPublic: true,
            teacherProfiles,
            showExtracurricularsPublic: true,
            extracurricularExtras: sdExtracurricularExtras,
            customExtracurriculars: [],
            achievements: [
              {
                id: 'sd-prs-1',
                title: 'Juara 1 Lomba Bercerita Tingkat Kecamatan',
                studentOrTeam: 'Kirana Putri (Kelas 5)',
                level: 'kecamatan',
                year: '2026',
                category: 'Literasi',
                description: 'Membawakan cerita rakyat nusantara dengan ekspresif.',
                photoUrl: null,
              },
              {
                id: 'sd-prs-2',
                title: 'Juara 2 Olimpiade Matematika SD',
                studentOrTeam: 'Bima Sakti (Kelas 6)',
                level: 'kabupaten',
                year: '2026',
                category: 'Akademik',
                description: 'Meraih medali perak pada kompetisi tingkat Kota Surabaya.',
                photoUrl: null,
              },
              {
                id: 'sd-prs-3',
                title: 'Juara 1 Lomba Tari Kreasi Anak',
                studentOrTeam: 'Tim Tari Harapan',
                level: 'kabupaten',
                year: '2025',
                category: 'Seni',
                description: 'Penampilan terbaik dalam festival seni pelajar sekolah dasar.',
                photoUrl: null,
              },
              {
                id: 'sd-prs-4',
                title: 'Juara 3 Lomba Tahfidz Juz 30',
                studentOrTeam: 'Zaidan Alfarizi (Kelas 4)',
                level: 'kecamatan',
                year: '2026',
                category: 'Keagamaan',
                description: 'Hafalan lancar dengan makhraj yang baik.',
                photoUrl: null,
              },
            ],
            downloads: [
              {
                id: 'sd-dl-1',
                title: 'Brosur SPMB 2027/2028',
                category: 'SPMB',
                url: 'https://sdharapan.sch.id/dokumen/brosur-spmb-2027.pdf',
                description: 'Persyaratan usia, jadwal pendaftaran, dan fasilitas sekolah.',
                publishedDate: '2026-11-01',
              },
              {
                id: 'sd-dl-2',
                title: 'Kalender Pendidikan 2026/2027',
                category: 'Akademik',
                url: 'https://sdharapan.sch.id/dokumen/kalender-pendidikan.pdf',
                description: 'Jadwal kegiatan belajar, outing class, dan libur sekolah.',
                publishedDate: '2026-07-10',
              },
              {
                id: 'sd-dl-3',
                title: 'Tata Tertib & Panduan Orang Tua',
                category: 'Kesiswaan',
                url: 'https://sdharapan.sch.id/dokumen/tata-tertib.pdf',
                description: 'Panduan jam antar-jemput, seragam, dan komunikasi sekolah.',
                publishedDate: '2026-07-15',
              },
            ],
            partnersTitle: 'Mitra & Kerja Sama',
            partners: DEFAULT_OFFICIAL_PARTNERS,
          },
        },
      });
    },
    { timeout: 30000 },
  );

  console.log(`seed-third-school selesai: ${school.name}`);
}
