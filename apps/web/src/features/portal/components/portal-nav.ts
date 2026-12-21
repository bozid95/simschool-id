import {
  BookOpen,
  BriefcaseBusiness,
  CalendarCheck2,
  FileText,
  GraduationCap,
  HeartHandshake,
  Home,
  MonitorCheck,
  PiggyBank,
  Receipt,
  ShieldAlert,
  ShieldPlus,
  User,
  Vote,
} from 'lucide-react';

export type PortalNavCategory = 'utama' | 'akademik' | 'keuangan' | 'kesiswaan';

export type PortalNavItem = {
  to: string;
  label: string;
  shortLabel?: string;
  icon: typeof Home;
  end: boolean;
  module?: string;
  category: PortalNavCategory;
  iconBg: string;
  description?: string;
  alumniOnly?: boolean;
};

export const PORTAL_CATEGORY_LABELS: Record<Exclude<PortalNavCategory, 'utama'>, string> = {
  akademik: 'Akademik',
  keuangan: 'Keuangan',
  kesiswaan: 'Kesiswaan & Layanan',
};

export const PORTAL_NAV: PortalNavItem[] = [
  {
    to: '/portal',
    label: 'Beranda',
    icon: Home,
    end: true,
    category: 'utama',
    iconBg: 'bg-primary/10 text-primary',
    description: 'Ringkasan informasi',
  },
  {
    to: '/portal/finance',
    label: 'Tagihan SPP',
    shortLabel: 'SPP',
    icon: Receipt,
    end: false,
    module: 'finance',
    category: 'keuangan',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Tagihan dan riwayat pembayaran',
  },
  {
    to: '/portal/attendance',
    label: 'Absensi',
    icon: CalendarCheck2,
    end: false,
    module: 'attendance',
    category: 'akademik',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Rekap kehadiran bulanan',
  },
  {
    to: '/portal/savings',
    label: 'Tabungan',
    icon: PiggyBank,
    end: false,
    module: 'savings',
    category: 'keuangan',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Saldo dan mutasi tabungan',
  },
  {
    to: '/portal/exams',
    label: 'Ujian Online',
    shortLabel: 'Ujian',
    icon: MonitorCheck,
    end: false,
    module: 'cbt',
    category: 'akademik',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Kerjakan ujian online',
  },
  {
    to: '/portal/report-cards',
    label: 'Rapor',
    icon: FileText,
    end: false,
    module: 'academic',
    category: 'akademik',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Nilai dan rapor semester',
  },
  {
    to: '/portal/library',
    label: 'Perpustakaan',
    shortLabel: 'Perpus',
    icon: BookOpen,
    end: false,
    module: 'library',
    category: 'kesiswaan',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Buku yang sedang dipinjam',
  },
  {
    to: '/portal/habits',
    label: 'Jurnal 7 KAIH',
    shortLabel: '7 KAIH',
    icon: HeartHandshake,
    end: false,
    module: 'habits',
    category: 'kesiswaan',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Jurnal 7 Kebiasaan Anak Indonesia Hebat',
  },
  {
    to: '/portal/pkl',
    label: 'PKL',
    icon: BriefcaseBusiness,
    end: false,
    module: 'pkl',
    category: 'akademik',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Penempatan & jurnal harian PKL',
  },
  {
    to: '/portal/discipline',
    label: 'Poin & Tata Tertib',
    shortLabel: 'Poin',
    icon: ShieldAlert,
    end: false,
    module: 'discipline',
    category: 'kesiswaan',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Catatan pelanggaran & poin',
  },
  {
    to: '/portal/safety',
    label: 'Sekolah Aman',
    shortLabel: 'Lapor',
    icon: ShieldPlus,
    end: false,
    module: 'safety',
    category: 'kesiswaan',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Aduan rahasia perundungan/kekerasan',
  },
  {
    to: '/portal/voting',
    label: 'E-Voting OSIS',
    shortLabel: 'E-Voting',
    icon: Vote,
    end: false,
    module: 'evoting',
    category: 'kesiswaan',
    iconBg: 'bg-primary/10 text-primary ring-1 ring-primary/15',
    description: 'Pemilihan ketua OSIS',
  },
  {
    to: '/portal/alumni',
    label: 'Alumni',
    icon: GraduationCap,
    end: false,
    module: 'alumni',
    category: 'utama',
    iconBg: 'bg-primary/10 text-primary',
    alumniOnly: true,
    description: 'Tracer study & permohonan legalisir',
  },
  {
    to: '/portal/profile',
    label: 'Profil',
    icon: User,
    end: false,
    category: 'utama',
    iconBg: 'bg-muted text-foreground',
    description: 'Data diri dan kata sandi',
  },
];

export function availableNav(modules: string[], alumni = false): PortalNavItem[] {
  return PORTAL_NAV.filter((item) => {
    if (item.module && !modules.includes(item.module)) return false;
    if (alumni) return item.alumniOnly || item.to === '/portal/profile';
    return !item.alumniOnly;
  });
}

export function serviceNav(modules: string[]): PortalNavItem[] {
  return availableNav(modules, false).filter((item) => item.category !== 'utama');
}

export function groupServicesByCategory(items: PortalNavItem[]) {
  const order: Exclude<PortalNavCategory, 'utama'>[] = ['akademik', 'keuangan', 'kesiswaan'];
  return order
    .map((cat) => ({
      key: cat,
      label: PORTAL_CATEGORY_LABELS[cat],
      items: items.filter((item) => item.category === cat),
    }))
    .filter((group) => group.items.length > 0);
}

export function findNavByPath(pathname: string): PortalNavItem | undefined {
  return PORTAL_NAV.find((item) =>
    item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`),
  );
}

const BOTTOM_BAR_PRIORITY = ['/portal', '/portal/attendance', '/portal/finance'];

export function bottomBarNav(modules: string[], alumni = false) {
  const all = availableNav(modules, alumni);
  if (alumni) {
    return { bar: all, allServices: [] as PortalNavItem[] };
  }

  const services = serviceNav(modules);
  const profile = all.find((item) => item.to === '/portal/profile');

  // Ambil maksimal 3 menu cepat (Beranda, Absensi, SPP) + tombol Layanan + Profil = 5 slot
  const quick: PortalNavItem[] = [];
  for (const path of BOTTOM_BAR_PRIORITY) {
    const found = all.find((item) => item.to === path);
    if (found) quick.push(found);
  }
  if (quick.length < 3) {
    for (const item of services) {
      if (quick.length >= 3) break;
      if (!quick.some((q) => q.to === item.to)) quick.push(item);
    }
  }

  const bar = profile ? [...quick, profile] : quick;
  return { bar, allServices: services };
}
