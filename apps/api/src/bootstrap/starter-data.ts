import type { Prisma } from '../generated/prisma/client.js';
import { toInstitutionType } from '../common/school/institution-type.js';
import type { ModuleKey } from '../modules/access/permissions/permissions.js';
import {
  buildStarterWebsiteConfig,
  type StarterExtracurricularExtraInput,
  type StarterTeacherProfileInput,
} from '../modules/blog/website/website-starter-config.js';

export interface SeedSchoolStarterDataInput {
  schoolId: string;
  schoolName: string;
  institutionType?: string;
  modules: readonly ModuleKey[];
  adminUserId: string;
}

const PORTRAIT_MALE =
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80';
const PORTRAIT_FEMALE =
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80';

const PHOTO_SCOUT =
  'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=800&q=80';
const PHOTO_TECH =
  'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80';
const PHOTO_QURAN =
  'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80';
const PHOTO_ART =
  'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80';

const COVER_WELCOME =
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80';
const COVER_SPMB =
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function gradeLevelsFor(institutionType: string): { name: string; order: number }[] {
  if (institutionType === 'tk' || institutionType === 'ra') {
    return [
      { name: 'TK A', order: 1 },
      { name: 'TK B', order: 2 },
    ];
  }
  if (institutionType === 'sd' || institutionType === 'mi') {
    return ['I', 'II', 'III', 'IV', 'V', 'VI'].map((name, i) => ({ name, order: i + 1 }));
  }
  if (institutionType === 'smp' || institutionType === 'mts') {
    return ['VII', 'VIII', 'IX'].map((name, i) => ({ name, order: i + 1 }));
  }
  if (institutionType === 'pkbm') {
    return [
      { name: 'Paket A', order: 1 },
      { name: 'Paket B', order: 2 },
      { name: 'Paket C', order: 3 },
    ];
  }
  if (institutionType === 'pesantren') {
    return [
      { name: 'Ula', order: 1 },
      { name: 'Wustha', order: 2 },
      { name: 'Ulya', order: 3 },
    ];
  }
  return ['X', 'XI', 'XII'].map((name, i) => ({ name, order: i + 1 }));
}

function majorsFor(institutionType: string): { code: string; name: string }[] {
  if (institutionType === 'smk' || institutionType === 'mak') {
    return [
      { code: 'RPL', name: 'Rekayasa Perangkat Lunak' },
      { code: 'TKJ', name: 'Teknik Komputer dan Jaringan' },
      { code: 'AKL', name: 'Akuntansi dan Keuangan Lembaga' },
      { code: 'DKV', name: 'Desain Komunikasi Visual' },
    ];
  }
  if (institutionType === 'sma' || institutionType === 'ma') {
    return [
      { code: 'IPA', name: 'Ilmu Pengetahuan Alam' },
      { code: 'IPS', name: 'Ilmu Pengetahuan Sosial' },
    ];
  }
  if (institutionType === 'pkbm') {
    return [
      { code: 'PAKET-A', name: 'Kesetaraan Paket A (Setara SD)' },
      { code: 'PAKET-B', name: 'Kesetaraan Paket B (Setara SMP)' },
      { code: 'PAKET-C', name: 'Kesetaraan Paket C (Setara SMA)' },
    ];
  }
  if (institutionType === 'pesantren') {
    return [
      { code: 'TAHFIDZ', name: "Tahfidzul Qur'an" },
      { code: 'KITAB', name: 'Kajian Kitab Kuning (Salafiyah)' },
      { code: 'BAHASA', name: 'Bahasa Arab & Inggris' },
    ];
  }
  return [];
}

