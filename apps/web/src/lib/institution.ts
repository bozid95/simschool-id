export type InstitutionType =
  | 'tk'
  | 'sd'
  | 'smp'
  | 'sma'
  | 'smk'
  | 'ra'
  | 'mi'
  | 'mts'
  | 'ma'
  | 'mak'
  | 'pkbm'
  | 'pesantren';

export type EducationLevel =
  | 'paud'
  | 'dasar'
  | 'menengah-pertama'
  | 'menengah-atas'
  | 'kesetaraan'
  | 'pesantren';

export type InstitutionOption = {
  id: InstitutionType;
  label: string;
  description: string;
  ministry: 'Kemendikdasmen' | 'Kemenag';
  level: EducationLevel;
};

export const INSTITUTION_TYPE_OPTIONS: InstitutionOption[] = [
  {
    id: 'tk',
    label: 'TK',
    description: 'Taman Kanak-kanak',
    ministry: 'Kemendikdasmen',
    level: 'paud',
  },
  {
    id: 'sd',
    label: 'SD',
    description: 'Sekolah Dasar',
    ministry: 'Kemendikdasmen',
    level: 'dasar',
  },
  {
    id: 'smp',
    label: 'SMP',
    description: 'Sekolah Menengah Pertama',
    ministry: 'Kemendikdasmen',
    level: 'menengah-pertama',
  },
  {
    id: 'sma',
    label: 'SMA',
    description: 'Sekolah Menengah Atas',
    ministry: 'Kemendikdasmen',
    level: 'menengah-atas',
  },
  {
    id: 'smk',
    label: 'SMK',
    description: 'Sekolah Menengah Kejuruan',
    ministry: 'Kemendikdasmen',
    level: 'menengah-atas',
  },
  { id: 'ra', label: 'RA', description: 'Raudhatul Athfal', ministry: 'Kemenag', level: 'paud' },
  {
    id: 'mi',
    label: 'MI',
    description: 'Madrasah Ibtidaiyah',
    ministry: 'Kemenag',
    level: 'dasar',
  },
  {
    id: 'mts',
    label: 'MTs',
    description: 'Madrasah Tsanawiyah',
    ministry: 'Kemenag',
    level: 'menengah-pertama',
  },
  {
    id: 'ma',
    label: 'MA',
    description: 'Madrasah Aliyah',
    ministry: 'Kemenag',
    level: 'menengah-atas',
  },
  {
    id: 'mak',
    label: 'MAK',
    description: 'Madrasah Aliyah Kejuruan',
    ministry: 'Kemenag',
    level: 'menengah-atas',
  },
  {
    id: 'pkbm',
    label: 'PKBM',
    description: 'Pusat Kegiatan Belajar Masyarakat (Paket A/B/C)',
    ministry: 'Kemendikdasmen',
    level: 'kesetaraan',
  },
  {
    id: 'pesantren',
    label: 'Pesantren',
    description: 'Pondok Pesantren (Ula / Wustha / Ulya)',
    ministry: 'Kemenag',
    level: 'pesantren',
  },
];

export const DEFAULT_INSTITUTION_TYPE: InstitutionType = 'smk';

export type InstitutionTerms = {
  type: InstitutionType;
  label: string;
  level: EducationLevel;
  unit: string;
  leader: string;
  student: string;
  classGroup: string;
  gradeLevel: string;
  gradeExamples: string;
  classExample: string;
  usesMajors: boolean;
  major: string;
  program: string;
  programDescription: string;
  previousSchoolHint: string;
  isVocational: boolean;
  isMadrasah: boolean;
};

export const PROGRAM_DESCRIPTIONS: Record<
  'vocational' | 'academic' | 'basic' | 'paud' | 'kesetaraan' | 'pesantren',
  string
> = {
  vocational:
    'Kompetensi keahlian yang diselaraskan dengan kebutuhan dunia usaha dan dunia industri.',
  academic: 'Pilihan kelompok mata pelajaran untuk menyiapkan studi lanjut ke perguruan tinggi.',
  basic: 'Program pembinaan dan kelas unggulan untuk mengembangkan potensi setiap peserta didik.',
  paud: 'Kegiatan bermain sambil belajar untuk menumbuhkan kemandirian, karakter, dan kreativitas anak.',
  kesetaraan:
    'Program pendidikan kesetaraan (Paket A, Paket B, Paket C) dan keterampilan untuk semua kalangan.',
  pesantren:
    "Program pendidikan kepesantrenan (Tahfidzul Qur'an, kajian kitab kuning, dan pembinaan bahasa & akhlak santri).",
};

export const DEFAULT_LEADER_TITLES = [
  'Kepala Sekolah',
  'Kepala Madrasah',
  'Kepala TK',
  'Kepala RA',
  'Kepala PKBM',
  'Pengasuh Pondok',
  'Pengasuh Pesantren',
];

const PREVIOUS_SCHOOL_HINT: Record<EducationLevel, string> = {
  paud: 'Kelompok bermain / PAUD asal (jika ada)',
  dasar: 'TK / RA asal (jika ada)',
  'menengah-pertama': 'SD / MI asal',
  'menengah-atas': 'SMP / MTs asal',
  kesetaraan: 'Sekolah / PKBM asal atau ijazah terakhir (jika ada)',
  pesantren: 'Sekolah / Madrasah / Pondok asal (jika ada)',
};

