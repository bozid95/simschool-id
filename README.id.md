<div align="center">

[🇬🇧 English](README.md) · **🇮🇩 Bahasa Indonesia**

# SIMSchool

**Sistem informasi manajemen sekolah all-in-one untuk 1 sekolah atau yayasan multi-sekolah.**  
Gratis, open source, berbasis web, dan bisa dipasang di server sendiri.

[![Rilis Terbaru](https://img.shields.io/github/v/release/bozid95/simschool-id?include_prereleases&label=rilis&color=6366f1)](https://github.com/bozid95/simschool-id/releases) [![Demo Langsung](https://img.shields.io/badge/demo-simschool.web.id-10b981.svg)](https://simschool.web.id/#demo) [![Lisensi: AGPL-3.0](https://img.shields.io/badge/lisensi-AGPL--3.0-blue.svg)](LICENSE) [![GitHub Stars](https://img.shields.io/github/stars/bozid95/simschool-id?style=flat&color=eab308)](https://github.com/bozid95/simschool-id/stargazers) [![GitHub Forks](https://img.shields.io/github/forks/bozid95/simschool-id?style=flat&color=14b8a6)](https://github.com/bozid95/simschool-id/network/members) ![20 Modul](https://img.shields.io/badge/modul-20%20terintegrasi-0ea5e9.svg) ![16 Tema](https://img.shields.io/badge/tema-16%20SEO--friendly-f59e0b.svg)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?logo=postgresql&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

![SIMSchool di komputer dan HP](docs/screenshots/hero.jpg)

<sub>Semua nama dan angka pada gambar adalah data contoh.</sub>

</div>

## Kenapa SIMSchool

- **20 modul terintegrasi — aktifkan sesuai kebutuhan.** Nyalakan hanya modul yang dibutuhkan sekolah hari ini; nonaktifkan sisanya kapan saja agar tampilan tetap ringkas.
- **1 sekolah atau yayasan multi-sekolah.** Kelola satu sekolah mandiri maupun banyak unit sekolah (SD, SMP, SMA/SMK, Madrasah, Pesantren, PKBM) dalam satu server dengan isolasi data penuh, proteksi lintas-tab, dan domain masing-masing.
- **16 tema website sekolah modern & SEO-friendly.** Dilengkapi Open Graph (OG) dinamis, halaman statis kustom, galeri foto, menu bertingkat, video profil YouTube, FAQ, testimoni, dan direktori alumni publik.
- **Mengikuti aturan sekolah Indonesia.** Format data siswa ala Dapodik, SPMB (jalur domisili, afirmasi, prestasi, mutasi), rapor dengan ekstrakurikuler dan kokurikuler, tata naskah surat dinas, generator hari libur nasional otomatis, Jurnal 7 Kebiasaan Anak Indonesia Hebat, dan penanganan kekerasan sesuai Permendikdasmen 6/2026.
- **Untuk staf, guru, siswa, dan orang tua.** Staf bekerja dari browser; siswa dan orang tua memantau tagihan, jadwal, kehadiran, ujian, dan rapor lewat Portal Siswa dari HP.
- **Keuangan yang bisa diaudit.** Nominal tagihan tersimpan saat terbit, pembayaran tidak bisa dihapus (koreksi lewat pembatalan dua langkah dengan alasan), dan setiap aksi penting tercatat di log audit beserta lokasi IP.

## Demo Langsung

Coba **Portal Admin** dan **Portal Siswa** secara langsung di **[simschool.web.id/#demo](https://simschool.web.id/#demo)** (data demo di-reset otomatis secara berkala).

## Modul (20 Modul Terintegrasi)

Setiap modul bisa diaktifkan atau dinonaktifkan sesuai kebutuhan di **Pengaturan → Modul**. **Data Sekolah** selalu aktif karena datanya dipakai semua modul lain.

| Modul                        | Fitur                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data Sekolah**             | Siswa (impor/ekspor Excel, data lengkap ala Dapodik, _safe delete_ & _bulk delete_), wali murid, guru/PTK, tingkat/jurusan/rombel, tahun ajaran & semester, kenaikan kelas & kelulusan massal                                                                                                                                                                                                                                                                                                                              |
| **Keuangan**                 | Jenis biaya & aturan tarif, potongan/beasiswa, tagihan satuan & massal (nominal tersimpan saat terbit), pembayaran dengan alokasi ke beberapa tagihan, kwitansi bernomor, void dua langkah, rekening koran siswa, laporan tunggakan & penerimaan                                                                                                                                                                                                                                                                           |
| **Tabungan Siswa**           | Setoran & penarikan bernomor, saldo per siswa, saldo awal, impor Excel, buku tabungan & rekap                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Absensi**                  | Isi absensi harian per kelas dari HP, rekap bulanan, generator hari libur nasional Indonesia 1-klik (2020–2100 + preset SKB), pengelompokan & edit rentang libur atomik, batas koreksi, scope wali kelas / guru piket                                                                                                                                                                                                                                                                                                      |
| **Akademik & Rapor**         | Mapel per kelas, input nilai, leger, rapor dengan ekstrakurikuler, kokurikuler, kehadiran, dan catatan wali kelas; cetak dengan kop sekolah                                                                                                                                                                                                                                                                                                                                                                                |
| **Ujian Online (CBT)**       | Bank soal per mapel (PG, PG kompleks, benar/salah, menjodohkan, isian singkat, uraian), gambar & audio, impor Excel, ujian di portal, koreksi uraian, analisis butir, kartu peserta & berita acara                                                                                                                                                                                                                                                                                                                         |
| **Generator Jadwal Cerdas**  | Penyusunan jadwal otomatis 1-klik bebas bentrok (guru, kelas, ruang khusus), dukung jadwal reguler & **semi blok Minggu Ganjil/Genap**, variasi JP per hari (mis. hari Jumat), _moving class_, multi-kampus, edit _drag-and-drop_, halaman jadwal guru & portal siswa, cetak A4 dengan kop surat                                                                                                                                                                                                                           |
| **SPMB**                     | Gelombang & jalur domisili/afirmasi/prestasi/mutasi dengan kuota, formulir pendaftaran online & cek status, verifikasi berkas, seleksi, konversi pendaftar menjadi siswa                                                                                                                                                                                                                                                                                                                                                   |
| **Website Sekolah**          | **16 tema bawaan modern & SEO-friendly** (_Editorial Hero, Modern Split, Surat Kabar, Vokasi & Industri, Madrasah Islami, Minimalis, Ceria Warna-warni, Akademi Prestisius, Hijau Asri, Gradien Dinamis, Bento Grid, PKBM, Liquid Glass, Dark Tech, Swiss Editorial, Neo-Pop Creative_), berita & pengumuman, halaman statis kustom (`/p/:slug`), galeri foto (`/galeri`), menu bertingkat, video YouTube, hitung mundur SPMB, testimoni, FAQ, direktori alumni publik (`/alumni`), Open Graph dinamis, dan domain sendiri |
| **Kepegawaian**              | Data pegawai, penugasan wali kelas & guru piket, presensi pegawai                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Surat Menyurat**           | Agenda surat masuk dengan lampiran, disposisi berantai, surat keluar bernomor otomatis, template surat dengan isian data siswa/pegawai, cetak sesuai tata naskah dinas                                                                                                                                                                                                                                                                                                                                                     |
| **Pelanggaran Siswa**        | Jenis pelanggaran & poin, pencatatan, catatan pembinaan, rekap per siswa                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Sekolah Aman**             | Aduan rahasia dari portal, penanganan oleh tim dengan izin terbatas, alur penanganan sekolah atau rujukan                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Jurnal 7 KAIH**            | Isian harian 7 Kebiasaan Anak Indonesia Hebat oleh siswa/orang tua, komentar & rekap wali kelas                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Perpustakaan**             | Katalog buku (_safe delete_ satuan & massal), peminjaman & pengembalian, denda                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Inventaris**               | Aset per ruangan, kondisi barang, riwayat mutasi & penghapusan                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Buku Tamu**                | Pencatatan tamu oleh petugas dan formulir tamu online berbasis QR                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **E-Voting**                 | Pemilihan OSIS, kandidat, pemungutan suara rahasia dari portal, hasil suara                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **PKL / Prakerin**           | Mitra dunia usaha/industri (DUDI), periode PKL, penempatan siswa (satuan & massal), jurnal harian dari portal siswa, persetujuan massal pembimbing, nilai akhir & cetak surat pengantar                                                                                                                                                                                                                                                                                                                                    |
| **Alumni**                   | Data lulusan per tahun & jurusan, tracer study dari portal alumni, permohonan legalisir & surat keterangan lulus, direktori alumni publik                                                                                                                                                                                                                                                                                                                                                                                  |
| **Portal Siswa & Orang Tua** | Tagihan & riwayat bayar, jadwal pelajaran, kehadiran, ujian, rapor, tabungan, perpustakaan, jurnal 7 KAIH, PKL, poin pelanggaran, e-voting, aduan                                                                                                                                                                                                                                                                                                                                                                          |
| **Sistem & Keamanan**        | Pengguna & role dengan izin per aksi, branding sekolah, kop surat, log audit (pelaku, waktu, data sebelum/sesudah, lokasi IP), proteksi lintas-tab multi-sekolah, _optimistic locking_                                                                                                                                                                                                                                                                                                                                     |

Panduan pemakaian langkah demi langkah beserta diagram alur tersedia langsung di dalam aplikasi (menu **Panduan**).

## Cara Memakai

### 1. Pasang di VPS Sendiri (Gratis — 1 Perintah)

Siapkan VPS Ubuntu 22.04/24.04 atau Debian 12 (minimal 2 vCPU, RAM 2 GB, disk 20 GB), lalu jalankan:

```bash
curl -fsSL https://get.simschool.web.id | sudo bash
```

Untuk memasang versi tertentu (misalnya `0.1.0-beta.25`), sebutkan versinya di belakang perintah:

```bash
curl -fsSL https://get.simschool.web.id | sudo bash -s 0.1.0-beta.25
```

Installer menanyakan nama sekolah, data admin, dan domain, lalu memasang semuanya secara otomatis: Docker, database, HTTPS (Caddy atau Traefik milik Dokploy), akun admin, dan backup harian. Belum punya domain? Tekan Enter saat ditanya, installer memakai alamat gratis `sslip.io` yang tetap ber-HTTPS dan bisa diganti ke domain sendiri kapan saja dengan `simschool domain`.

Setelah terpasang:

| Alamat                          | Isi                        |
| :------------------------------ | :------------------------- |
| `https://<domain>/`             | Website sekolah            |
| `https://<domain>/login`        | Login staf                 |
| `https://<domain>/portal/login` | Portal siswa dan orang tua |

Perintah perawatan harian:

- `simschool status` — cek status layanan, kesehatan aplikasi & versi terpasang
- `simschool backup` — backup lengkap 1-file `.tar.gz` (database PostgreSQL + seluruh media/storage)
- `simschool restore <file.tar.gz>` — pemulihan tervalidasi (database + media)
- `simschool update` — backup otomatis, tarik versi terbaru, migrasi & rollback otomatis bila gagal
- `simschool domain <domain-baru>` — ganti domain tanpa kehilangan data

Panduan lengkap: [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md).

### 2. Deploy di Dokploy (Docker Compose)

Anda juga bisa langsung men-deploy SIMSchool di Dokploy menggunakan [`deploy/dokploy-template/docker-compose.yml`](deploy/dokploy-template/docker-compose.yml) (menarik image siap pakai `ghcr.io/bozid95/simschool-api` dan `simschool-web`). Setelah deploy, buka domain Anda untuk menyelesaikan setup awal lewat **Web Setup Wizard (`/setup`)**.

### 3. Menjalankan untuk Pengembangan Lokal

Butuh Node.js 24, pnpm 10, dan PostgreSQL.

```bash
cp .env.example .env    # isi koneksi database dan akun admin awal
pnpm i
pnpm db:migrate
pnpm db:seed:demo       # data contoh (opsional)
pnpm dev                # API http://localhost:3000/api, web http://localhost:5173
```

Pemeriksaan sebelum mengirim perubahan: `pnpm lint && pnpm typecheck && pnpm test`.

### 4. Mode Yayasan / Multi-Sekolah

Selain untuk 1 sekolah mandiri, SIMSchool dapat dijalankan dalam **1 platform untuk mengelola banyak sekolah dalam satu yayasan** (misalnya SD, SMP, SMA/SMK dalam satu server dengan isolasi data per sekolah), lengkap dengan Halaman Portal Lembaga (`/lembaga`), pustaka media bersama antar-unit, kontrol modul per sekolah, dan domain masing-masing sekolah.

## Teknologi

| Bagian   | Teknologi                                            |
| :------- | :--------------------------------------------------- |
| Backend  | NestJS, TypeScript, Prisma                           |
| Database | PostgreSQL                                           |
| Frontend | React, Vite, Tailwind CSS, shadcn/ui, TanStack Query |
| Test     | Jest + Supertest (API), Playwright (web)             |
| Deploy   | Docker Compose, Nginx, Caddy / Traefik               |

Arsitektur: modular monolith dengan isolasi data per sekolah (`schoolId`), proteksi default-deny pada setiap endpoint (`ModuleGuard` + `PermissionGuard`), serta logging HTTP/error terstruktur dengan log rotation Docker. Lihat peta struktur di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) dan aturan penulisan kode di [docs/MODULE_GUIDE.md](docs/MODULE_GUIDE.md).

## Dokumentasi

| Dokumen                                                | Kegunaan                                                                               |
| :----------------------------------------------------- | :------------------------------------------------------------------------------------- |
| [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md)           | Panduan instalasi VPS, domain, HTTPS, reverse proxy, backup, dan update                |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)           | Peta arsitektur, alur keamanan multi-tenant, dan standar folder/penamaan               |
| [docs/FILE_STRUCTURE.md](docs/FILE_STRUCTURE.md)       | Pohon folder & penjelasan seluruh file (diperbarui otomatis via `pnpm docs:structure`) |
| [docs/MODULE_GUIDE.md](docs/MODULE_GUIDE.md)           | Panduan teknis membuat modul baru, aturan keamanan, dan pengujian                      |
| [docs/THEME_GUIDE.md](docs/THEME_GUIDE.md)             | Panduan membuat tema website sekolah dan galeri tema komunitas                         |
| [docs/VERSIONING_GUIDE.md](docs/VERSIONING_GUIDE.md)   | Panduan memahami Semantic Versioning (`X.Y.Z`) & alur rilis                            |
| [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) | Checklist teknis sebelum dan sesudah merilis versi baru                                |
| [docs/ROADMAP.md](docs/ROADMAP.md)                     | Peta jalan pengembangan SIMSchool                                                      |
| [CONTRIBUTING.md](CONTRIBUTING.md)                     | Alur kontribusi, Conventional Commits, dan verifikasi sebelum PR                       |
| [CHANGELOG.md](CHANGELOG.md)                           | Riwayat perubahan tiap versi rilis                                                     |
| [SECURITY.md](SECURITY.md)                             | Prosedur pelaporan celah keamanan                                                      |

## Pertumbuhan Stars

<a href="https://www.star-history.com/#bozid95/simschool-id&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=bozid95/simschool-id&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=bozid95/simschool-id&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=bozid95/simschool-id&type=Date" />
 </picture>
</a>

## Lisensi

SIMSchool dirilis dengan lisensi [GNU Affero General Public License v3.0](LICENSE). Anda bebas memakai, mempelajari, mengubah, dan membagikannya. Bila Anda menjalankan versi yang diubah sebagai layanan untuk orang lain, kode perubahannya wajib dibuka dengan lisensi yang sama.

Nama dan logo "SIMSchool" bukan bagian dari lisensi kode dan tidak boleh dipakai untuk layanan pihak lain tanpa izin.

Lokasi IP pada log audit memakai _IP Geolocation by [DB-IP](https://db-ip.com)_.
