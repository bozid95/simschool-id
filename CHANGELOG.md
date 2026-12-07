# Catatan Perubahan

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan penomoran versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [Belum dirilis]

### Ditambahkan

- 18 modul: Data Sekolah, Keuangan, Tabungan Siswa, Absensi, Akademik & Rapor, Ujian Online, SPMB, Website Sekolah, Kepegawaian, Surat Menyurat, Pelanggaran Siswa, Sekolah Aman, Jurnal 7 KAIH, Perpustakaan, Inventaris, Buku Tamu, E-Voting, Alumni.
- Portal siswa dan orang tua.
- Aktivasi modul per sekolah; satu instalasi dapat melayani lebih dari satu sekolah.
- Installer VPS satu baris (`install.sh`) dengan HTTPS otomatis, backup harian, dan perintah `simschool`; instalasi mandiri menampilkan website sekolah di halaman depan.

### Keamanan

- Pembatasan percobaan login per IP dan per akun, batas mutlak masa sesi, penolakan permintaan lintas situs, pembatasan scope kelas pada ekspor dan rekap, kata sandi minimal 8 karakter.
