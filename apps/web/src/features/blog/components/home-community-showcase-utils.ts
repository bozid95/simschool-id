import {
  normalizeImageUrl,
  type PublicWebsiteHome,
  type WebsiteAchievementItem,
  type WebsiteEventItem,
  type WebsiteLayoutPreset,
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
    bandB: 'bg-primary/[0.06]',
    card: 'rounded-lg border border-border/95 bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md',
    radius: 'rounded-md',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  vocational: {
    bandA: 'bg-background',
    bandB: 'bg-zinc-100',
    card: 'rounded-none border border-foreground/15 bg-card shadow-none transition-all duration-200 hover:border-primary/50',
    radius: 'rounded-none',
    heading: 'font-bold uppercase tracking-tight',
    eyebrow: 'text-primary',
  },
  prestige: {
    bandA: 'bg-background',
    bandB: 'bg-[#f5f1e8]',
    card: 'rounded-none border border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md',
    radius: 'rounded-none',
    heading: 'font-serif font-semibold tracking-tight',
    eyebrow: 'text-primary',
  },
  madrasah: {
    bandA: 'bg-background',
    bandB: 'bg-[#f5efe4]',
    card: 'rounded-xl border border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md',
    radius: 'rounded-lg',
    heading: 'font-serif font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  portal: {
    bandA: 'bg-background',
    bandB: 'bg-[#f6f3ec]',
    card: 'rounded-none border border-foreground/15 bg-card shadow-none transition-all duration-200 hover:border-primary/50',
    radius: 'rounded-none',
    heading: 'font-serif font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  minimal: {
    bandA: 'bg-background',
    bandB: 'bg-stone-100/80',
    card: 'rounded-none border border-border/90 bg-card shadow-2xs transition-colors hover:border-foreground/35',
    radius: 'rounded-none',
    heading: 'font-semibold tracking-tight',
    eyebrow: 'text-muted-foreground',
  },
  'modern-split': {
    bandA: 'bg-background',
    bandB: 'bg-primary/[0.06]',
    card: 'rounded-2xl border border-border/95 bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  nature: {
    bandA: 'bg-background',
    bandB: 'bg-[#edf5f0]',
    card: 'rounded-2xl border border-border/95 bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  playful: {
    bandA: 'bg-background',
    bandB: 'bg-amber-50/75',
    card: 'rounded-2xl border border-border/95 bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  gradient: {
    bandA: 'bg-background',
    bandB: 'bg-primary/[0.07]',
    card: 'rounded-2xl border border-border/95 bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md',
    radius: 'rounded-xl',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  pkbm: {
    bandA: 'bg-background',
    bandB: 'bg-[#eaf3f6]',
    card: 'rounded-xl border border-border/95 bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md',
    radius: 'rounded-lg',
    heading: 'font-bold tracking-tight',
    eyebrow: 'text-primary',
  },
  bento: {
    bandA: 'bg-background',
    bandB: 'bg-slate-100/80',
    card: 'rounded-2xl border border-border/95 bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md',
    radius: 'rounded-xl',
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

export function getShowcaseBandFlags(data: PublicWebsiteHome) {
  const { website } = data;
  const hasAchievements = (website.achievements ?? []).length > 0;
  const hasEvents = (website.events ?? []).length > 0;
  const hasExtracurriculars =
    website.showExtracurricularsPublic !== false && (data.publicExtracurriculars ?? []).length > 0;
  const hasTeachers =
    website.showTeachersPublic !== false && (data.publicTeachers ?? []).length > 0;
  const hasGallery = (website.albums ?? []).some((album) =>
    (album.photos ?? []).some((photo) => normalizeImageUrl(photo.url).length > 0),
  );
  const hasDownloads = (website.downloads ?? []).some((d) => !!d.url?.trim());

  const hasBand1 = hasAchievements || hasEvents;
  const hasBand2 = hasExtracurriculars || hasTeachers;
  const hasBand3 = hasGallery || hasDownloads;

  return { hasBand1, hasBand2, hasBand3 };
}

export function countShowcaseBands(data: PublicWebsiteHome): number {
  const { hasBand1, hasBand2, hasBand3 } = getShowcaseBandFlags(data);
  return Number(hasBand1) + Number(hasBand2) + Number(hasBand3);
}
