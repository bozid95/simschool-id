import {
  toInstitutionType,
  type InstitutionType,
} from '../../../common/school/institution-type.js';
import {
  websiteConfigSchema,
  type WebsiteConfig,
  type WebsiteLayoutPreset,
} from './website-config.js';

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
  institutionType?: InstitutionType | string;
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

const UNSPLASH = {
  classroom:
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1000&q=80',
  library:
    'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=80',
  coding:
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80',
  networking:
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
  accounting:
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80',
  science:
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1000&q=80',
  social:
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
  kidsArt:
    'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80',
  reading:
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80',
  quran:
    'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=1000&q=80',
} as const;

function buildStarterMajorMedia(rawType: string): WebsiteConfig['majorMedia'] {
  const normalized = rawType.trim().toLowerCase();
  if (normalized === 'smk' || normalized === 'mak') {
    return {
      RPL: {
        imageUrl: UNSPLASH.coding,
        summary:
          'Mempelajari pengembangan perangkat lunak, aplikasi web & mobile, basis data, dan kolaborasi proyek modern.',
      },
      TKJ: {
        imageUrl: UNSPLASH.networking,
        summary:
          'Fokus pada administrasi jaringan komputer, server, keamanan siber dasar, dan infrastruktur teknologi informasi.',
      },
      AKL: {
        imageUrl: UNSPLASH.accounting,
        summary:
          'Menguasai pencatatan akuntansi keuangan, perpajakan, spreadsheet bisnis, dan tata kelola administrasi lembaga.',
      },
    };
  }
  if (normalized === 'sma' || normalized === 'ma') {
    return {
      IPA: {
        imageUrl: UNSPLASH.science,
        summary:
          'Pendalaman Matematika, Fisika, Kimia, dan Biologi dengan dukungan praktikum laboratorium terpadu.',
      },
      IPS: {
        imageUrl: UNSPLASH.social,
        summary:
          'Penguatan Ekonomi, Sosiologi, Geografi, dan Sejarah untuk membangun wawasan sosial dan kewirausahaan.',
      },
    };
  }
  if (normalized === 'pkbm') {
    return {
      'PAKET-A': {
        imageUrl: UNSPLASH.reading,
        summary:
          'Program pendidikan kesetaraan setara SD/MI yang fleksibel untuk menguatkan literasi dan numerasi dasar.',
      },
      'PAKET-B': {
        imageUrl: UNSPLASH.classroom,
        summary:
          'Program pendidikan kesetaraan setara SMP/MTs dengan pembelajaran tatap muka dan modul mandiri.',
      },
      'PAKET-C': {
        imageUrl: UNSPLASH.social,
        summary:
          'Program pendidikan kesetaraan setara SMA/MA yang membekali kecakapan hidup dan kesiapan kerja atau kuliah.',
      },
    };
  }
  return {};
}

function buildStarterPrograms(rawType: string): WebsiteConfig['programs'] {
  const normalized = rawType.trim().toLowerCase();
  if (
    normalized === 'smk' ||
    normalized === 'mak' ||
    normalized === 'sma' ||
    normalized === 'ma' ||
    normalized === 'pkbm'
  ) {
    return [];
  }
  if (normalized === 'tk' || normalized === 'ra' || normalized === 'paud') {
    return [
      {
        title: 'Bermain Sambil Belajar',
        description:
          'Stimulasi motorik, bahasa, dan sosial-emosional anak melalui aktivitas bermain edukatif yang menyenangkan.',
        imageUrl: UNSPLASH.kidsArt,
      },
      {
        title: 'Pembiasaan Karakter & Adab',
        description:
          'Menanamkan kemandirian, sopan santun, doa harian, dan rasa peduli terhadap teman sejak usia dini.',
        imageUrl: UNSPLASH.reading,
      },
      {
        title: 'Kreativitas & Seni Anak',
        description:
          'Pengembangan imajinasi melalui kegiatan mewarnai, bernyanyi, bercerita, dan kerajinan tangan sederhana.',
        imageUrl: UNSPLASH.classroom,
      },
    ];
  }
  if (normalized === 'mi' || normalized === 'mts' || normalized === 'pesantren') {
    return [
      {
        title: 'Tahfidz & Literasi Al-Qur’an',
        description:
          'Pembinaan hafalan surat pilihan dan perbaikan bacaan Al-Qur’an secara bertahap dan terukur.',
        imageUrl: UNSPLASH.quran,
      },
      {
        title: 'Literasi & Numerasi Unggul',
        description:
          'Penguatan kemampuan membaca, menulis, dan berpikir logis sebagai fondasi akademik peserta didik.',
        imageUrl: UNSPLASH.reading,
      },
      {
        title: 'Pembinaan Akhlak & Karakter',
        description:
          'Budaya madrasah yang hangat, disiplin, dan membiasakan ibadah serta kepedulian sosial sehari-hari.',
        imageUrl: UNSPLASH.library,
      },
    ];
  }
  return [
    {
      title: 'Literasi & Numerasi Aktif',
      description:
        'Pembelajaran kontekstual yang menumbuhkan kegemaran membaca, berpikir kritis, dan pemecahan masalah.',
      imageUrl: UNSPLASH.reading,
    },
    {
      title: 'Penguatan Karakter & Profil Pelajar',
      description:
        'Pembiasaan disiplin, gotong royong, dan sikap saling menghormati dalam keseharian sekolah.',
      imageUrl: UNSPLASH.classroom,
    },
    {
      title: 'Bakat, Minat & Teknologi',
      description:
        'Fasilitasi eksplorasi sains, seni, olahraga, dan literasi digital sesuai tahap perkembangan siswa.',
      imageUrl: UNSPLASH.library,
    },
  ];
}

