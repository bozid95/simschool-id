import { toInstitutionType } from '../../../common/school/institution-type.js';
import {
  websiteConfigSchema,
  type WebsiteConfig,
  type WebsiteLayoutPreset,
} from './website-config.js';
import {
  UNSPLASH,
  buildStarterAchievements,
  buildStarterMajorMedia,
  buildStarterNavItems,
  buildStarterPartners,
  buildStarterPrograms,
} from './website-starter-data.js';

export interface StarterTeacherProfileInput {
  photoUrl?: string | null;
  roleTitle?: string;
  hidden?: boolean;
}

export interface StarterExtracurricularExtraInput {
  photoUrl?: string | null;
  schedule?: string;
  description?: string;
  hidden?: boolean;
}

export interface StarterWebsiteConfigInput {
  schoolName: string;
  institutionType?: string;
  teacherProfiles?: Record<string, StarterTeacherProfileInput>;
  extracurricularExtras?: Record<string, StarterExtracurricularExtraInput>;
}

interface UnitProfile {
  unitLabel: string;
  layoutPreset: WebsiteLayoutPreset;
  principalTitle: string;
  principalName: string;
  studentTerm: string;
}

function resolveUnitProfile(rawType: string): UnitProfile {
  const normalized = rawType.trim().toLowerCase();

  if (normalized === 'pkbm') {
    return {
      unitLabel: 'PKBM',
      layoutPreset: 'pkbm',
      principalTitle: 'Kepala PKBM',
      principalName: 'Drs. H. Ahmad Fauzi, M.Pd.',
      studentTerm: 'Warga Belajar',
    };
  }
  if (normalized === 'pesantren') {
    return {
      unitLabel: 'Pesantren',
      layoutPreset: 'madrasah',
      principalTitle: 'Pengasuh Pesantren',
      principalName: 'K.H. Ahmad Fauzi, M.Pd.I.',
      studentTerm: 'Santri',
    };
  }
  if (normalized === 'mi' || normalized === 'mts' || normalized === 'ma' || normalized === 'mak') {
    return {
      unitLabel: 'Madrasah',
      layoutPreset: 'madrasah',
      principalTitle: 'Kepala Madrasah',
      principalName: 'H. Ahmad Fauzi, S.Pd.I., M.Pd.',
      studentTerm: 'Peserta Didik',
    };
  }
  if (normalized === 'smk') {
    return {
      unitLabel: 'Sekolah',
      layoutPreset: 'vocational',
      principalTitle: 'Kepala Sekolah',
      principalName: 'Drs. H. Ahmad Fauzi, M.Pd.',
      studentTerm: 'Peserta Didik',
    };
  }
  if (normalized === 'tk') {
    return {
      unitLabel: 'TK',
      layoutPreset: 'playful',
      principalTitle: 'Kepala TK',
      principalName: 'Bunda Siti Aminah, S.Pd.AUD.',
      studentTerm: 'Peserta Didik',
    };
  }
  if (normalized === 'ra') {
    return {
      unitLabel: 'RA',
      layoutPreset: 'playful',
      principalTitle: 'Kepala RA',
      principalName: 'Ustadzah Siti Aminah, S.Pd.I.',
      studentTerm: 'Peserta Didik',
    };
  }
  if (normalized === 'paud') {
    return {
      unitLabel: 'PAUD',
      layoutPreset: 'playful',
      principalTitle: 'Kepala PAUD',
      principalName: 'Bunda Siti Aminah, S.Pd.AUD.',
      studentTerm: 'Peserta Didik',
    };
  }
  if (normalized === 'sd') {
    return {
      unitLabel: 'Sekolah',
      layoutPreset: 'playful',
      principalTitle: 'Kepala Sekolah',
      principalName: 'Drs. H. Ahmad Fauzi, M.Pd.',
      studentTerm: 'Peserta Didik',
    };
  }

  return {
    unitLabel: 'Sekolah',
    layoutPreset: 'classic',
    principalTitle: 'Kepala Sekolah',
    principalName: 'Drs. H. Ahmad Fauzi, M.Pd.',
    studentTerm: 'Peserta Didik',
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDateOffset(daysFromNow: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

export function buildStarterWebsiteConfig(input: StarterWebsiteConfigInput): WebsiteConfig {
  const schoolName = input.schoolName.trim() || 'Sekolah';
  const safeName = escapeHtml(schoolName);
  const rawType = input.institutionType ?? '';
  const institutionType = toInstitutionType(rawType);
  const { unitLabel, layoutPreset, principalTitle, principalName, studentTerm } =
    resolveUnitProfile(rawType);
  const unitLower = unitLabel.toLowerCase();
  const currentYear = String(new Date().getUTCFullYear());

  return websiteConfigSchema.parse({
    layoutPreset,
    institutionType,
    tagline: 'Mencetak Generasi Unggul, Berkarakter, dan Berdaya Saing',
    heroSubtitle: `Selamat datang di portal resmi ${schoolName}. Pusat informasi akademik, kegiatan, pengumuman, dan layanan ${unitLower}.`,
    heroImageUrl: UNSPLASH.classroom,
    heroImages: [UNSPLASH.classroom, UNSPLASH.library, UNSPLASH.social],
    principalTitle,
    principalName,
    principalPhotoUrl:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&h=400&q=80',
    principalMessage: [
      `Assalamu’alaikum warahmatullahi wabarakatuh, salam sejahtera bagi kita semua. Selamat datang di website resmi ${schoolName}. Kehadiran portal ini menjadi jembatan informasi dan komunikasi antara ${unitLower}, orang tua, ${studentTerm.toLowerCase()}, serta masyarakat luas.`,
      `Kami berkomitmen menghadirkan layanan pendidikan yang bermutu, adaptif, dan berkarakter. Silakan perbarui sambutan ini beserta data contoh lainnya melalui panel admin pada menu Website.`,
    ].join('\n\n'),
    address: `Jl. Pendidikan No. 1, Kelurahan Contoh, Kota Contoh (contoh alamat ${unitLower})`,
    latitude: -6.2088,
    longitude: 106.8456,
    phone: '(021) 555-0123',
    email: 'info@sekolah.sch.id',
    whatsappNumber: '6281234567890',
    whatsappMessage: `Halo ${schoolName}, saya ingin bertanya mengenai informasi pendaftaran.`,
    socialInstagram: 'https://instagram.com/simschool.id',
    socialYoutube: 'https://youtube.com/@simschoolid',
    socialTiktok: 'https://tiktok.com/@simschool.id',
    socialFacebook: 'https://facebook.com/simschool.id',
    announcement: {
      enabled: true,
      text: `Penerimaan ${studentTerm} Baru (SPMB) tahun ajaran ini telah dibuka secara online.`,
      linkLabel: 'Daftar Sekarang',
      linkUrl: '/ppdb',
      expiresAt: '',
    },
    vision: `Terwujudnya ${schoolName} sebagai ${unitLower} unggul yang berkarakter, adaptif terhadap perkembangan zaman, dan berprestasi.`,
    missions: [
      `Menyelenggarakan pembelajaran yang aktif, inovatif, dan berpusat pada ${studentTerm.toLowerCase()}.`,
      `Membina akhlak mulia, kedisiplinan, serta karakter positif dalam kehidupan sehari-hari.`,
      `Membangun kolaborasi yang erat antara ${unitLower}, orang tua, dan masyarakat.`,
    ],
    majorMedia: buildStarterMajorMedia(rawType),
    programs: buildStarterPrograms(rawType),
    events: [
      {
        id: 'evt-starter-1',
        title: `Sosialisasi & Open House SPMB ${schoolName}`,
        startDate: formatDateOffset(14),
        endDate: '',
        time: '08:00 - 12:00',
        location: `Aula ${schoolName}`,
        category: 'umum',
        description: `Pengenalan lingkungan ${unitLower}, program unggulan, serta sesi tanya jawab seputar pendaftaran ${studentTerm.toLowerCase()} baru.`,
      },
      {
        id: 'evt-starter-2',
        title: 'Pertemuan Orang Tua & Wali / Komite',
        startDate: formatDateOffset(30),
        endDate: '',
        time: '09:00 - 11:30',
        location: `Ruang Pertemuan ${unitLabel}`,
        category: 'akademik',
        description: `Silaturahmi dan pemaparan kalender kegiatan serta program belajar semester berjalan. (Data contoh — silakan edit).`,
      },
    ],
    achievements: buildStarterAchievements(rawType, currentYear),
    partnersTitle: institutionType === 'smk' ? 'Mitra Industri & DUDI' : 'Mitra & Kerja Sama',
    partners: buildStarterPartners(),
    albums: [
      {
        id: 'alb-starter-1',
        title: 'Kegiatan Belajar & Lingkungan',
        description: `Dokumentasi contoh suasana belajar dan fasilitas pendukung di ${schoolName}. Silakan ganti dengan foto asli ${unitLower}.`,
        date: formatDateOffset(0),
        photos: [
          {
            url: UNSPLASH.classroom,
            caption: 'Suasana pembelajaran aktif di ruang kelas (foto contoh)',
          },
          {
            url: UNSPLASH.library,
            caption: 'Sudut literasi dan perpustakaan (foto contoh)',
          },
        ],
      },
    ],
    downloads: [
      {
        id: 'dl-starter-1',
        title: 'Brosur Informasi SPMB',
        category: 'SPMB',
        url: 'https://example.com/brosur-spmb.pdf',
        description: 'Ganti tautan ini dengan dokumen PDF brosur resmi pendaftaran.',
        publishedDate: formatDateOffset(0),
      },
      {
        id: 'dl-starter-2',
        title: 'Kalender Pendidikan',
        category: 'Akademik',
        url: 'https://example.com/kalender-pendidikan.pdf',
        description: 'Ganti tautan ini dengan jadwal resmi semester dan hari libur.',
        publishedDate: formatDateOffset(0),
      },
    ],
    pages: [
      {
        slug: 'profil',
        title: `Profil ${unitLabel}`,
        showInNav: false,
        content: [
          `<h2>Tentang ${safeName}</h2>`,
          `<p>${safeName} berkomitmen menghadirkan lingkungan belajar yang aman, inklusif, dan mendukung tumbuh kembang setiap peserta didik secara optimal.</p>`,
          `<h3>Identitas Singkat</h3>`,
          `<ul>`,
          `<li><strong>Nama ${unitLabel}:</strong> ${safeName}</li>`,
          `<li><strong>Status Akreditasi:</strong> (Silakan perbarui di pengaturan website)</li>`,
          `<li><strong>Alamat:</strong> (Silakan lengkapi alamat ${unitLower})</li>`,
          `</ul>`,
          `<p>Silakan edit halaman ini melalui panel admin pada menu <strong>Website &rarr; Halaman</strong>.</p>`,
        ].join('\n'),
      },
      {
        slug: 'struktur-organisasi',
        title: 'Struktur Organisasi',
        showInNav: false,
        content: [
          `<h2>Struktur Organisasi ${safeName}</h2>`,
          `<p>Berikut adalah susunan pimpinan dan unit kerja utama di ${safeName}. Silakan sesuaikan nama pejabat dan bidang tugas sesuai struktur resmi ${unitLower}.</p>`,
          `<ul>`,
          `<li><strong>${escapeHtml(principalTitle)}:</strong> (Nama Pimpinan)</li>`,
          `<li><strong>Wakil / Koordinator Kurikulum:</strong> (Nama Pejabat)</li>`,
          `<li><strong>Wakil / Koordinator Kesiswaan:</strong> (Nama Pejabat)</li>`,
          `<li><strong>Kepala Tata Usaha:</strong> (Nama Pejabat)</li>`,
          `</ul>`,
        ].join('\n'),
      },
      {
        slug: 'tata-tertib',
        title: 'Tata Tertib',
        showInNav: false,
        content: [
          `<h2>Tata Tertib Peserta Didik</h2>`,
          `<p>Tata tertib ini disusun untuk menciptakan suasana belajar yang tertib, aman, dan saling menghormati di lingkungan ${safeName}.</p>`,
          `<h3>Ketentuan Umum</h3>`,
          `<ol>`,
          `<li>Hadir tepat waktu dan mengikuti seluruh kegiatan pembelajaran dengan tertib.</li>`,
          `<li>Mengenakan seragam sesuai ketentuan hari yang berlaku dengan rapi dan sopan.</li>`,
          `<li>Menjaga kebersihan, ketertiban, serta fasilitas bersama di lingkungan ${unitLower}.</li>`,
          `<li>Bersikap hormat kepada pendidik, tenaga kependidikan, dan sesama peserta didik.</li>`,
          `</ol>`,
        ].join('\n'),
      },
    ],
    navItems: buildStarterNavItems(unitLabel),
    showTeachersPublic: true,
    showExtracurricularsPublic: true,
    showProfileVideoOnHome: true,
    profileVideoTitle: `Mengenal Lebih Dekat ${schoolName}`,
    profileVideoUrl: 'https://www.youtube.com/watch?v=d0809-x7R6g',
    showPpdbStepsOnHome: true,
    showTestimonialsOnHome: true,
    testimonials: [
      {
        id: 'starter-tm-1',
        name: 'Orang Tua Peserta Didik',
        role: `Wali ${studentTerm}`,
        quote: `Lingkungan belajar di ${schoolName} sangat kondusif, komunikatif, dan membantu perkembangan akademik maupun karakter anak kami.`,
        photoUrl: null,
      },
      {
        id: 'starter-tm-2',
        name: 'Alumni Berprestasi',
        role: `Alumni ${currentYear}`,
        quote: `Bimbingan Bapak/Ibu pendidik dan kegiatan ekstrakurikuler di ${schoolName} menjadi bekal berharga untuk melangkah ke jenjang berikutnya.`,
        photoUrl: null,
      },
    ],
    showFaqOnHome: true,
    faqs: [
      {
        id: 'starter-faq-1',
        question: `Bagaimana cara mendaftar sebagai ${studentTerm.toLowerCase()} baru di ${schoolName}?`,
        answer: `Pendaftaran dapat dilakukan secara daring melalui menu SPMB di website resmi ${schoolName}. Lengkapi formulir, unggah dokumen persyaratan, dan pantau hasil seleksi secara online.`,
      },
      {
        id: 'starter-faq-2',
        question: `Apa saja program unggulan dan ekstrakurikuler yang tersedia?`,
        answer: `Informasi lengkap mengenai program pembelajaran, kegiatan ekstrakurikuler, serta prestasi ${unitLower} tersedia pada halaman beranda dan menu direktori website ini.`,
      },
    ],
    showAlumniPublic: false,
    featuredAlumni: [
      {
        id: 'starter-al-1',
        name: 'Rizky Pratama',
        graduationYear: currentYear,
        activity: 'WORKING',
        institution: 'PT Telkom Indonesia',
        position: 'Network Support Engineer',
      },
      {
        id: 'starter-al-2',
        name: 'Nadia Putri',
        graduationYear: currentYear,
        activity: 'STUDYING',
        institution: 'Universitas Gadjah Mada',
        position: 'S1 Akuntansi',
      },
      {
        id: 'starter-al-3',
        name: 'Dimas Saputra',
        graduationYear: currentYear,
        activity: 'ENTREPRENEUR',
        institution: 'Studio Kreatif Nusantara',
        position: 'Founder & Desainer',
      },
    ],
    teacherProfiles: input.teacherProfiles ?? {},
    extracurricularExtras: input.extracurricularExtras ?? {},
  });
}
