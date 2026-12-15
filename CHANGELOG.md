# Changelog SIMSchool

Proyek ini mengikuti [Semantic Versioning (SemVer)](https://semver.org/):

- `0.x.y` (**Public Beta**): fitur inti lengkap & dapat dipakai publik, namun pembaruan minor dapat membawa perubahan skema/migrasi database.
- `PATCH` (`0.1.x`): perbaikan bug, penyesuaian UI kecil, dan _security patch_.
- `MINOR` (`0.x.0`): penambahan fitur/modul baru atau migrasi database baru.
- `MAJOR` (`1.0.0`+): rilis stabil penuh (_General Availability_) dan perubahan besar antar-versi utama.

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
