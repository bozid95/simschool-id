import { describe, expect, it } from '@jest/globals';
import ExcelJS from 'exceljs';
import { buildImportTemplate, IMPORT_TEMPLATE_LEGEND } from './excel-import.js';
import { buildWorkbookBuffer, readFirstSheetRows } from './excel.util.js';

describe('Excel import template styling & header normalization', () => {
  it('marks required vs optional headers, attaches notes, adds Petunjuk sheet, and parses back cleanly', async () => {
    const buf = await buildImportTemplate(
      'Contoh',
      [
        { header: 'nis', key: 'nis', width: 14, required: true, description: 'Nomor induk siswa.' },
        {
          header: 'catatan',
          key: 'catatan',
          width: 24,
          required: false,
          description: 'Catatan tambahan.',
        },
      ],
      [{ nis: '269001', catatan: 'Tes' }],
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as unknown as ArrayBuffer);

    const dataWs = wb.getWorksheet('Contoh')!;
    const reqCell = dataWs.getRow(1).getCell(1);
    const optCell = dataWs.getRow(1).getCell(2);

    expect(reqCell.value).toBe('nis *');
    expect((reqCell.fill as ExcelJS.FillPattern).fgColor?.argb).toBe('FF1E3A5F');
    expect(reqCell.note).toBe('WAJIB DIISI — Nomor induk siswa.');

    expect(optCell.value).toBe('catatan');
    expect((optCell.fill as ExcelJS.FillPattern).fgColor?.argb).toBe('FF475569');
    expect(optCell.note).toBe('OPSIONAL (boleh dikosongkan) — Catatan tambahan.');

    const guideWs = wb.getWorksheet('Petunjuk')!;
    expect(guideWs).toBeDefined();
    expect(guideWs.getRow(2).getCell(3).value).toBe(IMPORT_TEMPLATE_LEGEND);
    expect(guideWs.getRow(3).getCell(2).value).toBe('WAJIB');
    expect(guideWs.getRow(4).getCell(2).value).toBe('Opsional');

    const parsed = await readFirstSheetRows(buf);
    expect(parsed.headers).toEqual(['nis', 'catatan']);
    expect(parsed.rows).toEqual([{ rowNumber: 2, values: { nis: '269001', catatan: 'Tes' } }]);
  });

  it('strips trailing (wajib), (opsional), and * when normalizing headers', async () => {
    const buf = await buildWorkbookBuffer([
      {
        name: 'Sheet1',
        columns: [
          { header: 'Nama Lengkap (wajib)', key: 'a' },
          { header: 'Email (opsional)', key: 'b' },
          { header: 'Kode *', key: 'c' },
        ],
        rows: [{ a: 'Budi', b: 'budi@sch.id', c: 'K1' }],
      },
    ]);

    const parsed = await readFirstSheetRows(buf);
    expect(parsed.headers).toEqual(['nama_lengkap', 'email', 'kode']);
    expect(parsed.rows[0]?.values).toEqual({
      nama_lengkap: 'Budi',
      email: 'budi@sch.id',
      kode: 'K1',
    });
  });
});
