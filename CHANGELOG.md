# Changelog SIMSchool

Proyek ini mengikuti [Semantic Versioning (SemVer)](https://semver.org/):

- `0.x.y` (**Public Beta**): fitur inti lengkap & dapat dipakai publik, namun pembaruan minor dapat membawa perubahan skema/migrasi database.
- `PATCH` (`0.1.x`): perbaikan bug, penyesuaian UI kecil, dan _security patch_.
- `MINOR` (`0.x.0`): penambahan fitur/modul baru atau migrasi database baru.
- `MAJOR` (`1.0.0`+): rilis stabil penuh (_General Availability_) dan perubahan besar antar-versi utama.

## [0.1.0-beta.26] - 2026-12-30

### Hardening Keamanan, Perbaikan Kritis CBT/SPMB, & Observabilitas Operasional

- **Perbaikan Kritis SPMB/PPDB:** memperbaiki error saat mengonversi pendaftar diterima menjadi siswa (`enroll`), mengganti penomoran pendaftaran ke `NumberSequenceService` atomik agar tidak bentrok saat pendaftar bersamaan, menerapkan perbandingan kode akses _constant-time_, serta menegakkan jadwal gelombang dan batas kapasitas pendaftar publik.
- **Keamanan & Keandalan Ujian Online (CBT) di NAT Sekolah:** menyesuaikan rate-limit login portal (`ip_email` + plafon IP khusus NAT sekolah + batas per akun) agar ratusan siswa serentak di satu jaringan sekolah tidak terkena 429 palsu sambil tetap melindungi brute-force per akun; menambahkan variabel lingkungan `TRUST_PROXY` dan `DATABASE_POOL_MAX`; memfinalisasi otomatis attempt kadaluwarsa saat `start()`; menegakkan status kunci ujian (`lockedAt`) dan `singleDevice` saat `submit()`; serta menyelaraskan batas perpanjangan waktu proktor hingga 180 menit dengan sinkronisasi `deadlineAt` otomatis di klien.
- **Proteksi Sesi Klien, PC Lab Bersama, & Multi-Sekolah:** membersihkan cache query saat login/logout portal maupun staf, memisahkan draft jawaban CBT di `localStorage` per `studentId` dan menghapusnya saat submit/logout, mengirim header `X-School-Id` pada permintaan `GET` dan unduhan file, serta memperketat sanitasi HTML/CSS kustom.
- **Kenaikan Kelas & Privasi Direktori Alumni:** menutup enrollment aktif tahun ajaran lama (`ENDED`) secara otomatis pada `bulkPromote` agar siswa yang naik kelas tidak lagi muncul di kelas sebelumnya, serta menjadikan pengaturan bawaan `showAlumniPublic` bersifat _opt-in_ (`false`) demi perlindungan privasi data lulusan.
- **Hardening Container, Nginx, Backup, & 0 CVE:** menjalankan container API sebagai non-root (`USER node`) dengan `UV_THREADPOOL_SIZE=16`, meningkatkan image web ke `nginx:1.28-alpine` lengkap dengan header `Content-Security-Policy` dan `Permissions-Policy`, menambahkan validasi arsip anti _path traversal_ dan symlink pada `simschool restore`, menambahkan HTTP request logging, detail error 4xx, peredam spam log 404/429, Docker log rotate, serta memperbarui override dependensi hingga **0 CVE** (`pnpm audit`).

## [0.1.1] - 2027-01-01

### Perbaikan Izin Volume Storage Docker (`EACCES`) Saat Upgrade dari Versi Beta

- **Auto-Fix Kepemilikan Volume `api_storage` (`gosu` Entrypoint):** menambahkan `docker/api-entrypoint.sh` di `docker/api.Dockerfile` yang otomatis menyelaraskan kepemilikan `/app/apps/api/storage` ke `node:node` saat container menyala sebelum menurunkan hak akses ke user non-root `node` via `gosu`. Memastikan sekolah eksisting yang upgrade dari `≤ v0.1.0-beta.25` (volume lama milik `root`) via `simschool update` maupun Dokploy tetap aman tanpa error `EACCES` saat upload media, CBT, atau seeding demo.

## [0.1.0] - 2027-01-01

### Rilis Minor Pertama (Lulus Fase Beta) — Logging Operasional, Global Loading UI, & Dokumentasi Bilingual

- **HTTP & Error Logging + Proteksi Anti-Spam + Docker Log Rotation:** menambahkan `HttpLoggerMiddleware` (membaca `CF-Connecting-IP` Cloudflare & pembatasan spam log `404`/`429` per IP), pencatatan error 4xx/5xx ringkas di `AllExceptionsFilter`, serta rotasi log otomatis Docker (`json-file`, `10m × 5`) pada `docker-compose.prod.yml` dan template Dokploy.
- **Global Loading UI & Pemulihan Chunk:** menambahkan splash loader ringan di `index.html`, global top progress bar untuk navigasi rute dan query lambat (`> 180ms`), transisi halus saat memuat chunk halaman, serta perbaikan fallback tombol **Muat Ulang Halaman** di `RouteErrorBoundary`.
- **Dokumentasi Bilingual & Kesiapan Ekosistem:** menjadikan `README.md` berbahasa Inggris sebagai default dengan language switcher ke `README.id.md` (Bahasa Indonesia), memperbarui ringkasan 20 modul & 16 tema terbaru, serta menyertakan badge rilis dinamis dan grafik Star History.

## [0.1.0-beta.25] - 2026-12-29

### Audit 12 Tema, 4 Tema Kekinian Baru, Sistem Tema Menyeluruh, & Seksi Beranda Baru

- **Perbaikan Audit 12 Tema & Hero Section:** memperbaiki validasi URL Media Lembaga (`/api/public/institution/media/...`) di frontend & backend, memperbaiki bug `z-index` slideshow multi-foto yang menutupi teks/overlay (`prestige`, `nature`, `gradient`, `playful`), menambahkan fallback `onError` pada gambar hero, memperbaiki kalkulasi `--site-hero-offset` di `PublicSiteShell` agar hero full-screen presisi di semua header, serta memperbaiki hero `playful`, `portal`, `bento`, `minimal`, `pkbm`, `custom-template`, dan Halaman Lembaga.
- **4 Tema Kekinian Baru + Pratinjau + Sistem Tema Menyeluruh 1 Paket:** menambahkan **Liquid Glass** (ala iOS 26), **Dark Tech** (full dark mode ala Vercel/Linear), **Swiss Editorial**, dan **Neo-Pop Creative** lengkap dengan Navbar/Footer khusus, pratinjau visual di Admin & Galeri Tema, serta sistem `data-site-theme` (`public-site-themes.css`) sehingga gaya tema konsisten sampai kartu, tombol, subhalaman, dan detail postingan.
- **Seksi Beranda Baru + Toggle Tampilkan di Beranda + Popup Editor:** menambahkan **Video Profil Sekolah (YouTube)**, **Alur SPMB 4 Langkah + Hitung Mundur Otomatis**, **Testimoni Alumni/Orang Tua** (otomatis menjadi _auto-slider_ jika > 3 item), dan **FAQ Singkat (Accordion)** melalui menu sidebar baru **Website → Mitra & Testimoni** (`/blog/engagement`) dengan popup Dialog & seed demo/installer resmi KEMDIKDASMEN.
- **Direktori Publik Alumni (`/alumni`):** halaman bawaan website sekolah yang menampilkan statistik sebaran lulusan (Bekerja, Kuliah, Wirausaha), filter & pencarian, serta data aman privasi (tanpa kontak pribadi) yang digabung otomatis dari modul **Tracer Study Alumni** dan data unggulan sekolah, dilengkapi toggle aktif/nonaktif & seed bawaan untuk installer pertama dan akun demo.
- **Beranda Guru & Tendik:** menampilkan 6 guru unggulan + tombol otomatis **Lihat +N Guru & Tendik Lainnya** ke halaman `/guru`.

## [0.1.0-beta.24] - 2026-12-28

### Safe Delete & Bulk Delete Data Core Master dan 6 Modul Master/Katalog

- **Core Master Safe Delete & Bulk Delete:** menambahkan penghapusan aman (_safe delete_) dan penghapusan massal (_bulk delete_, maks 200 data/batch) untuk **Siswa** (`DELETE /api/core/students/:id`, `POST /api/core/students/bulk-delete` dengan pengecekan 20 relasi transaksi/riwayat) dan **Guru/PTK** (`DELETE /api/core/teachers/:id`, `POST /api/core/teachers/bulk-delete`), serta _safe delete_ untuk **Kelas/Rombel**, **Tingkat Kelas**, dan **Wali Murid** lengkap dengan checkbox seleksi massal dan dialog konfirmasi di UI.
- **Safe Delete 6 Modul Master/Katalog Lainnya:** menambahkan _safe delete_ untuk **Perpustakaan** (Buku — single + bulk delete jika belum ada riwayat peminjaman), **Keuangan** (Jenis Biaya), **Akademik** (Ekstrakurikuler), **PKL** (Mitra DUDI, Periode PKL, & Penempatan PKL), **Persuratan** (Template Surat & Klasifikasi Surat), serta **SPMB/PPDB** (Pendaftar yang belum dikonversi menjadi siswa).
- **Verifikasi Penuh:** dilengkapi suite E2E API (`apps/api/test/safe-delete.e2e-spec.ts`) dan Playwright Browser E2E (`apps/web/e2e/safe-delete.spec.ts`).

## [0.1.0-beta.23] - 2026-12-28

### Absensi — Generator Hari Libur Nasional Indonesia, Pengelompokan Rentang, & Edit Inline

- **Generate Hari Libur Nasional Indonesia 1-Klik (`POST /api/attendance/holidays/generate-indonesia`):** preset lengkap SKB 3 Menteri untuk 2026 & 2027 (termasuk opsi **Sertakan Cuti Bersama**) serta perhitungan kalender dinamis tanpa dependency eksternal untuk tahun 2020–2100 (tanggal tetap, Paskah/Jumat Agung/Kenaikan Gregorian, kalender Hijriah `islamic-umalqura`, dan Tahun Baru Imlek). Tanggal yang sudah diinput manual otomatis dilewati (tidak menimpa data lama).
- **Tampilan Rentang 1 Baris & Edit/Hapus Rentang Atomik:** tanggal libur berurutan dengan keterangan sama kini otomatis tampil sebagai 1 baris rentang (mis. `14 hari`) di Pengaturan Absensi, dilengkapi edit _inline_ tanggal mulai/selesai/keterangan (`PUT /api/attendance/holidays/range` & `PATCH /api/attendance/holidays/:id`) serta hapus 1 rentang sekaligus (`POST /api/attendance/holidays/bulk-delete`).

## [0.1.0-beta.22] - 2026-12-27

### Backup & Restore 1-File Lengkap (Database + Media)

- **Backup 1-File Bundle (`simschool backup`):** kini menghasilkan 1 arsip `simschool-YYYYMMDD-HHMMSS.tar.gz` (`chmod 600`) yang membungkus `database.dump`, seluruh folder media `storage/` (logo sekolah, logo lembaga, foto hero, galeri, dokumen PPDB, media CBT — mengecualikan `geoip/` bawaan image), dan `meta.txt`, termasuk fallback aman saat container `api` sedang berhenti.
- **Restore 1-Perintah Identik & Proteksi Anti-Rusak (`simschool restore`):** otomatis mendeteksi arsip `.tar.gz` (memulihkan DB + seluruh `storage/` sekaligus) sekaligus tetap mendukung file `.dump` lama (_backward-compatible_), mengenali path relatif dari direktori asal user, serta memvalidasi ukuran & header `PGDMP` + `pg_restore -l` **sebelum** menyentuh container atau menjalankan `DROP DATABASE` agar file kosong/korup tidak pernah menghapus data aktif.

## [0.1.0-beta.21] - 2026-12-27

### Halaman Lembaga & Berbagi Media Institusi

- **Perbaikan Logo Mitra & Kerja Sama di Halaman Lembaga:** `normalizeImageUrl` kini menerima path `/api/public/institution/media/...` dan `/api/public/schools/logo/...` sehingga foto/logo mitra yang diunggah langsung tampil pada marquee Halaman Lembaga.
- **Berbagi Pustaka Media Lembaga ↔ Unit Sekolah:** menambahkan endpoint `GET/DELETE /api/platform/institution/media` serta `GET /api/blog/media/institution`, dialog **Pustaka Media Lembaga** di pengaturan mitra yayasan, dan tab **Media Lembaga** pada **Pustaka Media** website sekolah sehingga logo/foto yang diunggah di lembaga dapat langsung dipakai ulang oleh seluruh unit sekolah tanpa perlu upload ulang.
- **Tampilan Logo Hero & Favicon Halaman Lembaga:** memperbesar logo institusi di hero Halaman Lembaga (`96px` mobile / `128px` desktop) serta menerapkan logo lembaga sebagai favicon halaman secara otomatis.

## [0.1.0-beta.20] - 2026-12-27

### Perbaikan Domain Lembaga, Open Graph (OG), & Auto-Update Website

- **Login Admin & Portal Siswa dari Domain Lembaga/Yayasan:** `resolveCustomDomainSchoolId` kini mengenali domain kustom Portal Lembaga (`institution_portal.customDomain`, termasuk awalan `www.`) sebagai host lembaga yang sah, sehingga admin sekolah, admin platform, dan siswa dapat langsung login dari domain yayasan (tidak lagi ditolak ketika `PUBLIC_APP_DOMAIN` masih memakai domain awal instalasi).
- **Open Graph (OG) Dinamis untuk Semua Crawler & Tool OG Checker:** memperluas daftar User-Agent di `docker/nginx.conf` (termasuk `meta-externalagent`, `Line/`, `Viber`, `Pinterest`, `opengraph`, `metatags`, `socialshare`, `heymeta`, `iframely`, `embedly`, `curl/`, dll), normalisasi awalan `www.` di `BlogPublicOgController`, penambahan `og:image:alt`, serta penurunan cache OG dari 5 menit menjadi 60 detik agar logo sekolah/lembaga dan cover postingan tampil akurat saat di-share atau dicek.
- **Auto-Update Website & Anti-Cache `index.html`:** menambahkan header `Cache-Control: no-cache, no-store, must-revalidate` pada `index.html` di Nginx agar pembaruan pasca `simschool update` langsung aktif tanpa hard refresh, serta mengaktifkan `staleTime: 0` dan `refetchOnWindowFocus: true` pada query website publik agar perubahan dari dashboard langsung tampil saat kembali ke tab website.

## [0.1.0-beta.19] - 2026-12-27

### Keamanan Data & Stabilitas Multi-Sekolah

- **Proteksi Global Anti-Timpa Lintas Sekolah di Multi-Tab (`X-School-Id`):** seluruh request mutasi (`POST`, `PUT`, `PATCH`, `DELETE`) pada 20+ modul kini mengirim konteks sekolah aktif milik tab pengirim dan divalidasi di `SessionGuard` — jika tab lain berpindah sekolah, penyimpanan langsung ditolak (`409 SCHOOL_CONTEXT_MISMATCH`) disertai notifikasi _real-time_ antar-tab (`BroadcastChannel`) agar data antar-sekolah tidak pernah saling menimpa.
- **Optimistic Locking Pengaturan Website (`expectedUpdatedAt`):** `GET/PUT /api/blog/settings` kini memverifikasi `updatedAt` secara atomik di database, sehingga pengeditan bersamaan dari beberapa tab, browser, atau admin berbeda untuk sekolah yang sama tidak dapat saling menimpa (`409 WEBSITE_CONFIG_CONFLICT`).
- **Parser Konfigurasi Tangguh Per-Field (`parseObjectConfigSafely`):** seluruh parser config modul (`website`, `finance`, `savings`, `attendance`, dan `module-config`) kini melakukan pemulihan per-field — jika 1 field korup/tidak valid, hanya field tersebut yang jatuh ke default sementara semua data valid lainnya tetap utuh (tidak lagi mereset seluruh config ke default kosong), dilengkapi isolasi cache query per `schoolId` serta unit test & E2E test otomatis.
- **Stabilitas Boot Frontend & Pemulihan Chunk Otomatis:** menambahkan `AppHydrateFallback` pada root router (menghilangkan warning `No HydrateFallback` dan layar blank saat memuat chunk awal), membatasi timeout `siteForHost` menjadi 4,5 detik, serta auto-reload 1x saat terjadi _stale chunk_ pasca-update (`simschool update`).

## [0.1.0-beta.18] - 2026-12-27

### Penyempurnaan Website

- **Hero Full 1 Layar + Tombol _Jelajahi_ di 12 Tema Website:** seluruh 12 tema website sekolah (`classic`, `gradient`, `madrasah`, `nature`, `prestige`, `vocational`, `bento`, `minimal`, `modern-split`, `pkbm`, `playful`, dan `portal`) kini menyesuaikan tinggi hero bersama strip Statistik / Akses Cepat agar pas 1 layar penuh (`100svh` dikurangi tinggi header, banner pengumuman, & ticker secara dinamis), dilengkapi tombol **Jelajahi** yang selaras dengan gaya tiap tema untuk langsung scroll ke konten di bawahnya.
- **Sinkronisasi Penuh Skema Warna di Seluruh 12 Tema & Shell Website:** seluruh header, footer, ticker pengumuman, hero, dan section pada 12 tema (termasuk `nature`, `prestige`, `playful`, `pkbm`, `vocational`, dan `bento`) kini mengikuti warna utama (`primaryColor`) & warna aksen (`accentColor`) dari **Pengaturan Umum**, disertai fallback warna otomatis di `PublicSiteShell` agar semua sub-halaman publik tetap konsisten.

## [0.1.0-beta.17] - 2026-12-26

### Fitur Baru — Modul ke-20: Generator Jadwal Cerdas (`timetable`)

- **Generator Jadwal Pelajaran Otomatis & Anti-Bentrok:** menyusun jadwal seluruh kelas dalam 1 klik dengan algoritma heuristik multi-percobaan yang mencegah bentrok guru, kelas, dan ruang khusus secara otomatis, dilengkapi diagnostik kapasitas slot dan deteksi konflik _real-time_.
- **Jadwal Semi Blok (Minggu Ganjil / Genap) & Reguler dalam 1 Proses:** mendukung kelas dengan jadwal berbeda pada **Minggu Ganjil** & **Minggu Genap** bersamaan dengan kelas reguler (**Setiap Minggu**) tanpa bentrok antar-guru.
- **Pengaturan JP & Jam Belajar per Hari:** mendukung variasi jumlah jam pelajaran (JP), jam mulai, dan durasi per hari (misalnya hari Jumat dengan durasi lebih singkat atau kegiatan keagamaan pagi), istirahat, slot blokir upacara/ekstrakurikuler, Moving Class (_Sesi Paralel_), Gabung Kelas, serta multi-kampus/lokasi.
- **Integrasi Penuh dengan Data Akademik, Guru, Portal Siswa, & Kop Surat:**
  - Tarik pembagian mengajar 1-klik langsung dari modul **Akademik & Rapor**, lengkap dengan kunci slot (_pin_) dan edit manual _drag-and-drop_.
  - Halaman **Jadwal Mengajar Saya (`/timetable/my`)** untuk guru dan menu **Jadwal Pelajaran (`/portal/timetable`)** di Portal Siswa yang langsung menampilkan jadwal berstatus _Dipublikasikan_.
  - Cetak jadwal per kelas, per guru, dan cetak massal semua kelas (A4 siap PDF) serta ekspor CSV dengan **Kop Surat & Penandatangan** otomatis dari **Pengaturan Umum**.
  - Isolasi data penuh per sekolah (`schoolId`) dan panduan pengguna + alur kerja langsung di menu **Panduan** dashboard.
  - **Seed Data Demo Jadwal Siap Pakai (`seed-timetable-demo.ts`):** menyediakan jadwal berstatus _Dipublikasikan_ bebas bentrok, pengaturan hari Jumat lebih singkat, ruang khusus (Lab Komputer & Ruang Praktik), serta contoh kelas **semi blok Minggu Ganjil/Genap** yang otomatis terisi pada server demo.

## [0.1.0-beta.16] - 2026-12-26

### Fitur Baru — Web Setup Wizard & Dokploy 1-Click Template

- **Web Setup Wizard (`/setup`) untuk Self-Hosted:** instalasi awal SIMSchool kini dapat dilakukan langsung lewat browser (3 langkah: Identitas & Jenjang Sekolah termasuk Pondok Pesantren/PKBM, Akun Admin Pertama, dan Ringkasan) tanpa perlu membuka terminal SSH. Endpoint `POST /api/public/setup` dilindungi rate-limit dan otomatis terkunci permanen (`403 Forbidden`) begitu sekolah/pengguna pertama selesai dibuat.
- **Auto-Redirect Otomatis saat Database Kosong:** pada mode `SELF_HOSTED=true`, kunjungan pertama ke halaman utama (`/`) saat database masih kosong otomatis diarahkan ke `/setup`. Tidak memengaruhi instalasi lama yang sudah memiliki sekolah maupun alur `install.sh` / `simschool update` / `simschool uninstall`.
- **Izin Telemetri Peta Pengguna Transparan di Setup Wizard:** langkah konfirmasi pemasangan kini menampilkan pilihan persetujuan untuk menampilkan sekolah di Peta Pengguna (`simschool.web.id/peta`, hanya data publik non-sensitif tanpa PII) yang disimpan di database (`PlatformSetting`) dan menjadi prioritas utama atas variabel lingkungan.
- **Template Dokploy Siap Pakai (`deploy/dokploy-template/`):** menyertakan `docker-compose.yml` & `template.toml` berbasis image resmi GHCR (`simschool-api`, `simschool-web`, `postgres:17-alpine`) sehingga SIMSchool dapat dipasang dan dikelola penuh di Dokploy (Domain, SSL otomatis, Logs, Monitoring, Backup, Env, & Redeploy 1-klik) tanpa perlu menghubungkan akun GitHub.

## [0.1.0-beta.15] - 2026-12-26

### Optimasi Skala & Performa (3.000–10.000+ Siswa · Multi-Sekolah)

- **Migrasi Index Performa Aditif (`20261226000000_scale_performance_indexes`):** menambahkan **14 index B-Tree, Partial, & GIN** (CBT attempts/exams, enrollments, students, attendance, dashboard keuangan unpaid/valid/issue_date, dan audit logs) serta **5 index `pg_trgm` GIN** (`students.name/nis/nisn`, `teachers.name`, `invoices.number`) untuk pencarian `ILIKE` instan (100% aman untuk `simschool update`).
- **Penyimpanan File Disk WebP + Cache `immutable` (Tanpa Base64 di DB):**
  - Logo Sekolah (`POST /system/school/logo` → `GET /public/schools/logo/:filename`) dan media Halaman Lembaga (`POST /platform/institution/media` → `GET /public/institution/media/:filename`) kini disimpan sebagai file biner di disk dengan cache 1 tahun, mengurangi payload `/me`, `/portal/me`, dan `/public/institution` hingga >99% (tetap kompatibel dengan data base64 lama).
  - Menambahkan endpoint ringan `GET /public/institution/summary` (~150 byte) untuk pengecekan tautan website tanpa mengunduh payload penuh.
- **Optimasi Query Realtime, Bulk Write, & Connection Pool:**
  - Menaikkan pool koneksi PostgreSQL (`max: 30`, `idleTimeoutMillis: 30s`, `connectionTimeoutMillis: 10s`).
  - Mengubah pembuatan tagihan massal Keuangan dari loop N+1 menjadi bulk `createMany` per 500 baris.
  - Mengubah Dashboard Absensi ke agregasi `SQL GROUP BY` langsung di PostgreSQL, proktor CBT `results()` ke SQL lean tanpa transfer JSONB `layout`/`answers`, serta perpanjang waktu CBT massal ke 1 query `UPDATE`.
  - Menambahkan cache memori untuk DNS `resolveAppDomainIps` (10 menit) & daftar entitas log aktivitas (5 menit), menghapus query `school` duplikat di dashboard portal, `staleTime: 30s`, request timeout 25 detik agar tidak pernah stuck memuat, dan perpindahan sekolah mulus tanpa mengosongkan `ME_KEY`.

### Fitur Baru & Penyempurnaan Website

- **Dukungan Resmi Jenjang Pondok Pesantren (`pesantren`):** terminologi otomatis (_Pondok Pesantren_, _Pengasuh Pondok_, _Santri_, _Ustadz/Ustadzah_, _Marhalah Ula/Wustha/Ulya_, _NSPP_, program _Tahfidzul Qur'an / Kitab Kuning / Bahasa_), data starter otomatis, serta pilihan #12 di `install.sh`.
- **Perapian Tampilan 12 Tema Website & Halaman Lembaga:** logo sekolah/lembaga tampil polos tanpa kotak/border, foto sambutan kepala sekolah/madrasah rata atas (`items-start`) & responsif proporsional dengan tombol **Baca selengkapnya** untuk sambutan panjang, serta perbaikan z-index card hero tema Ceria Warna-Warni agar tidak menutupi sticky navbar.

### Keamanan

- **Pembatasan Endpoint Internal `tls-ask` di Nginx:** menutup akses publik langsung ke `/api/domains/tls-ask` (`403`) di `docker/nginx.conf` agar hanya dapat dipanggil oleh Caddy di jaringan internal Docker (mencegah _DB flood_ dan enumerasi domain tanpa mengganggu penerbitan SSL otomatis).
- **Sanitasi HTML Berbasis Allowlist (`DOMPurify`):** mengganti sanitasi HTML manual pada tema kustom & artikel berita (`custom-template-utils.ts` dan `rich-content.tsx`) dengan `DOMPurify` untuk perlindungan XSS yang lebih ketat terhadap tema komunitas maupun konten HTML.

## [0.1.0-beta.14] - 2026-12-25

### Fitur Baru

- **Perombakan Total Modul Ujian Online (CBT) Standar ANBK/AKM:**
  - **Ruang Ujian Mandiri & Siap Exambrowser (`/ujian`):** rute khusus desktop-first layar penuh dengan login bergaya modern yang otomatis mengikuti **warna tema & logo sekolah**, tombol **auto-fullscreen** saat memulai ujian, tampilan jadwal **Mulai & Selesai** sesuai zona waktu sekolah (`WIB`/`WITA`/`WIT`), serta URL cepat `/ujian` di Dashboard CBT untuk konfigurasi Exambrowser (sementara tugas harian tetap praktis lewat Portal Siswa).
  - **Bank Soal Bergaya Google Drive (Folder Privat & Bersama):** penataan folder soal hierarkis per mata pelajaran/kelas/paket ujian (`Ruang Kerja Guru` privat maupun folder `Bersama`), impor Excel soal langsung ke folder tujuan, pemilih folder dengan jalur lengkap saat membuat ujian, serta **hapus satuan & hapus massal soal** lengkap dengan pembersihan file media yatim otomatis.
  - **Dashboard CBT, Monitoring Proktor, & Administrasi Cetak:** dasbor ringkasan CBT terpadu, panel proktor real-time (**Token Ujian & Regenerasi Token**, **Kunci 1 Perangkat**, **Buka Kunci/Unlock**, **Perpanjang Waktu**, **Paksa Kumpul**, dan **Log Pelanggaran**), koreksi uraian terpisah, serta cetak **Kartu Peserta Ujian**, **Daftar Hadir**, dan **Berita Acara** per sesi maupun per kelas.
  - **Simulasi Ujian Interaktif di Dashboard:** pratinjau soal langsung di dalam bingkai monitor sekolah (beserta opsi pratinjau mobile) bagi admin/guru untuk mencoba menjawab, menguji timer, dan memutar audio listening sebelum ujian dipublikasikan.
  - **Pemilih Mata Pelajaran & Hapus Ujian Aman:** combobox pencarian mata pelajaran di Bank Soal/Jadwal Ujian dan hapus jadwal ujian aman (hanya jika belum ada peserta yang mengerjakan).
- **Seed Data Demo CBT Bahasa Inggris (25 Soal Lengkap):** menambahkan 25 soal demo Bahasa Inggris (6 tipe soal AKM/ANBK, soal bergambar, opsi bergambar, dan audio listening WAV) beserta 5 skenario status peserta (aktif, selesai, kena peringatan, terkunci) yang otomatis mengikuti tanggal hari ini saat reset demo, plus tombol **Isi Otomatis** akun & token demo (`ENG26K`).

### Perbaikan & Keamanan

- **Ketahanan Jaringan & Anti-DoS Lab Komputer:** memperbaiki _rate limiter_ agar membedakan sesi per siswa (`sttok:<hash>`) sehingga satu lab komputer dengan IP NAT yang sama tidak terkena blokir `429`, menambahkan antrean simpan draf _offline_ (_auto-sync_ saat terhubung kembali), penggabungan jawaban JSONB atomik + masa tenggang (_grace period_) 15 detik, dan _streaming_ media HTTP `Range` + penghitung putar audio atomik.
- **Keamanan & Kontrol Nilai:** menyembunyikan `answerKey` sesuai RBAC, dukungan pengaturan sembunyikan/tampilkan nilai akhir di sisi siswa, serta perbaikan perhitungan `correctCount` pada koreksi CBT.
- **Migrasi Database Aman (`simschool update`):** 2 migrasi aditif & idempoten (`20261225090000_cbt_proctoring_and_resilience` dan `20261225100000_cbt_question_folders`) yang sepenuhnya kompatibel untuk pembaruan produksi tanpa kehilangan data.

## [0.1.0-beta.13] - 2026-12-25

### Fitur Baru

- **Penyempurnaan Data Master Sekolah (Standar Dapodik & EMIS, Fleksibel):**
  - **Siswa & Profil Dapodik:** kolom **Tempat Lahir** (`birthPlace`) kini tersedia langsung di form siswa & kolom Excel terpisah sebelum Tanggal Lahir, unggah **Pasfoto Siswa 3×4 (WebP)** di detail siswa, serta tambahan field opsional kewarganegaraan, no. PKH/KKS, dan tahun lahir/HP orang tua.
  - **Guru & Tendik (PTK):** tambahan field opsional **NIK**, **Jenis PTK**, dan **PegID EMIS** (kontekstual untuk Madrasah/RA/Pesantren), bingkai pasfoto potret 3×4, serta tombol **Ekspor Excel PTK** (`GET /core/teachers/export`) mengikuti filter aktif.
  - **Sekolah, Tahun Ajaran, Kelas, & Wali Murid:** dukungan **Status Sekolah** (Negeri/Swasta) & **NSM** kontekstual, penandaan **Semester Aktif** (`Term.isActive` dengan partial unique index per sekolah) + hapus semester aman, field **Fase** (Tingkat) & **Kurikulum** (Kelas) + filter Tingkat/Jurusan, serta field Dapodik opsional Wali Murid dan buat wali langsung dari detail siswa.
- **Standarisasi 9 Template Impor Excel (`WAJIB *` vs `Opsional`):** semua template Excel (Siswa, Guru, Pengguna, Nilai Akademik, Soal CBT, Saldo Awal Tagihan, Inventaris, Buku Perpustakaan, Saldo Awal Tabungan) kini menandai kolom wajib dengan `*` & warna header berbeda, tooltip catatan sel, serta sheet **`Petunjuk`** otomatis.

### Perbaikan & Keamanan (Audit Mendalam Modul Core)

- **Upload Foto & Keamanan Akun Guru:** memperbaiki whitelist `multipart/form-data` untuk endpoint `/photo`, menambahkan proteksi _privilege escalation_, _cross-tenant email linking_, dan _admin role lockout_ pada `provisionAccount` guru, serta menambahkan `AuditLog`, _rate limit_, dan _cleanup_ file yatim.
- **Integritas Data Akademik & Dashboard:** mencegah aktivasi semester di tahun ajaran non-aktif, mencegah hapus tahun ajaran/jurusan/enrollment yang masih berelasi, memperbaiki perhitungan dashboard & status enrollment lulus/pindah kelas agar bebas _double-counting_, serta validasi tanggal kalender ketat.
- **Keandalan UI & Cache Frontend Core:** mencegah _wipe_ profil Dapodik saat gagal muat, memperbaiki invalidasi cache `birthPlace`/portal/import/wali kelas, menambahkan dialog konfirmasi untuk aksi destruktif, mendukung multi-kelas per peran guru, dan memperbaiki tampilan tab keuangan untuk izin baca pembayaran saja.

## [0.1.0-beta.12] - 2026-12-25

### Fitur Baru

- **Mitra & Kerja Sama (Running Logo Marquee):** dukungan daftar mitra (hingga 24 instansi/perusahaan) dengan animasi _running logo_ mulus (pause saat hover, kartu vertikal logo di atas & nama di bawah, tautan opsional) di semua 12 tema Website Sekolah serta **Portal Lembaga / Yayasan**, lengkap dengan modal **Dialog popup** tambah/edit di Admin dan 8 lambang resmi instansi Indonesia (WebP offline-safe) pada starter installer & seed demo.
- **Hero Image Slideshow di 12 Tema:** dukungan hingga 5 foto hero dengan transisi _crossfade blend_ 1,4 detik yang halus, auto-play, pause saat hover, swipe sentuh mobile, dan modal **Dialog popup** pengelolaan slide di **Admin → Profil Beranda → Hero & Banner** (100% _backward-compatible_ untuk sekolah dengan 1 foto hero).
- **Tema Baru Bento Modular (`bento`):** tema bawaan ke-12 bergaya grid Bento asimetris modern (Apple/Linear-inspired) dengan navbar pill kaca, footer gelap 5 kolom murni, dan pratinjau wireframe katalog tema.
- **Animasi Tema & Galeri Interaktif:** tambahan _counting_ angka statistik (`AnimatedCounter`), animasi Hero + _Ken Burns_ halus, _scroll-reveal_ sesuai karakter tema (ramah `prefers-reduced-motion`), **kolase Galeri Foto ala Telegram** di beranda, serta popup **GalleryLightbox** geser (_swipe_, tombol panah, keyboard, dan strip thumbnail).

### Perbaikan & Peningkatan

- **Perapian Modul SPMB:** sidebar SPMB dipecah menjadi **Dashboard**, **Gelombang & Jalur** (halaman baru `/ppdb/periods`, gelombang aktif di atas dan riwayat dilipat), serta **Pendaftar SPMB**, dilengkapi banner status buka/tutup SPMB.
- **SPMB di Beranda Mengikuti Status Gelombang:** tombol dan banner SPMB di landing page hanya tampil saat ada gelombang berstatus **Dibuka** dan tampil publik; menu navigasi tidak berubah.
- **Scroll Otomatis ke Atas di Website Publik:** berpindah halaman lewat menu atau footer (demo, self-host, maupun domain kustom) kini selalu membuka halaman dari bagian atas, bukan terbawa ke posisi scroll halaman sebelumnya.
- **Evaluasi & Penyempurnaan 12 Tema Website:** alternasi warna permukaan dinamis per seksi (tidak lagi menyatu saat seksi kosong/SPMB tutup), penegasan kartu (`border`, `shadow-xs`, hover), penghapusan total _icon slop_ (`PILLAR_ICONS`/`NATURE_ICONS`/ikon dekoratif), urutan konsisten **Visi & Misi tepat di bawah Sambutan**, hero lebih lega & ringkas (maks. 2 tombol CTA & overlay lebih cerah), serta layout **Mobile-First Card UX** (termasuk perbaikan overlap kontrol hero & kartu Direktori PTK di layar HP).
- **Foto Guru & Tendik Pas-Foto 3×4:** mengubah avatar lingkaran menjadi bingkai potret 3×4 (`object-top`) di beranda dan halaman Direktori PTK (`/guru`) agar foto formal guru/tendik lebih rapi dan proporsional.
- **Navigasi & Footer 3 Kolom Murni:** pemisahan tautan footer di semua 12 tema menjadi **Profil**, **Direktori**, dan **Layanan** (plus WhatsApp, `LogoMark`, dan kontras WCAG AA), dropdown klik + anti-overflow `"Lainnya"` pada navbar, serta tombol Search di tablet.
- **Starter & Seed Demo 4 Program Keahlian:** menyeragamkan starter installer dan seed demo SMK ke 4 program keahlian inti (`TKJ`, `AKL`, `RPL`, `DKV`).

## [0.1.0-beta.11] - 2026-12-24

### Fitur Baru

- **Perombakan Total Modul Website Sekolah:**
  - **5 Halaman Publik Baru:** menambahkan halaman `/agenda` (tampilan **Kalender Interaktif** bulanan + toggle daftar), `/guru` (Direktori PTK dengan foto & filter), `/ekskul` (Ekstrakurikuler terintegrasi dari modul Akademik), `/prestasi` (Prestasi Siswa & Sekolah), dan `/unduhan` (Pusat Dokumen/Unduhan), ditambah halaman statis kustom, galeri foto, serta menu navigasi hierarki.
  - **Admin Website 4 Kelompok & Pop-up Dialog:** penataan ulang sidebar admin Website menjadi 4 kelompok utama (_Konten & Publikasi_, _Direktori & Data Publik_, _Tampilan & Navigasi_, _Pengaturan & SEO_), alur tambah/edit berbasis pop-up dialog dengan simpan otomatis (_auto-save_), **Perpustakaan Media** (_Media Library_), pratinjau draf artikel & pratinjau Desktop/HP, serta **Backup & Restore konfigurasi Website (JSON)**.
  - **Banner Pengumuman, Poster Popup Terjadwal, & Jadwal Terbit Berita:** dukungan bilah pengumuman aktif di bagian atas situs, popup poster beranda berjadwal (`startsAt`–`endsAt`) dengan batas tampil 1x per sesi, penjadwalan terbit artikel otomatis, dan **ShareBar WhatsApp/Salin Tautan** di seluruh halaman publik.
  - **Pencarian Global Publik (`Ctrl+K`):** pencarian cepat lintas berita, halaman statis, agenda, guru/PTK, ekstrakurikuler, prestasi, dan unduhan yang terpasang di semua 11 tema bawaan.
- **Foto Master Guru (WebP) tersinkronisasi HRIS & Website:** unggah foto langsung pada Data Master Guru (otomatis dikonversi WebP via migrasi `20261224140000_add_teacher_photo_url`), tampil di modul HRIS dan otomatis muncul pada Direktori PTK di Website Sekolah.
- **Data Contoh Awal (_Starter Data_) sesuai Jenjang:** installer dan pembuatan sekolah baru kini otomatis mengisi data contoh realistis (menu hierarki, halaman bawaan, sambutan, agenda, prestasi, unduhan, koordinat peta, media sosial, serta data modul default) sesuai jenjang (SD/SMP/SMA/SMK/Pesantren/PKBM) tanpa mengganggu data produksi saat `simschool update`.

### Peningkatan UI/UX, Performa, & SEO

- **Penyempurnaan 11 Tema Bawaan:** navbar _sticky_, penempatan Sambutan Kepala Sekolah tepat di bawah Hero, pemisah antar-seksi (_alternating section bands_), proporsi kartu yang rapi, penghapusan ikon dekoratif berlebihan, tipografi halus (_smooth typography_), dan kontras warna otomatis standar **WCAG AA**.
- **Performa & Loading Skeleton:** _lazy-loading_ seluruh 11 tema (mengurangi ukuran bundle awal beranda publik secara signifikan) serta _layout-matched skeleton loader_ saat memuat halaman publik.
- **Audit & Optimasi SEO Teknis Penuh:** SSR meta tag & JSON-LD terstruktur untuk crawler di seluruh halaman publik (termasuk perbaikan Open Graph untuk _custom domain_), `sitemap.xml` & `robots.txt` dinamis, serta metadata SEO lengkap di tiap halaman.

### Perbaikan & Pengujian

- **NPSN Free-Text Alfanumerik (Dukungan PKBM):** menghapus pembatasan 8 digit angka murni pada input NPSN di installer, API, dan UI agar NPSN berawalan huruf (mis. `P2960123` untuk PKBM) dapat disimpan dengan lancar.
- **Pengujian E2E Playwright Modul Website:** menambahkan rangkaian tes E2E Playwright (`apps/web/e2e/website.spec.ts`) untuk beranda, pencarian global, kalender agenda interaktif, semua halaman publik, rute admin, dan dialog CRUD, serta peningkatan batas memori heap untuk suite E2E API.

## [0.1.0-beta.10] - 2026-12-22

### Fitur Baru

- **Dukungan resmi jenjang PKBM (Paket A/B/C):** menambahkan jenjang `pkbm` dengan terminologi otomatis khas Pendidikan Kesetaraan (**PKBM**, **Kepala PKBM**, **Warga Belajar**, **Tutor**, **Kelompok Belajar**, **Program Kesetaraan**) di dashboard, website publik, dan installer.
- **Tema bawaan PKBM & Kesetaraan:** tema bawaan baru `pkbm` bernuansa biru teal dan amber yang menonjolkan program Paket A/B/C serta pendaftaran warga belajar baru, ditambah berkas contoh tema `pkbm-kesetaraan-nusantara.simschool-theme.json`.
- **Editor berita visual (Tiptap WYSIWYG):** ganti editor Markdown dengan editor visual modern yang mendukung **unggah langsung**, **drag & drop**, **copy-paste (`Ctrl+V`)** gambar/screenshot (otomatis WebP), serta **resize gambar interaktif** (`25% / 50% / 75% / 100%` atau tarik sisi) dan perataan kiri/tengah/kanan.
- **Unggah foto Hero, Kepala Sekolah, & Sampul Berita langsung:** operator tidak lagi wajib menempel link eksternal; foto otomatis dikompresi ke WebP dan disimpan persisten di volume Docker `api_storage`.
- **Tombol Lihat artikel di daftar berita:** berita berstatus **Terbit** kini memiliki tombol cepat **Lihat** untuk langsung membuka halaman publiknya.

### Perbaikan & Keamanan

- **Proteksi akun Pengelola Utama:** admin unit sekolah tidak lagi dapat mengubah nama, peran, status keanggotaan, maupun mereset kata sandi milik akun Pengelola Utama dari menu pengguna sekolah.
- **Persistensi media saat redeploy:** menambahkan named volume `api_storage:/app/apps/api/storage` pada `docker-compose.prod.yml` agar unggahan gambar dan berkas tetap aman saat pembaruan atau deploy ulang.
- **CI release gate:** workflow Docker Images & GitHub Release kini mewajibkan seluruh verifikasi CI (lint, typecheck, migrasi, 304 unit+E2E test, dan build) lulus terlebih dahulu sebelum merilis image baru.

## [0.1.0-beta.9] - 2026-12-22

### Fitur Baru

- **Tema resmi Pondok Pesantren:** menambahkan berkas tema siap unggah **Pesantren Zamrud Nusantara** (`docs/examples/pesantren-zamrud-nusantara.simschool-theme.json`) dengan nuansa hijau zamrud dan emas klasik.

### Perbaikan & Keamanan

- **Pembatasan akses Panel Pengelola (self-hosted):** akses Panel Pengelola kini dibatasi khusus untuk **Pengelola Utama** (akun pertama dari installer / `PLATFORM_ADMIN_EMAILS`). Admin unit sekolah yang dibuat oleh Pengelola Utama langsung masuk ke dashboard sekolahnya sendiri dan tidak lagi memiliki akses berantai untuk membuat sekolah baru atau mengubah Halaman Lembaga.
- **Perbaikan tombol Lihat Website:** tombol **Lihat Website** di Dashboard Website dan Pengaturan Website kini otomatis mengarah ke `/site/<slug>` untuk server multi-sekolah atau saat Halaman Lembaga aktif di `/`, serta tetap membuka `/` untuk instalasi sekolah tunggal dan `https://<domain>/` jika sekolah memiliki custom domain tersendiri.
- **Pembaruan VPS lebih andal:** menambahkan `--force` pada sinkronisasi tag Git di `simschool update` dan `install.sh` agar proses pembaruan tidak berhenti diam-diam saat ada pembaruan tag.

## [0.1.0-beta.8] - 2026-12-22

### Fitur Baru

- **Notifikasi pembaruan aplikasi:** admin sekolah dan pengelola kini melihat tombol **Pembaruan Tersedia** di bagian bawah menu samping ketika ada versi baru, lengkap dengan dialog informasi versi, tautan catatan rilis, perintah pembaruan siap salin, dan opsi mematikan pengecekan otomatis.
- **Catatan pembaruan langsung di aplikasi:** riwayat fitur baru dan perbaikan kini bisa dibaca langsung dari menu **Tentang aplikasi** (baik di dashboard sekolah maupun di **Panel Pengelola**) dengan tampilan ringkas yang bisa dibuka-tutup serta paginasi.
- **Tampilan baru Portal Siswa ala aplikasi mobile:** halaman Portal Siswa kini dirancang khusus ramah layar HP dengan kartu ringkasan cepat (SPP, Kehadiran, Tabungan), grid layanan 4 kolom, notifikasi angka merah pada setiap menu yang memerlukan tindakan (tagihan, ujian, e-voting, perpustakaan, poin), skema warna yang otomatis mengikuti warna utama sekolah, serta format waktu sesuai zona waktu sekolah (WIB/WITA/WIT).
- **Halaman Lembaga untuk multi-sekolah (`/lembaga`):** yayasan, pesantren, atau sekolah terpadu kini dapat membuat halaman publik lembaga berisi profil, foto/video hero (otomatis WebP), daftar seluruh unit sekolah dengan filter jenjang, peta lokasi interaktif, serta pilihan domain kustom sendiri atau menjadikannya beranda utama.
- **Pengaturan domain kustom terpusat & HTTPS otomatis:** seluruh pengaturan domain sekolah maupun lembaga kini dipusatkan di Panel Pengelola dengan penerbitan sertifikat HTTPS (SSL) otomatis pada server self-host.

### Perbaikan & Penyempurnaan

- **Ringkasan Panel Pengelola lebih informatif:** halaman Ringkasan kini menampilkan 4 kartu utama lintas unit (**Unit Sekolah** beserta sebaran jenjang, **Siswa Aktif** beserta jumlah rombel, **Guru & Tendik** beserta rasio siswa per guru, dan **Pemasukan Bulan Ini** beserta total tagihan belum lunas), tabel **Ringkasan per Unit Sekolah** dengan tombol cepat **Buka**, peta sebaran lokasi, serta tombol **Tambah Sekolah**.
- **Istilah lebih konsisten:** seluruh sisa istilah berbayar/langganan pada Panel Pengelola sudah dibersihkan, dan label peran disesuaikan menjadi **Pengelola**.
- **Zoom peta lebih nyaman:** peta OpenStreetMap kini langsung mendukung zoom menggunakan roda mouse, touchpad, dan cubit (pinch) di layar sentuh tanpa harus menahan tombol `Ctrl`.
- **Identitas peta pengguna lebih stabil:** mencegah duplikasi data sekolah pada peta pengguna resmi ketika server diperbarui atau dimulai ulang.
- **Tampilan PKL lebih nyaman di HP:** dialog pada modul PKL dirapikan agar mudah dibaca di layar kecil, dengan format tanggal Bahasa Indonesia.
- **Pesan gangguan lebih jelas:** jika server database sedang tidak terhubung, aplikasi langsung menampilkan pemberitahuan yang lebih mudah dipahami.

## [0.1.0-beta.7] - 2026-12-21

### Fitur Baru

- **Panel Pengelola langsung aktif:** sekolah atau yayasan yang memasang di server sendiri kini langsung dapat mengelola banyak unit sekolah dari satu tempat.
- **Akses terpisah per sekolah:** admin sekolah hanya melihat dan mengelola unit sekolahnya sendiri, serta dapat menambahkan unit sekolah baru yang langsung masuk ke daftarnya.

### Perbaikan

- Halaman masuk dan arah tujuan setelah login kini disesuaikan agar lebih rapi bagi admin sekolah maupun pengelola banyak sekolah.

## [0.1.0-beta.6] - 2026-12-20

### Perbaikan

- Memperbaiki kendala pembaruan pada server yang sudah terpasang agar proses pembaruan berjalan lancar tanpa hambatan.

## [0.1.0-beta.5] - 2026-12-20

### Perbaikan

- Memperbaiki kelancaran proses pemasangan dan pembaruan otomatis di server.

## [0.1.0-beta.4] - 2026-12-20

### Perbaikan

- **Halaman publik langsung terbuka:** menu Berita, SPMB, dan Buku Tamu di website sekolah kini langsung bisa diakses pengunjung tanpa diminta login terlebih dahulu.
- **Pemisahan halaman kelola:** halaman dashboard admin untuk Website Sekolah, SPMB, dan Buku Tamu kini memiliki alamat khusus agar tidak bertabrakan dengan halaman pengunjung.
- Pemasangan versi tertentu kini selalu mengikuti versi aplikasi yang dipilih secara utuh.

## [0.1.0-beta.3] - 2026-12-20

### Perbaikan

- **Seluruh 19 modul siap dipakai:** setelah pemasangan baru, tidak ada lagi modul yang terkunci. Awalnya hanya _Data Sekolah_, _Website Sekolah_, dan _SPMB_ yang menyala agar menu tetap ringkas; modul lainnya dapat diaktifkan kapan saja di **Pengaturan → Modul**.
- **Beranda menampilkan website sekolah:** alamat utama aplikasi langsung membuka halaman profil sekolah bagi pengunjung.
- **Pilihan peta pengguna yang transparan:** saat pemasangan baru, pengguna diberi pilihan jelas apakah ingin menampilkan lokasi sekolah di peta pengguna resmi atau tidak (hanya info publik sekolah, tanpa data pribadi siswa maupun guru).

## [0.1.0-beta.2] - 2026-12-19

### Fitur Baru

- **Pindah sekolah dari menu samping:** pengelola atau guru yang terdaftar di lebih dari satu sekolah dapat berpindah antar-sekolah dengan mudah.
- **Peta pengguna resmi (opsional):** sekolah dapat memilih ikut tampil di peta pengguna resmi SIMSchool tanpa membagikan data pribadi.

### Perubahan & Perbaikan

- Menyelaraskan tampilan Panel Pengelola untuk kebutuhan gratis dan pengelolaan banyak sekolah/yayasan tanpa batas masa aktif modul.
- Seluruh 19 modul kini tampil lengkap pada pilihan **Tambah Sekolah** dan **Detail Sekolah**.
- Memperbaiki pemberian akses admin saat berpindah ke unit sekolah lain.

## [0.1.0-beta.1] - 2026-12-15

### 19 Modul Siap Pakai

- **Akademik & Kesiswaan:** Data Siswa (format Dapodik), Absensi, Nilai & Rapor, Ujian Online (CBT), SPMB/PPDB, **PKL / Prakerin**, dan Alumni.
- **Keuangan & Layanan:** Tagihan/SPP, Tabungan Siswa, Kepegawaian, Surat Menyurat, Pelanggaran Siswa, Sekolah Aman, Jurnal 7 KAIH, Perpustakaan, Inventaris, Buku Tamu, dan E-Voting.
- **Aktifkan Sesuai Kebutuhan:** Saat pertama dipasang, hanya modul inti (_Data Sekolah_, _Website Sekolah_, _SPMB_) yang aktif agar tampilan tetap ringkas. Modul lainnya dapat dinyalakan kapan saja di **Pengaturan → Modul**.

### Website, Portal & Dokumen Cetak

- **Website Sekolah & 10 Tema Bawaan:** Langsung aktif di halaman depan, lengkap dengan galeri tema komunitas yang bisa diganti kapan saja.
- **Portal Siswa & Orang Tua:** Siswa dan orang tua dapat memantau tagihan, kehadiran, ujian, rapor, hingga jurnal PKL langsung dari HP (menu otomatis mengikuti modul yang aktif).
- **Hak Akses per Peran:** Pengaturan peran untuk Admin, Kepala Sekolah, Bendahara, Guru, Wali Kelas (dibatasi per kelas), dan Tata Usaha.
- **Cetak Dokumen Rapi:** Surat resmi memakai format & font standar surat dinas, terpisah dari format laporan keuangan.

### Pasang Sendiri di VPS

- **Cukup 1 Perintah:** Installer otomatis menyiapkan server, database, HTTPS, dan backup harian.
- **Fleksibel di Berbagai Server:** Mendukung VPS baru, server dengan Dokploy, maupun server yang sudah memakai reverse proxy.
- **Perawatan Mudah:** Tersedia perintah singkat `simschool status`, `simschool backup`, `simschool domain`, dan `simschool update`.