const GRADE_EXAMPLES: Record<EducationLevel, string> = {
  paud: 'A, B',
  dasar: '1, 2, 3, 4, 5, 6',
  'menengah-pertama': 'VII, VIII, IX',
  'menengah-atas': 'X, XI, XII',
  kesetaraan: 'Fase A–F / Tingkatan 1–6',
  pesantren: 'Ula, Wustha, Ulya',
};

const CLASS_EXAMPLES: Record<EducationLevel, string> = {
  paud: 'B1',
  dasar: '1A',
  'menengah-pertama': 'VII A',
  'menengah-atas': 'X-1',
  kesetaraan: 'Paket C - XII A',
  pesantren: 'Ula 1 / Wustha A',
};

export function getInstitutionOption(type: string | null | undefined): InstitutionOption {
  return (
    INSTITUTION_TYPE_OPTIONS.find((o) => o.id === type) ??
    INSTITUTION_TYPE_OPTIONS.find((o) => o.id === DEFAULT_INSTITUTION_TYPE)!
  );
}

export function getInstitutionTerms(type: string | null | undefined): InstitutionTerms {
  const opt = getInstitutionOption(type);
  const isMadrasah = opt.ministry === 'Kemenag';
  const isPesantren = opt.level === 'pesantren';
  const isVocational = opt.id === 'smk' || opt.id === 'mak';
  const isPaud = opt.level === 'paud';
  const isKesetaraan = opt.level === 'kesetaraan';
  const usesMajors = opt.level === 'menengah-atas' || isKesetaraan || isPesantren;
  const programKind = isPesantren
    ? 'pesantren'
    : isKesetaraan
      ? 'kesetaraan'
      : isVocational
        ? 'vocational'
        : usesMajors
          ? 'academic'
          : isPaud
            ? 'paud'
            : 'basic';
  return {
    type: opt.id,
    label: opt.label,
    level: opt.level,
    unit: isPesantren
      ? 'Pondok Pesantren'
      : isKesetaraan
        ? 'PKBM'
        : isMadrasah
          ? 'Madrasah'
          : 'Sekolah',
    leader: isPesantren
      ? 'Pengasuh Pondok'
      : isKesetaraan
        ? 'Kepala PKBM'
        : isPaud
          ? `Kepala ${opt.label}`
          : isMadrasah
            ? 'Kepala Madrasah'
            : 'Kepala Sekolah',
    student: isPesantren
      ? 'Santri'
      : isKesetaraan
        ? 'Warga Belajar'
        : isPaud
          ? 'Anak Didik'
          : 'Peserta Didik',
    classGroup: isPesantren
      ? 'Kelas / Halaqah'
      : isKesetaraan || isPaud
        ? 'Kelompok Belajar'
        : 'Rombongan Belajar',
    gradeLevel: isPesantren
      ? 'Marhalah'
      : isKesetaraan
        ? 'Tingkatan / Fase'
        : isPaud
          ? 'Kelompok'
          : 'Tingkat',
    gradeExamples: GRADE_EXAMPLES[opt.level],
    classExample: isVocational ? 'X AKL 1' : CLASS_EXAMPLES[opt.level],
    usesMajors,
    major: isPesantren
      ? 'Program Kepesantrenan'
      : isKesetaraan
        ? 'Program Kesetaraan'
        : isVocational
          ? 'Program Keahlian'
          : 'Jurusan',
    program: isPesantren
      ? 'Program Kepesantrenan'
      : isKesetaraan
        ? 'Program Kesetaraan'
        : isVocational
          ? 'Program Keahlian'
          : usesMajors
            ? 'Jurusan'
            : isPaud
              ? 'Program Kegiatan'
              : 'Program Unggulan',
    programDescription: PROGRAM_DESCRIPTIONS[programKind],
    previousSchoolHint: PREVIOUS_SCHOOL_HINT[opt.level],
    isVocational,
    isMadrasah,
  };
}

export function adaptTerms(text: string, terms: InstitutionTerms): string {
  let out = text;
  if (terms.level === 'pesantren') {
    out = out
      .replace(/\bSekolah\b/g, 'Pondok Pesantren')
      .replace(/\bsekolah\b/g, 'pondok pesantren')
      .replace(/\bSiswa\b/g, 'Santri')
      .replace(/\bsiswa\b/g, 'santri')
      .replace(/\bGuru\b/g, 'Ustadz/Ustadzah')
      .replace(/\bguru\b/g, 'ustadz/ustadzah');
  } else if (terms.isMadrasah) {
    out = out.replace(/\bSekolah\b/g, 'Madrasah').replace(/\bsekolah\b/g, 'madrasah');
  }
  if (terms.level === 'kesetaraan') {
    out = out
      .replace(/\bSekolah\b/g, 'PKBM')
      .replace(/\bsekolah\b/g, 'PKBM')
      .replace(/\bSiswa\b/g, 'Warga Belajar')
      .replace(/\bsiswa\b/g, 'warga belajar')
      .replace(/\bGuru\b/g, 'Tutor')
      .replace(/\bguru\b/g, 'tutor');
  }
  if (terms.level === 'paud') {
    out = out
      .replace(/\bSiswa\b/g, 'Anak Didik')
      .replace(/\bsiswa\b/g, 'anak didik')
      .replace(/\bKelas\b/g, 'Kelompok')
      .replace(/\bkelas\b/g, 'kelompok');
  }
  return out;
}
