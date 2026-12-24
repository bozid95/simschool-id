import type {
  WebsiteAchievementItem,
  WebsiteEventItem,
  WebsiteLayoutPreset,
} from '../types';

export type ThemeTokens = {
  bandA: string;
  bandB: string;
  card: string;
  radius: string;
  heading: string;
  eyebrow: string;
};

export const THEME_STYLES: Record<WebsiteLayoutPreset, ThemeTokens> = {
  classic: {
    bandA: 'bg-background',
    bandB: 'bg-muted/50',
    card: 'rounded-lg border border-border/75 bg-card',
    radius: 'rounded-md',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  vocational: {
    bandA: 'bg-background',
    bandB: 'bg-zinc-100/80',
    card: 'rounded-none border border-border/75 bg-card',
    radius: 'rounded-none',
    heading: 'font-bold uppercase tracking-tight',
    eyebrow: 'text-primary',
  },
  prestige: {
    bandA: 'bg-background',
    bandB: 'bg-stone-100/75',
    card: 'rounded-none border border-border/75 bg-background',
    radius: 'rounded-none',
    heading: 'font-serif font-semibold tracking-tight',
    eyebrow: 'text-primary',
  },
  madrasah: {
    bandA: 'bg-background',
    bandB: 'bg-stone-100/75',
    card: 'rounded-xl border border-border/75 bg-background',
    radius: 'rounded-lg',
    heading: 'font-serif font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  portal: {
    bandA: 'bg-background',
    bandB: 'bg-muted/50',
    card: 'rounded-none border border-border/75 bg-background',
    radius: 'rounded-none',
    heading: 'font-serif font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  minimal: {
    bandA: 'bg-background',
    bandB: 'bg-background',
    card: 'rounded-none border-0 border-t border-border/75 bg-transparent shadow-none',
    radius: 'rounded-none',
    heading: 'font-semibold tracking-tight',
    eyebrow: 'text-muted-foreground',
  },
  'modern-split': {
    bandA: 'bg-background',
    bandB: 'bg-muted/50',
    card: 'rounded-2xl border border-border/75 bg-card',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  nature: {
    bandA: 'bg-muted/50',
    bandB: 'bg-background',
    card: 'rounded-2xl border border-border/75 bg-card',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  playful: {
    bandA: 'bg-muted/50',
    bandB: 'bg-background',
    card: 'rounded-2xl border border-border/75 bg-card',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  gradient: {
    bandA: 'bg-muted/50',
    bandB: 'bg-background',
    card: 'rounded-2xl border border-border/75 bg-card',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  pkbm: {
    bandA: 'bg-muted/50',
    bandB: 'bg-background',
    card: 'rounded-xl border border-border/75 bg-card',
    radius: 'rounded-lg',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
};

export const LEVEL_LABELS: Record<WebsiteAchievementItem['level'], string> = {
  internasional: 'Internasional',
  nasional: 'Nasional',
  provinsi: 'Provinsi',
  kabupaten: 'Kabupaten / Kota',
  kecamatan: 'Kecamatan',
  sekolah: 'Sekolah',
};

export const LEVEL_BADGE_CLASS: Record<WebsiteAchievementItem['level'], string> = {
  internasional: 'border-primary/25 bg-primary/8 text-primary',
  nasional: 'border-primary/25 bg-primary/8 text-primary',
  provinsi: 'border-border bg-muted/60 text-foreground/80',
  kabupaten: 'border-border bg-muted/60 text-foreground/80',
  kecamatan: 'border-border bg-muted/60 text-foreground/80',
  sekolah: 'border-border bg-muted/60 text-foreground/80',
};

function todayYmd(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateParts(ymd: string): { day: string; month: string; year: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!match) return { day: '—', month: '', year: '' };
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date).toUpperCase(),
    year: String(date.getFullYear()),
  };
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/,.*$/, '')
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0 && !p.includes('.'));
  if (parts.length === 0) return name.slice(0, 2).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function pickUpcomingEvents(events: WebsiteEventItem[]): WebsiteEventItem[] {
  if (events.length === 0) return [];
  const today = todayYmd();
  const sortedAsc = [...events].sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
  const upcoming = sortedAsc.filter((e) => (e.startDate || '') >= today);
  if (upcoming.length > 0) return upcoming.slice(0, 4);
  return [...events]
    .sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''))
    .slice(0, 4);
}
