import { Injectable } from '@nestjs/common';
import {
  buildImportTemplate,
  cell,
  lowerKey,
  parseIntCell,
  runExcelImport,
  type ExcelImportResult,
} from '../../../common/excel/excel-import.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';

interface BookRow {
  code: string;
  title: string;
  author: string | null;
  publisher: string | null;
  publishYear: number | null;
  isbn: string | null;
  category: string | null;
  shelf: string | null;
  copies: number;
}

const limit = (v: string, max: number, label: string, errs: string[]) => {
  if (v.length > max) errs.push(`${label} maksimal ${max} karakter`);
  return v || null;
};

@Injectable()
export class LibraryBooksImportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  template(): Promise<Buffer> {
    return buildImportTemplate(
      'Buku',
      [
        {
          header: 'kode',
          key: 'kode',
          width: 14,
          required: true,
          description: 'Kode unik buku (maks. 40 karakter).',
        },
        {
          header: 'judul',
          key: 'judul',
          width: 36,
          required: true,
          description: 'Judul buku (maks. 200 karakter).',
        },
        {
          header: 'penulis',
          key: 'penulis',
          width: 22,
          required: false,
          description: 'Nama penulis (maks. 150 karakter).',
        },
        {
          header: 'penerbit',
          key: 'penerbit',
          width: 20,
          required: false,
          description: 'Nama penerbit (maks. 150 karakter).',
        },
        {
          header: 'tahun_terbit',
          key: 'tahun_terbit',
          required: false,
          description: 'Tahun terbit 1000–2100.',
        },
        {
          header: 'isbn',
          key: 'isbn',
          width: 18,
          required: false,
          description: 'Nomor ISBN (maks. 20 karakter).',
        },
        {
          header: 'kategori',
          key: 'kategori',
          width: 16,
          required: false,
          description: 'Kategori buku (maks. 80 karakter).',
        },
        {
          header: 'rak',
          key: 'rak',
          required: false,
          description: 'Kode atau lokasi rak (maks. 40 karakter).',
        },
        {
          header: 'jumlah_eksemplar',
          key: 'jumlah_eksemplar',
          width: 18,
          required: false,
          description: 'Jumlah eksemplar, angka bulat 0–10000 (default 1).',
        },
      ],
      [
        {
          kode: 'BK-0001',
          judul: 'Matematika Kelas X',
          penulis: 'Tim Penulis',
          penerbit: 'Penerbit Contoh',
          tahun_terbit: 2024,
          isbn: '9786020000000',
          kategori: 'Pelajaran',
          rak: 'A1',
          jumlah_eksemplar: 5,
        },
      ],
    );
  }

  async import(access: Access, buffer: Buffer, dryRun: boolean): Promise<ExcelImportResult> {
    const existing = await this.prisma.libraryBook.findMany({
      where: { schoolId: access.schoolId },
      select: { code: true },
    });
    const taken = new Set(existing.map((b) => lowerKey(b.code)));
    const seen = new Set<string>();
    return runExcelImport<BookRow>({
      buffer,
      dryRun,
      parse: (v) => {
        const errs: string[] = [];
        const code = cell(v, 'kode', 'code');
        const title = cell(v, 'judul', 'title');
        if (!code) errs.push('Kode wajib diisi');
        else if (code.length > 40) errs.push('Kode maksimal 40 karakter');
        else if (taken.has(lowerKey(code))) errs.push(`Kode "${code}" sudah terdaftar`);
        else if (seen.has(lowerKey(code))) errs.push(`Kode "${code}" duplikat di dalam file`);
        if (!title) errs.push('Judul wajib diisi');
        const yearRaw = cell(v, 'tahun_terbit', 'tahun');
        const publishYear = yearRaw ? parseIntCell(yearRaw, 1000, 2100) : null;
        if (yearRaw && publishYear === null) errs.push('Tahun terbit tidak valid');
        const copiesRaw = cell(v, 'jumlah_eksemplar', 'eksemplar', 'jumlah');
        const copies = copiesRaw ? parseIntCell(copiesRaw, 0, 10_000) : 1;
        if (copies === null) errs.push('Jumlah eksemplar harus angka 0–10000');
        const row: BookRow = {
          code,
          title: limit(title, 200, 'Judul', errs) ?? '',
          author: limit(cell(v, 'penulis', 'author'), 150, 'Penulis', errs),
          publisher: limit(cell(v, 'penerbit', 'publisher'), 150, 'Penerbit', errs),
          publishYear,
          isbn: limit(cell(v, 'isbn'), 20, 'ISBN', errs),
          category: limit(cell(v, 'kategori', 'category'), 80, 'Kategori', errs),
          shelf: limit(cell(v, 'rak', 'shelf'), 40, 'Rak', errs),
          copies: copies ?? 0,
        };
        if (errs.length) return { errors: errs };
        seen.add(lowerKey(code));
        return { value: row };
      },
      persist: async (rows) => {
        await this.prisma.$transaction(
          async (tx) => {
            await tx.libraryBook.createMany({
              data: rows.map((r) => ({ schoolId: access.schoolId, ...r, isActive: true })),
            });
            await this.audit.logAccess(tx, access, {
              action: 'library.book.import',
              entity: 'library_book',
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
