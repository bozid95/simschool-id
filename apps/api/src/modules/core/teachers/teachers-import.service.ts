import { Injectable } from '@nestjs/common';
import {
  buildImportTemplate,
  cell,
  lowerKey,
  parseGenderCell,
  runExcelImport,
  type ExcelImportResult,
} from '../../../common/excel/excel-import.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface TeacherRow {
  name: string;
  gender: 'MALE' | 'FEMALE';
  nip: string | null;
  nuptk: string | null;
  nik: string | null;
  pegId: string | null;
  phone: string | null;
  email: string | null;
  employmentType: string | null;
  ptkType: string | null;
  subjectSpecialty: string | null;
}

const opt = (v: string, max: number, label: string, errs: string[]) => {
  if (v.length > max) errs.push(`${label} maksimal ${max} karakter`);
  return v || null;
};

@Injectable()
export class TeachersImportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  template(): Promise<Buffer> {
    return buildImportTemplate(
      'Guru',
      [
        {
          header: 'nama',
          key: 'nama',
          width: 28,
          required: true,
          description: 'Nama lengkap guru (maks. 150 karakter).',
        },
        {
          header: 'jenis_kelamin',
          key: 'jenis_kelamin',
          width: 16,
          required: true,
          description: 'Isi L (Laki-laki) atau P (Perempuan).',
        },
        {
          header: 'nip',
          key: 'nip',
          width: 22,
          required: false,
          description: 'Nomor Induk Pegawai (unik bila diisi, maks. 40 karakter).',
        },
        {
          header: 'nuptk',
          key: 'nuptk',
          width: 20,
          required: false,
          description: 'NUPTK guru (maks. 40 karakter).',
        },
        {
          header: 'nik',
          key: 'nik',
          width: 20,
          required: false,
          description: 'Nomor Induk Kependudukan (maks. 20 karakter).',
        },
        {
          header: 'peg_id',
          key: 'peg_id',
          width: 20,
          required: false,
          description: 'PegID Kemenag / EMIS (maks. 30 karakter).',
        },
        {
          header: 'telepon',
          key: 'telepon',
          width: 16,
          required: false,
          description: 'Nomor telepon / HP (maks. 30 karakter).',
        },
        {
          header: 'email',
          key: 'email',
          width: 26,
          required: false,
          description: 'Alamat email yang valid (maks. 120 karakter).',
        },
        {
          header: 'status_kepegawaian',
          key: 'status_kepegawaian',
          width: 20,
          required: false,
          description: 'Contoh: PNS, PPPK, Honorer, GTY (maks. 40 karakter).',
        },
        {
          header: 'jenis_ptk',
          key: 'jenis_ptk',
          width: 24,
          required: false,
          description: 'Contoh: Guru Mapel, Guru Kelas, Tenaga Administrasi (maks. 60 karakter).',
        },
        {
          header: 'mapel',
          key: 'mapel',
          width: 20,
          required: false,
          description: 'Mata pelajaran utama / spesialisasi (maks. 100 karakter).',
        },
      ],
      [
        {
          nama: 'Rina Kartika, S.Pd.',
          jenis_kelamin: 'P',
          nip: '198801012010012001',
          nuptk: '',
          nik: '',
          peg_id: '',
          telepon: '081200000000',
          email: 'rina@sekolah.sch.id',
          status_kepegawaian: 'PNS',
          jenis_ptk: 'Guru Mapel',
          mapel: 'Matematika',
        },
      ],
    );
  }

  async import(access: Access, buffer: Buffer, dryRun: boolean): Promise<ExcelImportResult> {
    const existing = await this.prisma.teacher.findMany({
      where: { schoolId: access.schoolId, nip: { not: null } },
      select: { nip: true },
    });
    const taken = new Set(existing.map((t) => lowerKey(t.nip ?? '')));
    const seen = new Set<string>();
    return runExcelImport<TeacherRow>({
      buffer,
      dryRun,
      parse: (v) => {
        const errs: string[] = [];
        const name = cell(v, 'nama', 'name');
        if (!name) errs.push('Nama wajib diisi');
        const gender = parseGenderCell(cell(v, 'jenis_kelamin', 'gender', 'lp'));
        if (!gender) errs.push('Jenis kelamin harus L atau P');
        const nip = cell(v, 'nip');
        if (nip) {
          if (taken.has(lowerKey(nip))) errs.push(`NIP "${nip}" sudah terdaftar`);
          else if (seen.has(lowerKey(nip))) errs.push(`NIP "${nip}" duplikat di dalam file`);
        }
        const email = cell(v, 'email').toLowerCase();
        if (email && !EMAIL_RE.test(email)) errs.push('Format email tidak valid');
        const row: TeacherRow = {
          name: opt(name, 150, 'Nama', errs) ?? '',
          gender: gender ?? 'MALE',
          nip: opt(nip, 40, 'NIP', errs),
          nuptk: opt(cell(v, 'nuptk'), 40, 'NUPTK', errs),
          nik: opt(cell(v, 'nik'), 20, 'NIK', errs),
          pegId: opt(cell(v, 'peg_id', 'pegid'), 30, 'PegID', errs),
          phone: opt(cell(v, 'telepon', 'phone', 'hp'), 30, 'Telepon', errs),
          email: opt(email, 120, 'Email', errs),
          employmentType: opt(cell(v, 'status_kepegawaian', 'status'), 40, 'Status', errs),
          ptkType: opt(cell(v, 'jenis_ptk', 'ptk_type'), 60, 'Jenis PTK', errs),
          subjectSpecialty: opt(cell(v, 'mapel', 'subject'), 100, 'Mapel', errs),
        };
        if (errs.length) return { errors: errs };
        if (nip) seen.add(lowerKey(nip));
        return { value: row };
      },
      persist: async (rows) => {
        await this.prisma.$transaction(
          async (tx) => {
            await tx.teacher.createMany({
              data: rows.map((r) => ({ ...r, schoolId: access.schoolId, status: 'ACTIVE' })),
            });
            await this.audit.logAccess(tx, access, {
              action: 'core.teacher.import',
              entity: 'teacher',
              entityId: access.schoolId,
              after: { importedCount: rows.length },
            });
          },
          { timeout: 60_000 },
        );
      },
    });
  }
}
