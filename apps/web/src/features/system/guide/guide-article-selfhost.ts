import { Server } from 'lucide-react';
import { INSTALL_COMMAND } from '@/features/landing/landing-content';
import type { DocArticle } from './guide-types';

export const SELF_HOST_ARTICLE: DocArticle = {
  key: 'self-host',
  group: 'getting-started',
  title: 'Pemasangan di Server Sendiri (VPS)',
  summary:
    'Panduan lengkap memasang SIMSchool gratis di VPS milik sekolah dengan satu perintah: HTTPS otomatis, Dokploy/reverse proxy, backup harian, dan perintah perawatan.',
  icon: Server,
  badgeColor: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  publicOnly: true,
  fullWidthSteps: true,
  concepts: [
    'Kebutuhan minimal VPS: Ubuntu 22.04/24.04 atau Debian 12, minimal 2 vCPU, RAM 2 GB (disarankan 4 GB), disk 20 GB, serta akses SSH root atau sudo.',
    'Satu instalasi mandiri melayani satu sekolah. Saat awal terpasang, modul inti (Data Sekolah, Website Sekolah, SPMB) langsung aktif, dan modul lainnya (Keuangan, Akademik, Absensi, Ujian, PKL, dll.) dapat diaktifkan kapan saja di Pengaturan → Modul. Halaman depan (/) langsung menampilkan website sekolah; login staf di /login dan portal siswa di /portal/login.',
    'Installer otomatis mengenali kondisi server: VPS kosong (memasang Caddy + HTTPS otomatis), server Dokploy (otomatis melewati Traefik Dokploy tanpa mengganggu aplikasi lain), atau mode reverse proxy (SIMSCHOOL_PROXY_PORT=8080) untuk nginx/Apache/Caddy/Coolify/NPM.',
    'Belum punya domain? Tekan Enter saat ditanya domain, installer memakai alamat gratis <IP-VPS>.sslip.io yang tetap ber-HTTPS, dan bisa dipindah kapan saja lewat perintah simschool domain.',
    'Pada instalasi mandiri, sekolah bertindak sebagai pengendali data pribadi (UU 27/2022 PDP) dan bertanggung jawab atas keamanan VPS, pembaruan OS, serta penyimpanan cadangan backup di luar VPS.',
  ],
  steps: [
    {
      title: '1. Siapkan VPS & Arahkan Domain (Opsional)',
      detail:
        'Siapkan VPS Ubuntu 22.04/24.04 atau Debian 12. Bila memakai domain/subdomain sendiri (mis. sim.smkn1contoh.sch.id), buat DNS record A ke IP VPS (bila memakai Cloudflare, pilih DNS only). Jika belum punya domain, lewati langkah DNS ini.',
    },
    {
      title: '2. Jalankan Perintah Installer Satu Baris',
      detail:
        "Login SSH ke VPS lalu jalankan perintah berikut (otomatis memasang versi rilis bawaan; tambahkan `-s <versi>` di akhir perintah jika ingin memasang versi tertentu). Installer memeriksa OS/RAM/disk/port, memasang Docker, mengambil konfigurasi ke /opt/simschool, mengunduh image siap pakai (±1–2 menit, tanpa perlu build berat di VPS), memasang HTTPS Let's Encrypt, membuat sekolah & akun admin, serta menanyakan apakah backup harian otomatis perlu diaktifkan:",
      codeLabel: 'bash — instalasi interaktif',
      code: INSTALL_COMMAND,
    },
    {
      title: '3. Mode Instalasi Otomatis Tanpa Pertanyaan (Opsional)',
      detail:
        'Semua isian identitas sekolah dan akun admin dapat langsung diberikan lewat variabel lingkungan. Variabel tambahan: SIMSCHOOL_REF (opsional, bawaan mengikuti versi rilis installer), SIMSCHOOL_MODULES (bawaan core,blog,ppdb atau all), SIMSCHOOL_DIR (bawaan /opt/simschool), SIMSCHOOL_IGNORE_DNS=y:',
      codeLabel: 'bash — instalasi non-interaktif',
      code: `curl -fsSL https://raw.githubusercontent.com/bozid95/simschool-id/main/install.sh | sudo \\
  APP_DOMAIN=sim.smkn1contoh.sch.id \\
  SCHOOL_NAME="SMK Negeri 1 Contoh" \\
  SCHOOL_NPSN=12345678 \\
  SCHOOL_LEVEL=smk \\
  SCHOOL_TZ=Asia/Jakarta \\
  ADMIN_NAME="Operator" \\
  ADMIN_EMAIL=operator@contoh.sch.id \\
  bash`,
    },
    {
      title: '4. Akses Website, Login Staf & Portal Siswa',
      detail:
        'Di akhir instalasi, catat kata sandi sementara admin (hanya tampil sekali; wajib diganti saat login pertama). Seluruh layanan aktif dalam satu domain:',
      codeLabel: 'alamat layanan',
      code: `https://<domain>/              # Website sekolah (beranda, berita, SPMB, buku tamu)
https://<domain>/login         # Login staf (admin, guru, TU, bendahara)
https://<domain>/portal/login  # Portal siswa dan orang tua`,
    },
    {
      title: '5. Perawatan Sehari-hari dengan Perintah simschool',
      detail:
        'Setelah terpasang, gunakan perintah CLI simschool langsung dari terminal VPS untuk memantau layanan, backup, pembaruan otomatis (dengan rollback bila gagal), hingga ganti domain:',
      codeLabel: 'bash — perintah perawatan',
      code: `simschool status                  # Status layanan, kesehatan aplikasi, versi terpasang
simschool logs api                # Log aplikasi (pilihan: api, web, db, caddy)
simschool backup                  # Backup database sekarang ke /opt/simschool/backups
simschool restore <file-backup>   # Pulihkan database dari file backup
simschool update                  # Backup -> pull -> rebuild -> health check (auto rollback)
simschool domain sim.sekolah.id   # Ganti domain & perbarui sertifikat HTTPS otomatis
simschool restart                 # Jalankan ulang semua layanan
simschool uninstall               # Hapus SIMSchool (backup terakhir disimpan di /root)`,
    },
    {
      title: '6. Server yang Sudah Memakai Reverse Proxy Lain',
      detail:
        'Server Dokploy sudah ditangani otomatis. Untuk nginx, Apache, Caddy, Coolify, atau Nginx Proxy Manager yang sudah memakai port 80/443, jalankan mode reverse proxy (tambah SIMSCHOOL_PROXY_BIND=172.17.0.1 bila proxy berjalan di dalam Docker), lalu teruskan domain dengan HTTPS aktif, header Host & X-Forwarded-Proto, serta batas upload minimal 10 MB:',
      codeLabel: 'bash — mode reverse proxy',
      code: `# Pasang tanpa Caddy (aplikasi buka di 127.0.0.1:8080)
curl -fsSL https://raw.githubusercontent.com/bozid95/simschool-id/main/install.sh | sudo SIMSCHOOL_PROXY_PORT=8080 bash

# Jika reverse proxy berjalan di dalam Docker (Coolify, NPM, Traefik):
curl -fsSL https://raw.githubusercontent.com/bozid95/simschool-id/main/install.sh | sudo SIMSCHOOL_PROXY_PORT=8080 SIMSCHOOL_PROXY_BIND=172.17.0.1 bash`,
    },
    {
      title: '7. Contoh Konfigurasi nginx & Caddy (Mode Reverse Proxy)',
      detail:
        'Setelah mode reverse proxy selesai, arahkan domain sekolah Anda ke http://127.0.0.1:8080 (atau http://172.17.0.1:8080 untuk proxy Docker) dengan HTTPS aktif:',
      codeLabel: 'nginx / caddy',
      code: `# Contoh nginx (lanjutkan dengan: certbot --nginx -d sim.sekolah.sch.id)
server {
  server_name sim.sekolah.sch.id;
  client_max_body_size 10m;
  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}

# Atau contoh Caddy:
sim.sekolah.sch.id {
  reverse_proxy 127.0.0.1:8080
}`,
    },
  ],
  faqs: [
    {
      question: 'Situs tidak bisa dibuka atau sertifikat HTTPS gagal terbit',
      cause:
        'DNS record A domain belum mengarah ke IP VPS atau masih dalam masa propagasi (atau proxy Cloudflare aktif).',
      solution:
        'Cek dengan dig +short <domain>. Pastikan hasilnya sama dengan IP VPS dan Cloudflare disetel DNS only, lalu jalankan simschool restart.',
    },
    {
      question: 'Proses build berhenti atau VPS kehabisan memori (OOM)',
      cause: 'RAM VPS terlalu kecil saat membangun image Docker pertama kali.',
      solution:
        'Gunakan VPS minimal RAM 4 GB atau pastikan swap sudah aktif (cek dengan swapon --show), lalu jalankan ulang installer.',
    },
    {
      question: 'Bagaimana cara pindah dari alamat gratis sslip.io ke domain sekolah?',
      cause: 'Sekolah baru membeli domain .sch.id atau .my.id setelah instalasi awal.',
      solution:
        'Buat record A domain baru ke IP VPS, tunggu beberapa menit, lalu jalankan simschool domain sim.namasekolah.sch.id. Data tetap utuh dan sertifikat HTTPS diperbarui otomatis.',
    },
    {
      question: 'Di mana file backup disimpan dan apakah aman jika VPS rusak?',
      cause:
        'Backup harian bersifat opsional saat instalasi (ENABLE_AUTO_BACKUP=y, retensi bawaan 7 hari, ubah via SIMSCHOOL_BACKUP_DAYS, dilewati bila disk < 500 MB) dan disimpan di /opt/simschool/backups. Backup manual bisa dijalankan kapan saja lewat simschool backup.',
      solution:
        'Salin folder backup ke luar VPS secara berkala (komputer sekolah, Google Drive, atau objek storage S3) agar data tetap selamat bila VPS bermasalah.',
    },
    {
      question: 'Admin lupa kata sandi login di instalasi mandiri',
      cause: 'Kata sandi baru lupa dicatat setelah login pertama.',
      solution:
        'Minta admin sekolah lain mengatur ulang sandi melalui menu Pengaturan → Pengguna. Pastikan sekolah memiliki lebih dari satu akun admin atau cadangan kredensial yang aman.',
    },
  ],
};
