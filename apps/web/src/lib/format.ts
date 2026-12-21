const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function formatRupiah(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return idr.format(0);
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return String(value);
  return idr.format(num);
}

const DEFAULT_TIME_ZONE = 'Asia/Jakarta';
let activeTimeZone = DEFAULT_TIME_ZONE;

const TZ_LABEL: Record<string, string> = {
  'Asia/Jakarta': 'WIB',
  'Asia/Makassar': 'WITA',
  'Asia/Jayapura': 'WIT',
};

export function setAppTimeZone(tz?: string | null): void {
  if (!tz || !tz.trim()) {
    activeTimeZone = DEFAULT_TIME_ZONE;
    return;
  }
  try {
    new Intl.DateTimeFormat('id-ID', { timeZone: tz }).format(new Date());
    activeTimeZone = tz;
  } catch {
    activeTimeZone = DEFAULT_TIME_ZONE;
  }
}

export function getAppTimeZone(): string {
  return activeTimeZone;
}

export function getHourInAppTimeZone(now = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    hour12: false,
    timeZone: activeTimeZone,
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? now.getHours());
  return Number.isFinite(hour) ? hour % 24 : now.getHours();
}

const dateOnlyFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(ymd: string | null | undefined): string {
  if (!ymd) return '—';
  const d = new Date(`${ymd.slice(0, 10)}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? ymd : dateOnlyFmt.format(d);
}

export function formatIsoDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: activeTimeZone,
  }).format(d);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: activeTimeZone,
  }).format(d);
  const zone = TZ_LABEL[activeTimeZone];
  return zone ? `${formatted} ${zone}` : formatted;
}

export function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
