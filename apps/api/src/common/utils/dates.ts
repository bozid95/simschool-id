import { BadRequestException } from '@nestjs/common';

export const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;
export const YM_RE = /^\d{4}-\d{2}$/;

export const ymd = (d: Date): string => d.toISOString().slice(0, 10);

export function tryParseYmd(s: string): Date | null {
  if (typeof s !== 'string' || !YMD_RE.test(s)) return null;
  const d = new Date(`${s}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || ymd(d) !== s) return null;
  return d;
}

export function parseYmd(s: string): Date {
  const d = tryParseYmd(s);
  if (!d) {
    throw new BadRequestException({
      code: 'INVALID_DATE',
      message: `Tanggal tidak valid: "${s}" (gunakan format YYYY-MM-DD yang valid)`,
    });
  }
  return d;
}

export function todayIn(timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

export function startOfDayInZone(day: string, timeZone: string): Date {
  const guess = parseYmd(day);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(guess);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const localAsUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return new Date(guess.getTime() - (localAsUtc - guess.getTime()));
}

export function ymdInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