function teachersFor(institutionType: string) {
  if (institutionType === 'tk' || institutionType === 'ra') {
    return [
      {
        name: 'Budi Santoso, S.Pd.',
        gender: 'MALE' as const,
        subjectSpecialty: 'Motorik & Permainan Edukatif',
        roleTitle: 'Guru Kelompok A',
        photoUrl: PORTRAIT_MALE,
      },
      {
        name: 'Siti Rahmawati, S.Pd.AUD.',
        gender: 'FEMALE' as const,
        subjectSpecialty: 'Pengembangan Kreativitas Anak',
        roleTitle: 'Guru Kelompok B',
        photoUrl: PORTRAIT_FEMALE,
      },
    ];
  }
  if (institutionType === 'smk' || institutionType === 'mak') {
    return [
      {
        name: 'Hendra Wijaya, S.Kom.',
        gender: 'MALE' as const,
        subjectSpecialty: 'Produktif Rekayasa Perangkat Lunak',
        roleTitle: 'Ketua Program Keahlian RPL',
        photoUrl: PORTRAIT_MALE,
      },
      {
        name: 'Dewi Lestari, S.Pd., M.Pd.',
        gender: 'FEMALE' as const,
        subjectSpecialty: 'Matematika & Kurikulum',
        roleTitle: 'Wakil Bidang Kurikulum',
        photoUrl: PORTRAIT_FEMALE,
      },
    ];
  }
  if (institutionType === 'mi' || institutionType === 'mts' || institutionType === 'ma') {
    return [
      {
        name: 'H. Muhammad Ridwan, S.Pd.I.',
        gender: 'MALE' as const,
        subjectSpecialty: 'Pendidikan Agama & Tahfidz',
        roleTitle: 'Koordinator Keagamaan',
        photoUrl: PORTRAIT_MALE,
      },
      {
        name: 'Nurul Hidayah, S.Pd.',
        gender: 'FEMALE' as const,
        subjectSpecialty: 'Bahasa Indonesia & Literasi',
        roleTitle: 'Koordinator Kurikulum',
        photoUrl: PORTRAIT_FEMALE,
      },
    ];
  }
  if (institutionType === 'pkbm') {
    return [
      {
        name: 'Arif Rahman, S.Pd.',
        gender: 'MALE' as const,
        subjectSpecialty: 'Tutor Matematika & IPA',
        roleTitle: 'Tutor Program Paket B & C',
        photoUrl: PORTRAIT_MALE,
      },
      {
        name: 'Rina Kusuma, S.Pd.',
        gender: 'FEMALE' as const,
        subjectSpecialty: 'Tutor Literasi & Keterampilan',
        roleTitle: 'Tutor Program Paket A',
        photoUrl: PORTRAIT_FEMALE,
      },
    ];
  }
  if (institutionType === 'pesantren') {
    return [
      {
        name: 'Ust. H. Muhammad Ridwan, Lc.',
        gender: 'MALE' as const,
        subjectSpecialty: "Tahfidzul Qur'an & Fiqih",
        roleTitle: 'Kepala Kepengasuhan Putra',
        photoUrl: PORTRAIT_MALE,
      },
      {
        name: 'Ustadzah Hj. Siti Rahmah, S.Ag.',
        gender: 'FEMALE' as const,
        subjectSpecialty: 'Bahasa Arab & Kitab Kuning',
        roleTitle: 'Kepala Kepengasuhan Putri',
        photoUrl: PORTRAIT_FEMALE,
      },
    ];
  }
  return [
    {
      name: 'Budi Santoso, S.Pd.',
      gender: 'MALE' as const,
      subjectSpecialty: 'Matematika',
      roleTitle: 'Koordinator Kurikulum',
      photoUrl: PORTRAIT_MALE,
    },
    {
      name: 'Siti Rahmawati, S.Pd.',
      gender: 'FEMALE' as const,
      subjectSpecialty: 'Bahasa Indonesia',
      roleTitle: 'Guru & Pembina Literasi',
      photoUrl: PORTRAIT_FEMALE,
    },
  ];
}

function extracurricularsFor(institutionType: string) {
  const scout = {
    name: 'Pramuka',
    coachName: 'Pembina Pramuka',
    isMandatory: true,
    photoUrl: PHOTO_SCOUT,
    schedule: 'Jumat, 14:30 - 16:30',
    description:
      'Kegiatan wajib kepanduan untuk melatih kedisiplinan, kepemimpinan, kerja sama, dan kemandirian.',
  };

  if (institutionType === 'smk' || institutionType === 'mak' || institutionType === 'sma') {
    return [
      scout,
      {
        name: 'Robotik & IT',
        coachName: 'Hendra Wijaya, S.Kom.',
        isMandatory: false,
        photoUrl: PHOTO_TECH,
        schedule: 'Sabtu, 09:00 - 11:30',
        description:
          'Wadah eksplorasi pemrograman, elektronika dasar, dan pengembangan proyek teknologi tepat guna.',
      },
    ];
  }
  if (institutionType === 'mi' || institutionType === 'mts' || institutionType === 'ma') {
    return [
      scout,
      {
        name: 'Tahfidz Al-Qur’an',
        coachName: 'H. Muhammad Ridwan, S.Pd.I.',
        isMandatory: false,
        photoUrl: PHOTO_QURAN,
        schedule: 'Rabu, 14:00 - 15:30',
        description:
          'Pembinaan hafalan dan tahsin bacaan Al-Qur’an dalam suasana yang tertib dan menyenangkan.',
      },
    ];
  }
  return [
    scout,
    {
      name: 'Seni & Budaya',
      coachName: 'Siti Rahmawati, S.Pd.',
      isMandatory: false,
      photoUrl: PHOTO_ART,
      schedule: 'Rabu, 14:00 - 15:30',
      description:
        'Mengembangkan kreativitas peserta didik melalui seni rupa, musik, tari, dan pertunjukan budaya.',
    },
  ];
}

