export type PlatformOverviewSchoolSummary = {
  id: string;
  name: string;
  institutionType: string;
  status: SchoolStatus;
  activeStudents: number;
  activeTeachers: number;
  activeClassrooms: number;
  monthIncome: number;
  unpaidAmount: number;
};

export type PlatformOverview = {
  totalSchools: number;
  enabledModules: number;
  activeSchools: number;
  suspendedSchools: number;
  activeStudents: number;
  activeTeachers: number;
  activeClassrooms: number;
  monthIncome: number;
  unpaidAmount: number;
  schoolsByLevel: { institutionType: string; count: number }[];
  schools: PlatformOverviewSchoolSummary[];
};

export type PlatformAnalytics = {
  newSchoolsByMonth: { month: string; count: number }[];
  moduleAdoption: { moduleKey: string; activeSchools: number }[];
  schoolsByLevel: { institutionType: string; count: number }[];
  usage: {
    totalSchools: number;
    activeStudents: number;
    activeSchools7d: number;
    activeSchools30d: number;
    suspendedSchools: number;
  };
  inactiveSchools: { schoolId: string; schoolName: string; lastActiveAt: string | null }[];
};

export type SchoolStatus = 'ACTIVE' | 'SUSPENDED';

export type PlatformSchoolModule = {
  moduleKey: string;
  enabled: boolean;
};

export type PlatformSchoolUser = {
  schoolUserId: string;
  userId: string;
  name: string;
  email: string;
  status: string;
  userStatus: string;
  mustChangePassword: boolean;
  roles: string[];
  isPlatformAdmin: boolean;
  otherSchools: number;
  lastSeenAt: string | null;
};

export type PlatformMapPoint = {
  schoolId: string;
  name: string;
  institutionType: string;
  status: SchoolStatus;
  activeStudents: number;
  latitude: number;
  longitude: number;
  locationSource: string | null;
};

export type PlatformMap = {
  points: PlatformMapPoint[];
  withoutLocation: number;
  geocodable: number;
};

export type GeocodeResult = {
  processed: number;
  found: number;
  notFound: number;
  remaining: number;
};

export type PlatformActivityItem = {
  id: string;
  createdAt: string;
  action: string;
  entity: string;
  entityId: string | null;
  schoolId: string;
  schoolName: string;
  user: { id: string; name: string; email: string } | null;
  userName: string | null;
  ip: string | null;
  userAgent: string | null;
  device: string | null;
  location: string | null;
  before: unknown;
  after: unknown;
};

export type PlatformActivityOptions = {
  schools: { id: string; name: string }[];
  entities: string[];
};

export const PLATFORM_ACTION_LABELS: Record<string, string> = {
  'platform.school.create': 'Daftarkan sekolah',
  'platform.school.update': 'Ubah identitas sekolah',
  'platform.school.suspend': 'Tangguhkan sekolah',
  'platform.school.activate': 'Aktifkan sekolah',
  'platform.school.geocode': 'Cari lokasi dari alamat',
  'platform.school.domain': 'Ubah domain kustom website',
  'platform.school.domain_verify': 'Aktifkan domain kustom',
  'platform.module.toggle': 'Ubah modul aktif sekolah',
  'platform.subscription.update': 'Ubah akses modul',
  'platform.user.reset_password': 'Reset kata sandi akun',
};

export const TIMEZONE_OPTIONS = [
  { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)' },
];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatMonthShort(month: string): string {
  const [y, m] = month.split('-').map(Number);
  if (!y || !m) return month;
  return `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}`;
}

export function formatLastActive(iso: string | null): string {
  if (!iso) return 'Belum pernah';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / (24 * 60 * 60 * 1000));
  if (days <= 0) return 'Hari ini';
  if (days === 1) return 'Kemarin';
  if (days < 30) return `${days} hari lalu`;
  const months = Math.floor(days / 30);
  return months < 12 ? `${months} bulan lalu` : `${Math.floor(months / 12)} tahun lalu`;
}

export type BootstrapResult = {
  schoolId: string;
  slug: string;
  adminEmail: string;
  temporaryPassword: string | null;
};

export type PlatformSchoolDetail = {
  id: string;
  name: string;
  slug: string | null;
  npsn: string | null;
  timezone: string;
  institutionType: string;
  status: SchoolStatus;
  suspendedReason: string | null;
  suspendedAt: string | null;
  latitude: number | null;
  longitude: number | null;
  locationSource: string | null;
  address: string | null;
  customDomain: string | null;
  customDomainVerifiedAt: string | null;
  customDomainRequestedAt: string | null;
  appDomain: string;
  appDomainIps: string[];
  createdAt: string;
  activeStudents: number;
  lastActiveAt: string | null;
  modules: PlatformSchoolModule[];
};

export const SCHOOL_MODULE_LABELS: Record<string, string> = {
  core: 'Data Sekolah',
  finance: 'Keuangan',
  blog: 'Website Sekolah',
  attendance: 'Absensi',
  ppdb: 'SPMB',
  savings: 'Tabungan Siswa',
  hris: 'Kepegawaian',
  discipline: 'Pelanggaran Siswa',
  library: 'Perpustakaan',
  guestbook: 'Buku Tamu',
  inventory: 'Inventaris',
  evoting: 'E-Voting OSIS',
  academic: 'Akademik & Rapor',
  cbt: 'Ujian Online',
  letters: 'Surat Menyurat',
  safety: 'Sekolah Aman',
  habits: 'Jurnal 7 KAIH',
  alumni: 'Alumni',
  pkl: 'PKL / Prakerin',
};
