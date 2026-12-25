import { IMPORT_TEMPLATE_LEGEND } from '../../../common/excel/excel-import.js';

export const STUDENT_IMPORT_COLUMNS = [
  {
    header: 'nis',
    key: 'nis',
    width: 16,
    required: true,
    description: 'Nomor Induk Siswa, harus unik di sekolah.',
  },
  {
    header: 'nisn',
    key: 'nisn',
    width: 18,
    required: false,
    description: 'Nomor Induk Siswa Nasional (unik bila diisi).',
  },
  {
    header: 'nama',
    key: 'nama',
    width: 28,
    required: true,
    description: 'Nama lengkap siswa.',
  },
  {
    header: 'jenis_kelamin',
    key: 'jenis_kelamin',
    width: 16,
    required: true,
    description: 'Isi L (Laki-laki) atau P (Perempuan).',
  },
  {
    header: 'tempat_lahir',
    key: 'tempat_lahir',
    width: 18,
    required: false,
    description: 'Tempat lahir siswa (maksimal 100 karakter).',
  },
  {
    header: 'tanggal_lahir',
    key: 'tanggal_lahir',
    width: 16,
    required: false,
    description: 'Format YYYY-MM-DD, contoh 2010-05-14.',
  },
  {
    header: 'kelas',
    key: 'kelas',
    width: 18,
    required: false,
    description: 'Harus sama persis dengan sheet Referensi Kelas.',
  },
  {
    header: 'nama_wali',
    key: 'nama_wali',
    width: 24,
    required: false,
    description: 'Nama orang tua / wali murid.',
  },
  {
    header: 'telepon_wali',
    key: 'telepon_wali',
    width: 18,
    required: false,
    description: 'Nomor telepon wali murid.',
  },
  {
    header: 'hubungan_wali',
    key: 'hubungan_wali',
    width: 16,
    required: false,
    description: 'Isi AYAH, IBU, atau WALI (default WALI).',
  },
];

export const STUDENT_IMPORT_GUIDE_ROWS = [
  { col: 'Panduan', status: 'INFO', desc: IMPORT_TEMPLATE_LEGEND },
  ...STUDENT_IMPORT_COLUMNS.map((c) => ({
    col: c.header,
    status: c.required ? 'WAJIB' : 'Opsional',
    desc: c.description,
  })),
];

export const STUDENT_STATUS_ID: Record<string, string> = {
  ACTIVE: 'Aktif',
  GRADUATED: 'Lulus',
  TRANSFERRED: 'Pindah',
  DROPPED: 'Keluar',
  INACTIVE: 'Nonaktif',
};