function buildStarterAchievements(
  rawType: string,
  currentYear: string,
): WebsiteConfig['achievements'] {
  const normalized = rawType.trim().toLowerCase();
  if (normalized === 'smk' || normalized === 'mak') {
    return [
      {
        id: 'ach-starter-1',
        title: 'Juara 1 Lomba Kompetensi Siswa (LKS) Web Technologies',
        studentOrTeam: 'Tim RPL (Contoh Prestasi)',
        level: 'kabupaten',
        year: currentYear,
        category: 'Vokasi & Teknologi',
        description: 'Meraih peringkat pertama pada seleksi LKS tingkat kabupaten/kota.',
        photoUrl: UNSPLASH.coding,
      },
      {
        id: 'ach-starter-2',
        title: 'Finalis Olimpiade Jaringan & Keamanan Siber Pelajar',
        studentOrTeam: 'Tim TKJ (Contoh Prestasi)',
        level: 'provinsi',
        year: currentYear,
        category: 'Sains & Teknologi',
        description: 'Lolos ke babak final dengan proyek simulasi jaringan kampus yang efisien.',
        photoUrl: UNSPLASH.networking,
      },
    ];
  }
  if (
    normalized === 'mi' ||
    normalized === 'mts' ||
    normalized === 'ma' ||
    normalized === 'pesantren'
  ) {
    return [
      {
        id: 'ach-starter-1',
        title: 'Juara 1 Musabaqah Hifdzil Qur’an (MHQ)',
        studentOrTeam: 'Perwakilan Santri (Contoh Prestasi)',
        level: 'kabupaten',
        year: currentYear,
        category: 'Keagamaan',
        description:
          'Meraih predikat terbaik pada cabang hafalan Al-Qur’an tingkat kabupaten/kota.',
        photoUrl: UNSPLASH.quran,
      },
      {
        id: 'ach-starter-2',
        title: 'Juara 2 Kompetisi Sains Madrasah (KSM)',
        studentOrTeam: 'Tim Olimpiade (Contoh Prestasi)',
        level: 'kabupaten',
        year: currentYear,
        category: 'Akademik',
        description:
          'Berhasil menyumbangkan medali perak pada ajang KSM bidang Matematika Terintegrasi.',
        photoUrl: UNSPLASH.reading,
      },
    ];
  }
  if (normalized === 'tk' || normalized === 'ra' || normalized === 'paud') {
    return [
      {
        id: 'ach-starter-1',
        title: 'Juara 1 Lomba Mewarnai & Kreativitas Anak',
        studentOrTeam: 'Kelompok B (Contoh Prestasi)',
        level: 'kecamatan',
        year: currentYear,
        category: 'Seni & Kreativitas',
        description:
          'Penampilan terbaik pada festival kreativitas anak usia dini tingkat kecamatan.',
        photoUrl: UNSPLASH.kidsArt,
      },
      {
        id: 'ach-starter-2',
        title: 'Penghargaan Sekolah Ramah Anak Berprestasi',
        studentOrTeam: 'Komunitas Sekolah (Contoh)',
        level: 'kabupaten',
        year: currentYear,
        category: 'Kelembagaan',
        description:
          'Apresiasi atas lingkungan belajar yang aman, nyaman, dan mendukung tumbuh kembang anak.',
        photoUrl: UNSPLASH.classroom,
      },
    ];
  }
  return [
    {
      id: 'ach-starter-1',
      title: 'Juara 1 Olimpiade Sains & Matematika Pelajar',
      studentOrTeam: 'Tim Olimpiade (Contoh Prestasi)',
      level: 'kabupaten',
      year: currentYear,
      category: 'Akademik',
      description: 'Meraih medali emas pada ajang kompetisi sains tingkat kabupaten/kota.',
      photoUrl: UNSPLASH.science,
    },
    {
      id: 'ach-starter-2',
      title: 'Juara 2 Festival Seni & Literasi Pelajar',
      studentOrTeam: 'Sanggar Sekolah (Contoh Prestasi)',
      level: 'provinsi',
      year: currentYear,
      category: 'Non-Akademik',
      description:
        'Karya tulis dan penampilan seni siswa meraih apresiasi dewan juri tingkat provinsi.',
      photoUrl: UNSPLASH.library,
    },
  ];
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
    navItems: [
      { id: 'nav-beranda', label: 'Beranda', target: 'home', visible: true, parentId: null },
      { id: 'nav-profil', label: 'Profil', target: 'group', visible: true, parentId: null },
      {
        id: 'nav-profil-sambutan',
        label: 'Sambutan',
        target: 'sambutan',
        visible: true,
        parentId: 'nav-profil',
      },
      {
        id: 'nav-profil-visi-misi',
        label: 'Visi & Misi',
        target: 'visi-misi',
        visible: true,
        parentId: 'nav-profil',
      },
      {
        id: 'nav-profil-unit',
        label: `Profil ${unitLabel}`,
        target: 'page:profil',
        visible: true,
        parentId: 'nav-profil',
      },
      {
        id: 'nav-profil-struktur',
        label: 'Struktur Organisasi',
        target: 'page:struktur-organisasi',
        visible: true,
        parentId: 'nav-profil',
      },
      {
        id: 'nav-profil-guru',
        label: 'Direktori PTK',
        target: 'guru',
        visible: true,
        parentId: 'nav-profil',
      },
      {
        id: 'nav-profil-tata-tertib',
        label: 'Tata Tertib',
        target: 'page:tata-tertib',
        visible: true,
        parentId: 'nav-profil',
      },
      { id: 'nav-akademik', label: 'Akademik', target: 'group', visible: true, parentId: null },
      {
        id: 'nav-akademik-program',
        label: 'Program Unggulan',
        target: 'program',
        visible: true,
        parentId: 'nav-akademik',
      },
      {
        id: 'nav-akademik-ekskul',
        label: 'Ekstrakurikuler',
        target: 'ekskul',
        visible: true,
        parentId: 'nav-akademik',
      },
      {
        id: 'nav-akademik-prestasi',
        label: 'Prestasi',
        target: 'prestasi',
        visible: true,
        parentId: 'nav-akademik',
      },
      { id: 'nav-informasi', label: 'Informasi', target: 'group', visible: true, parentId: null },
      {
        id: 'nav-informasi-blog',
        label: 'Berita & Info',
        target: 'blog',
        visible: true,
        parentId: 'nav-informasi',
      },
      {
        id: 'nav-informasi-agenda',
        label: 'Agenda Kegiatan',
        target: 'agenda',
        visible: true,
        parentId: 'nav-informasi',
      },
      {
        id: 'nav-informasi-galeri',
        label: 'Galeri Foto',
        target: 'galeri',
        visible: true,
        parentId: 'nav-informasi',
      },
      {
        id: 'nav-informasi-unduhan',
        label: 'Dokumen Unduhan',
        target: 'unduhan',
        visible: true,
        parentId: 'nav-informasi',
      },
      { id: 'nav-spmb', label: 'SPMB', target: 'ppdb', visible: true, parentId: null },
    ],
    showTeachersPublic: true,
    showExtracurricularsPublic: true,
    teacherProfiles: input.teacherProfiles ?? {},
    extracurricularExtras: input.extracurricularExtras ?? {},
  });
}
