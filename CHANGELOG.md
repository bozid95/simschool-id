# Changelog SIMSchool

Proyek ini mengikuti [Semantic Versioning (SemVer)](https://semver.org/):

- `0.x.y` (**Public Beta**): fitur inti lengkap & dapat dipakai publik, namun pembaruan minor dapat membawa perubahan skema/migrasi database.
- `PATCH` (`0.1.x`): perbaikan bug, penyesuaian UI kecil, dan _security patch_.
- `MINOR` (`0.x.0`): penambahan fitur/modul baru atau migrasi database baru.
- `MAJOR` (`1.0.0`+): rilis stabil penuh (_General Availability_) dan perubahan besar antar-versi utama.

## [0.1.0-beta.1] - 2026-12-10

### Rilis Public Beta Pertama

- **Sistem Manajemen Sekolah Modular (18 Modul Gratis)**: Kesiswaan, Keuangan/SPP, Tabungan, Akademik & Rapor, Absensi, CBT/Ujian Online, Perpustakaan, SPMB/PPDB, E-Voting, Surat-Menyurat, Alumni, Website Sekolah, dan lainnya — setiap sekolah dapat mengaktifkan dan menonaktifkan modul sesuai kebutuhan.
- **Role & Permission (RBAC)**: Pengaturan hak akses per peran untuk Admin Sekolah, Kepala Sekolah, Bendahara, Guru, Tata Usaha, hingga Portal Siswa & Orang Tua (`/portal`).
- **Website Sekolah & Galeri Tema Komunitas**:
  - 10 tema bawaan siap pakai (termasuk tema Madrasah Kemenag).
  - Galeri tema komunitas publik (`/tema`), impor/ekspor tema `.simschool-theme.json`, pratinjau carousel hingga 5 gambar, dan panduan kontribusi (`/panduan/tema-komunitas`).
- **Self-Host & CI/CD**:
  - Skrip installer VPS 1 perintah (`install.sh`) dengan PostgreSQL, HTTPS otomatis, dan backup harian.
  - Build Docker otomatis ke GitHub Container Registry (`ghcr.io/bozid95/simschool-api` & `simschool-web`) mendukung tag SemVer `v*`.
