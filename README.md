# SIMSchool

**Sistem informasi manajemen sekolah all-in-one untuk sekolah Indonesia.** Gratis, open source, berbasis web, dan bisa dipasang di server sendiri.

[![Lisensi: AGPL-3.0](https://img.shields.io/badge/lisensi-AGPL--3.0-blue.svg)](LICENSE)

![SIMSchool di komputer dan HP](docs/screenshots/hero.jpg)

> Semua nama dan angka pada gambar adalah data contoh.

## Kenapa SIMSchool

- **Satu aplikasi untuk semua kebutuhan sekolah.** Data siswa didata sekali lalu dipakai di semua modul: tagihan, nilai, absensi, perpustakaan, surat, hingga alumni.
- **Mengikuti aturan sekolah Indonesia.** Data siswa format Dapodik, SPMB (jalur domisili, afirmasi, prestasi, mutasi), rapor dengan ekstrakurikuler dan kokurikuler, tata naskah surat dinas, Jurnal 7 Kebiasaan Anak Indonesia Hebat, dan penanganan kekerasan sesuai Permendikdasmen 6/2026.
- **Untuk staf, guru, siswa, dan orang tua.** Staf bekerja dari browser; siswa dan orang tua memantau tagihan, kehadiran, ujian, dan rapor lewat portal dari HP.
- **Data milik sekolah.** Pasang di server sendiri, atau pakai layanan cloud bila tidak ingin repot.
- **Keuangan yang bisa diaudit.** Nominal tagihan disimpan saat dibuat, pembayaran tidak bisa dihapus (koreksi lewat pembatalan dengan alasan), dan setiap aksi penting tercatat di log audit.

## Modul

Setiap modul bisa diaktifkan sesuai kebutuhan sekolah. **Data Sekolah** selalu aktif karena datanya dipakai semua modul lain.

| Modul                        | Fitur                                                                                                                                                                                                                                                                                                                                                     |
| :--------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data Sekolah**             | Siswa (impor/ekspor Excel, data lengkap ala Dapodik + ekspor), wali murid, guru, tingkat/jurusan/rombel, tahun ajaran & semester, kenaikan kelas & kelulusan massal                                                                                                                                                                                       |
| **Keuangan**                 | Jenis biaya & aturan tarif, potongan/beasiswa, tagihan satuan & massal (nominal tersimpan saat terbit), pembayaran dengan alokasi ke beberapa tagihan, kwitansi bernomor, void dua langkah, rekening koran siswa, laporan tunggakan & penerimaan                                                                                                          |
| **Tabungan Siswa**           | Setoran & penarikan bernomor, saldo per siswa, saldo awal, impor Excel, buku tabungan & rekap                                                                                                                                                                                                                                                             |
| **Absensi**                  | Isi absensi harian per kelas dari HP, rekap bulanan, hari sekolah, hari libur & batas koreksi, scope wali kelas / guru piket                                                                                                                                                                                                                              |
| **Akademik & Rapor**         | Mapel per kelas, input nilai, leger, rapor dengan ekstrakurikuler, kokurikuler, kehadiran, dan catatan wali kelas; cetak dengan kop sekolah                                                                                                                                                                                                               |
| **Ujian Online**             | Bank soal per mapel (PG, PG kompleks, benar/salah, menjodohkan, isian singkat, uraian), gambar & audio, impor Excel, ujian di portal, koreksi uraian, analisis butir, kartu peserta & berita acara                                                                                                                                                        |
| **SPMB**                     | Gelombang & jalur domisili/afirmasi/prestasi/mutasi dengan kuota, formulir pendaftaran online & cek status, verifikasi berkas, seleksi, konversi pendaftar menjadi siswa                                                                                                                                                                                  |
| **Website Sekolah**          | Beranda, sambutan, visi & misi, program keahlian, berita & pengumuman berkategori, peta lokasi, domain sendiri. **10 tema bawaan** yang bisa diganti kapan saja dan mengikuti warna sekolah: Editorial Hero, Modern Split, Surat Kabar, Vokasi & Industri, Madrasah Islami, Minimalis, Ceria Warna-warni, Akademi Prestisius, Hijau Asri, Gradien Dinamis |
| **Kepegawaian**              | Data pegawai, penugasan wali kelas & guru piket, presensi pegawai                                                                                                                                                                                                                                                                                         |
| **Surat Menyurat**           | Agenda surat masuk dengan lampiran, disposisi berantai, surat keluar bernomor otomatis, template surat dengan isian data siswa/pegawai, cetak sesuai tata naskah dinas                                                                                                                                                                                    |
| **Pelanggaran Siswa**        | Jenis pelanggaran & poin, pencatatan, catatan pembinaan, rekap per siswa                                                                                                                                                                                                                                                                                  |
| **Sekolah Aman**             | Aduan rahasia dari portal, penanganan oleh tim dengan izin terbatas, alur penanganan sekolah atau rujukan                                                                                                                                                                                                                                                 |
| **Jurnal 7 KAIH**            | Isian harian 7 Kebiasaan Anak Indonesia Hebat oleh siswa/orang tua, komentar & rekap wali kelas                                                                                                                                                                                                                                                           |
| **Perpustakaan**             | Katalog buku, peminjaman & pengembalian, denda                                                                                                                                                                                                                                                                                                            |
| **Inventaris**               | Aset per ruangan, kondisi barang, riwayat                                                                                                                                                                                                                                                                                                                 |
| **Buku Tamu**                | Pencatatan tamu oleh petugas dan formulir tamu online                                                                                                                                                                                                                                                                                                     |
| **E-Voting**                 | Pemilihan OSIS, kandidat, pemungutan suara dari portal, hasil suara                                                                                                                                                                                                                                                                                       |
| **PKL / Prakerin**           | Mitra dunia usaha/industri (DUDI), periode PKL, penempatan siswa (satuan & massal), jurnal harian dari portal siswa, persetujuan massal pembimbing, nilai akhir & cetak surat pengantar                                                                                                                                                                   |
| **Alumni**                   | Data lulusan per tahun & jurusan, tracer study dari portal alumni, permohonan legalisir & surat keterangan lulus                                                                                                                                                                                                                                          |
| **Portal Siswa & Orang Tua** | Tagihan & riwayat bayar, kehadiran, ujian, rapor, tabungan, perpustakaan, jurnal 7 KAIH, e-voting, aduan                                                                                                                                                                                                                                                  |
| **Sistem**                   | Pengguna & role dengan izin per aksi, branding sekolah, kop surat, log audit (pelaku, waktu, data sebelum/sesudah)                                                                                                                                                                                                                                        |

Panduan pemakaian langkah demi langkah tersedia langsung di dalam aplikasi (menu **Panduan**).

## Cara memakai

### 1. Pasang di VPS sendiri (gratis)

Siapkan VPS Ubuntu 22.04/24.04 atau Debian 12 (minimal 2 vCPU, RAM 2 GB), lalu jalankan:

```bash
curl -fsSL https://get.simschool.web.id | sudo bash
```

Untuk memasang versi tertentu (misalnya `0.1.0-beta.1`), sebutkan versinya di belakang perintah:

```bash
curl -fsSL https://get.simschool.web.id | sudo bash -s 0.1.0-beta.1
```

Installer menanyakan nama sekolah, data admin, dan domain, lalu memasang semuanya secara otomatis: Docker, database, HTTPS, akun admin, dan backup harian. Belum punya domain? Tekan Enter saat ditanya, installer memakai alamat gratis yang tetap ber-HTTPS.

Setelah terpasang:

| Alamat                          | Isi                        |
| :------------------------------ | :------------------------- |
| `https://<domain>/`             | Website sekolah            |
| `https://<domain>/login`        | Login staf                 |
| `https://<domain>/portal/login` | Portal siswa dan orang tua |

Perintah `simschool status | backup | restore | update | domain` tersedia untuk perawatan sehari-hari. Panduan lengkap: [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md).

### 2. Menjalankan untuk pengembangan

Butuh Node.js 24, pnpm 10, dan PostgreSQL.

```bash
cp .env.example .env    # isi koneksi database dan akun admin awal
pnpm i
pnpm db:migrate
pnpm db:seed:demo       # data contoh (opsional)
pnpm dev                # API http://localhost:3000/api, web http://localhost:5173
```

Pemeriksaan sebelum mengirim perubahan: `pnpm lint && pnpm typecheck && pnpm test`.

### 3. Mode Yayasan / Multi-Sekolah

Selain untuk 1 sekolah mandiri, SIMSchool dapat dijalankan dalam **1 platform untuk mengelola banyak sekolah dalam satu yayasan** (misalnya SD, SMP, SMA/SMK dalam satu server dengan isolasi data per sekolah). Admin yayasan dapat mengatur daftar sekolah, hak akses modul per unit sekolah, dan domain masing-masing sekolah.

## Teknologi

| Bagian   | Teknologi                                            |
| :------- | :--------------------------------------------------- |
| Backend  | NestJS, TypeScript, Prisma                           |
| Database | PostgreSQL                                           |
| Frontend | React, Vite, Tailwind CSS, shadcn/ui, TanStack Query |
| Test     | Jest + Supertest (API), Playwright (web)             |
| Deploy   | Docker Compose, nginx, Caddy                         |

Arsitektur: modular monolith dengan isolasi data per sekolah (mendukung instalasi 1 sekolah mandiri maupun banyak sekolah/yayasan). Setiap data bisnis terikat ke sekolahnya, setiap endpoint diperiksa modul aktif dan izin pengguna, dan akses ditolak secara bawaan. Lihat peta struktur di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) dan aturan penulisan kode di [docs/MODULE_GUIDE.md](docs/MODULE_GUIDE.md).

## Dokumentasi

| Dokumen                                                | Kegunaan                                                                               |
| :----------------------------------------------------- | :------------------------------------------------------------------------------------- |
| [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md)           | Panduan instalasi VPS, domain, HTTPS, backup, dan update                               |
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

## Lisensi

SIMSchool dirilis dengan lisensi [GNU Affero General Public License v3.0](LICENSE). Anda bebas memakai, mempelajari, mengubah, dan membagikannya. Bila Anda menjalankan versi yang diubah sebagai layanan untuk orang lain, kode perubahannya wajib dibuka dengan lisensi yang sama.

Nama dan logo "SIMSchool" bukan bagian dari lisensi kode dan tidak boleh dipakai untuk layanan pihak lain tanpa izin.

Lokasi IP pada log audit memakai _IP Geolocation by [DB-IP](https://db-ip.com)_.
