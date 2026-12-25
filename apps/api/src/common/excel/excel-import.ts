import {
  buildWorkbookBuffer,
  readFirstSheetRows,
  type ExcelColumnSpec,
  type ExcelSheetSpec,
} from './excel.util.js';

export const IMPORT_TEMPLATE_LEGEND =
  'Kolom bertanda (*) dan header biru tua WAJIB diisi. Header abu-abu bersifat Opsional (boleh dikosongkan).';

export interface ExcelImportResult {
  dryRun: boolean;
  totalRows: number;
  validCount: number;
  importedCount: number;
  errors: { row: number; message: string }[];
}

export type RowParse<T> = { value: T } | { errors: string[] } | { skip: true };

export async function runExcelImport<T>(options: {
  buffer: Buffer;
  dryRun: boolean;
  parse: (values: Record<string, string>) => RowParse<T>;
  persist: (rows: T[]) => Promise<void>;
  maxRows?: number;
}): Promise<ExcelImportResult> {
  const { rows } = await readFirstSheetRows(options.buffer, options.maxRows ?? 2000);
  const errors: { row: number; message: string }[] = [];
  const valid: T[] = [];
  for (const r of rows) {
    const parsed = options.parse(r.values);
    if ('errors' in parsed) errors.push({ row: r.rowNumber, message: parsed.errors.join('; ') });
    else if ('value' in parsed) valid.push(parsed.value);
  }
  const result = {
    dryRun: options.dryRun,
    totalRows: rows.length,
    validCount: valid.length,
    importedCount: 0,
    errors,
  };
  if (options.dryRun || valid.length === 0) return result;
  await options.persist(valid);
  return { ...result, importedCount: valid.length };
}

export function buildImportTemplate(
  name: string,
  columns: ExcelColumnSpec[],
  samples: Record<string, string | number>[],
  extraSheets: ExcelSheetSpec[] = [],
): Promise<Buffer> {
  const hasMeta = columns.some((c) => c.required !== undefined || c.description);
  const hasGuide = extraSheets.some((s) => s.name.toLowerCase() === 'petunjuk');
  const sheets: ExcelSheetSpec[] = [{ name, columns, rows: samples }, ...extraSheets];
  if (hasMeta && !hasGuide) {
    sheets.push({
      name: 'Petunjuk',
      columns: [
        { header: 'Kolom', key: 'col', width: 22 },
        { header: 'Status', key: 'status', width: 14 },
        { header: 'Keterangan', key: 'desc', width: 64 },
      ],
      rows: [
        { col: 'Panduan', status: 'INFO', desc: IMPORT_TEMPLATE_LEGEND },
        ...columns.map((c) => ({
          col: c.header,
          status: c.required === true ? 'WAJIB' : 'Opsional',
          desc: c.description ?? '',
        })),
      ],
    });
  }
  return buildWorkbookBuffer(sheets);
}

export function cell(values: Record<string, string>, ...keys: string[]): string {
  for (const k of keys) {
    const v = values[k];
    if (v !== undefined && v.trim() !== '') return v.trim();
  }
  return '';
}

export function parseIntCell(raw: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= min && n <= max ? n : null;
}

export function parseGenderCell(raw: string): 'MALE' | 'FEMALE' | null {
  const v = raw.trim().toUpperCase();
  if (['L', 'M', 'MALE', 'LAKI-LAKI', 'LAKI LAKI', 'PRIA'].includes(v)) return 'MALE';
  if (['P', 'F', 'FEMALE', 'PEREMPUAN', 'WANITA'].includes(v)) return 'FEMALE';
  return null;
}

export function lowerKey(v: string): string {
  return v.trim().toLowerCase();
}

const MONEY_CELL_RE = /^\d{1,12}(\.\d{1,2})?$/;
const YMD_CELL_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseMoneyCell(raw: string): string | null {
  const v = raw.replace(/^rp\.?\s*/i, '').replace(/\s+/g, '');
  return MONEY_CELL_RE.test(v) && Number(v) > 0 ? v : null;
}

export function parseYmdCell(raw: string): string | null {
  if (!YMD_CELL_RE.test(raw)) return null;
  const d = new Date(`${raw}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== raw ? null : raw;
}
