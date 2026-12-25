import type { WebsiteConfig } from './website-config.js';
export { buildStarterPartners } from './website-starter-partner-logos.js';

export const UNSPLASH = {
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

export function buildStarterMajorMedia(rawType: string): WebsiteConfig['majorMedia'] {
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
      DKV: {
        imageUrl: UNSPLASH.kidsArt,
        summary:
          'Mengembangkan desain grafis, ilustrasi digital, fotografi, videografi, serta produksi konten kreatif industri.',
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
  if (normalized === 'pesantren') {
    return {
      TAHFIDZ: {
        imageUrl: UNSPLASH.quran,
        summary:
          "Program hafalan Al-Qur'an 30 Juz bersanad dengan bimbingan musyrif dan setoran harian terstruktur.",
      },
      KITAB: {
        imageUrl: UNSPLASH.library,
        summary:
          'Pendalaman kajian kitab kuning (turats), fiqih, aqidah, akhlak, nahwu, dan sharaf secara berjenjang.',
      },
      BAHASA: {
        imageUrl: UNSPLASH.classroom,
        summary:
          'Pembiasaan komunikasi aktif Bahasa Arab dan Bahasa Inggris dalam keseharian lingkungan asrama santri.',
      },
    };
  }
  return {};
}

export function buildStarterPrograms(rawType: string): WebsiteConfig['programs'] {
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

export function buildStarterAchievements(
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

export function buildStarterNavItems(unitLabel: string): WebsiteConfig['navItems'] {
  return [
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
  ];
}