export async function seedSchoolStarterData(
  tx: Prisma.TransactionClient,
  input: SeedSchoolStarterDataInput,
): Promise<void> {
  const { schoolId, schoolName, modules, adminUserId } = input;
  const institutionType = toInstitutionType(input.institutionType);
  const safeName = escapeHtml(schoolName);
  const studentTerm =
    institutionType === 'pesantren'
      ? 'Santri'
      : institutionType === 'pkbm'
        ? 'Warga Belajar'
        : 'Peserta Didik';

  const now = new Date();
  const startYear = now.getUTCMonth() >= 6 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  const ayName = `${startYear}/${startYear + 1}`;
  const ayStart = new Date(Date.UTC(startYear, 6, 1));
  const ayEnd = new Date(Date.UTC(startYear + 1, 5, 30));

  // 1. Core: Active Academic Year + 2 Terms
  const academicYear = await tx.academicYear.create({
    data: {
      schoolId,
      name: ayName,
      startDate: ayStart,
      endDate: ayEnd,
      isActive: true,
    },
  });

  await tx.term.createMany({
    data: [
      {
        schoolId,
        academicYearId: academicYear.id,
        name: 'Semester Ganjil',
        startDate: new Date(Date.UTC(startYear, 6, 1)),
        endDate: new Date(Date.UTC(startYear, 11, 31)),
      },
      {
        schoolId,
        academicYearId: academicYear.id,
        name: 'Semester Genap',
        startDate: new Date(Date.UTC(startYear + 1, 0, 1)),
        endDate: new Date(Date.UTC(startYear + 1, 5, 30)),
      },
    ],
  });

  // 2. Core: Grade levels
  await tx.gradeLevel.createMany({
    data: gradeLevelsFor(institutionType).map((g) => ({ schoolId, ...g })),
  });

  // 3. Core: Majors (only for levels with majors)
  const majors = majorsFor(institutionType);
  if (majors.length > 0) {
    await tx.major.createMany({
      data: majors.map((m) => ({ schoolId, ...m })),
    });
  }

  // 4. Core: 2 Starter Teachers (no fake sensitive data)
  const teacherProfiles: Record<string, StarterTeacherProfileInput> = {};
  for (const t of teachersFor(institutionType)) {
    const created = await tx.teacher.create({
      data: {
        schoolId,
        name: t.name,
        gender: t.gender,
        subjectSpecialty: t.subjectSpecialty,
        status: 'ACTIVE',
      },
    });
    teacherProfiles[created.id] = {
      photoUrl: t.photoUrl,
      roleTitle: t.roleTitle,
      hidden: false,
    };
  }

  // 5. Core: 2 Starter Extracurriculars
  const extracurricularExtras: Record<string, StarterExtracurricularExtraInput> = {};
  for (const e of extracurricularsFor(institutionType)) {
    const created = await tx.academicExtracurricular.create({
      data: {
        schoolId,
        name: e.name,
        coachName: e.coachName,
        isMandatory: e.isMandatory,
        isActive: true,
      },
    });
    extracurricularExtras[created.id] = {
      photoUrl: e.photoUrl,
      schedule: e.schedule,
      description: e.description,
      hidden: false,
    };
  }

  // 6. Blog: link teacher/ekskul profiles into website config + create 2 published starter posts
  if (modules.includes('blog')) {
    const blogConfig = buildStarterWebsiteConfig({
      schoolName,
      institutionType,
      teacherProfiles,
      extracurricularExtras,
    }) as unknown as Prisma.InputJsonObject;

    await tx.schoolModule.update({
      where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
      data: { config: blogConfig },
    });

    const categories = await tx.blogCategory.findMany({
      where: { schoolId, slug: { in: ['pengumuman', 'kegiatan'] } },
      select: { id: true, slug: true },
    });
    const catBySlug = new Map(categories.map((c) => [c.slug, c.id]));

    const publishedAt = new Date();
    const earlier = new Date(publishedAt.getTime() - 60_000);

    await tx.blogPost.createMany({
      data: [
        {
          schoolId,
          categoryId: catBySlug.get('pengumuman') ?? null,
          authorId: adminUserId,
          title: `Selamat Datang di Website Resmi ${schoolName}`,
          slug: 'selamat-datang-di-website-resmi',
          excerpt: `Portal resmi ${schoolName} kini aktif. Seluruh konten contoh dapat diedit atau diganti dengan mudah melalui panel admin.`,
          content: [
            `<p>Selamat datang di website resmi <strong>${safeName}</strong>! Website ini dilengkapi dengan data contoh awal agar tampilan portal langsung rapi dan siap digunakan.</p>`,
            `<h3>Langkah Awal Pengelolaan Konten</h3>`,
            `<ol>`,
            `<li>Buka menu <strong>Website</strong> di panel admin untuk memperbarui sambutan pimpinan, visi misi, agenda, galeri foto, prestasi, dan tautan unduhan.</li>`,
            `<li>Kelola berita dan pengumuman melalui menu <strong>Blog</strong>. Anda dapat mengedit atau menghapus artikel contoh ini kapan saja.</li>`,
            `<li>Lengkapi data guru, jurusan/program, serta ekstrakurikuler pada modul akademik agar direktori publik selalu mutakhir.</li>`,
            `</ol>`,
            `<p>Semoga portal ini menjadi sarana informasi yang bermanfaat bagi seluruh keluarga besar ${safeName}.</p>`,
          ].join('\n'),
          coverImageUrl: COVER_WELCOME,
          status: 'PUBLISHED',
          isPinned: true,
          publishedAt,
        },
        {
          schoolId,
          categoryId: catBySlug.get('kegiatan') ?? null,
          authorId: adminUserId,
          title: `Pendaftaran ${studentTerm} Baru (SPMB) Tahun Ajaran ${ayName} Dibuka`,
          slug: `pendaftaran-spmb-${startYear}-${startYear + 1}`,
          excerpt: `Informasi awal pendaftaran ${studentTerm.toLowerCase()} baru (SPMB) tahun ajaran ${ayName}. Calon pendaftar dapat mengisi formulir secara online.`,
          content: [
            `<p><strong>${safeName}</strong> membuka pendaftaran ${studentTerm.toLowerCase()} baru (SPMB) untuk tahun ajaran <strong>${escapeHtml(ayName)}</strong> secara online melalui portal ini.</p>`,
            `<h3>Tahapan Pendaftaran</h3>`,
            `<ol>`,
            `<li>Pilih menu <strong>SPMB</strong> dan baca ketentuan jalur pendaftaran yang tersedia.</li>`,
            `<li>Lengkapi formulir pendaftaran online beserta data kontak yang aktif.</li>`,
            `<li>Simpan nomor pendaftaran untuk memantau status verifikasi dan pengumuman hasil seleksi.</li>`,
            `</ol>`,
            `<p><em>Catatan: Artikel ini adalah konten contoh. Silakan sesuaikan jadwal, kuota, dan persyaratan sesuai ketentuan resmi ${safeName}.</em></p>`,
          ].join('\n'),
          coverImageUrl: COVER_SPMB,
          status: 'PUBLISHED',
          isPinned: false,
          publishedAt: earlier,
        },
      ],
    });
  }

  // 7. PPDB: 1 OPEN period + 2 tracks (Reguler quota 60, Prestasi quota 20)
  if (modules.includes('ppdb')) {
    const regStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const regEnd = new Date(regStart.getTime() + 60 * 24 * 60 * 60 * 1000);
    const announcementDate = new Date(regStart.getTime() + 67 * 24 * 60 * 60 * 1000);

    const period = await tx.ppdbPeriod.create({
      data: {
        schoolId,
        academicYearId: academicYear.id,
        name: `Gelombang 1 — ${ayName}`,
        description: `Periode pendaftaran contoh untuk tahun ajaran ${ayName}. Silakan sesuaikan tanggal, kuota, dan persyaratan di panel admin SPMB.`,
        registrationStart: regStart,
        registrationEnd: regEnd,
        announcementDate,
        status: 'OPEN',
        isPublicOpen: true,
        capacity: 80,
        requirements: [
          'Mengisi formulir pendaftaran online',
          'Menyiapkan dokumen identitas (KK / Akta Kelahiran)',
          'Pas foto terbaru',
        ],
      },
    });

    await tx.ppdbTrack.createMany({
      data: [
        {
          schoolId,
          periodId: period.id,
          name: 'Reguler',
          kind: 'DOMICILE',
          quota: 60,
          description: 'Jalur pendaftaran umum untuk calon peserta didik baru.',
        },
        {
          schoolId,
          periodId: period.id,
          name: 'Prestasi',
          kind: 'ACHIEVEMENT',
          quota: 20,
          description: 'Jalur pendaftaran berdasarkan capaian akademik maupun non-akademik.',
        },
      ],
    });
  }
}
