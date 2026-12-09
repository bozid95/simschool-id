import { Globe, Lock, Puzzle, Smartphone, type LucideIcon } from 'lucide-react';

export const SITE_URL = 'https://simschool.web.id/';

export const SEO_TITLE = 'SIMSchool — Aplikasi Manajemen Sekolah Gratis & Open Source';

export const SEO_DESCRIPTION =
  'SIMSchool: aplikasi manajemen sekolah gratis & open source (AGPL-3.0) — data siswa, SPP, absensi, rapor, CBT, website & SPMB. Pasang di VPS 1 perintah.';

export const REPO_URL = 'https://github.com/bozid95/simschool-id';

export const DEMO_URL = 'https://demo.simschool.web.id';

export const INSTALL_COMMAND =
  'curl -fsSL https://raw.githubusercontent.com/bozid95/simschool-id/main/install.sh | sudo bash';

export const DEMO_SCHOOL_SLUG = (
  import.meta.env.VITE_DEMO_SCHOOL_SLUG as string | undefined
)?.trim();

export const demoHref = DEMO_SCHOOL_SLUG ? `/site/${encodeURIComponent(DEMO_SCHOOL_SLUG)}` : null;

export const CONTACT_EMAIL = 'widodo.labs@gmail.com';

export const CONTACT_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Tanya SIMSchool')}`;

export const NAV = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#modul', label: 'Modul' },
  { href: '#cara-mulai', label: 'Cara Mulai' },
  { href: '#harga', label: 'Harga' },
];

export const HIGHLIGHTS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Puzzle,
    title: 'Pilih modul sesuai kebutuhan',
    text: 'Aktifkan hanya modul yang dipakai sekolah. Tambah modul kapan saja tanpa pindah aplikasi.',
  },
  {
    icon: Lock,
    title: 'Data aman per sekolah',
    text: 'Setiap sekolah punya ruang data sendiri. Hak akses diatur per peran: admin, bendahara, guru.',
  },
  {
    icon: Smartphone,
    title: 'Portal siswa & orang tua',
    text: 'Siswa dan wali memantau tagihan SPP serta kehadiran langsung dari HP.',
  },
  {
    icon: Globe,
    title: 'Website sekolah siap pakai',
    text: 'Profil sekolah, berita, SPMB online, dan peta lokasi dengan pilihan tema.',
  },
];

export const STEPS = [
  {
    title: 'Konsultasi',
    text: 'Ceritakan kebutuhan sekolah Anda. Kami bantu memilih modul yang tepat.',
  },
  {
    title: 'Akun & data disiapkan',
    text: 'Kami buatkan akun sekolah dan bantu impor data siswa dari Excel.',
  },
  {
    title: 'Sekolah langsung pakai',
    text: 'Staf masuk dari browser, siswa dan wali memantau lewat portal. Tanpa instalasi.',
  },
];

export const FAQ = [
  {
    q: 'Apakah perlu memasang aplikasi atau server?',
    a: 'Tidak. SIMSchool berbasis web dan bisa dibuka dari komputer maupun HP.',
  },
  {
    q: 'Bagaimana cara pembayarannya?',
    a: 'Biaya dihitung per modul yang aktif setiap bulan. Hubungi kami untuk penawaran sesuai jumlah siswa.',
  },
  {
    q: 'Bisa minta fitur khusus untuk sekolah kami?',
    a: 'Bisa. Kami menerima pengembangan modul custom sesuai kebutuhan sekolah.',
  },
];
