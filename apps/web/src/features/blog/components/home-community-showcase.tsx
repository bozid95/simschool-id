import { ArrowRight, Clock, ExternalLink, FileText, MapPin } from 'lucide-react';
import { Link } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import {
  normalizeImageUrl,
  type PublicWebsiteHome,
  type WebsiteAchievementItem,
  type WebsiteEventItem,
  type WebsiteLayoutPreset,
} from '../types';

type ThemeTokens = {
  bandA: string;
  bandB: string;
  card: string;
  radius: string;
  heading: string;
  eyebrow: string;
};

const THEME_STYLES: Record<WebsiteLayoutPreset, ThemeTokens> = {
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

const LEVEL_LABELS: Record<WebsiteAchievementItem['level'], string> = {
  internasional: 'Internasional',
  nasional: 'Nasional',
  provinsi: 'Provinsi',
  kabupaten: 'Kabupaten / Kota',
  kecamatan: 'Kecamatan',
  sekolah: 'Sekolah',
};

const LEVEL_BADGE_CLASS: Record<WebsiteAchievementItem['level'], string> = {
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

function parseDateParts(ymd: string): { day: string; month: string; year: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!match) return { day: '—', month: '', year: '' };
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date).toUpperCase(),
    year: String(date.getFullYear()),
  };
}

function getInitials(name: string): string {
  const parts = name
    .replace(/,.*$/, '')
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0 && !p.includes('.'));
  if (parts.length === 0) return name.slice(0, 2).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function pickUpcomingEvents(events: WebsiteEventItem[]): WebsiteEventItem[] {
  if (events.length === 0) return [];
  const today = todayYmd();
  const sortedAsc = [...events].sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
  const upcoming = sortedAsc.filter((e) => (e.startDate || '') >= today);
  if (upcoming.length > 0) return upcoming.slice(0, 4);
  return [...events]
    .sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''))
    .slice(0, 4);
}

function SectionHeader({
  eyebrow,
  title,
  href,
  linkLabel,
  theme,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  href: string;
  linkLabel: string;
  theme: ThemeTokens;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <span
          className={cn(
            'text-[11px] font-semibold tracking-[0.14em] uppercase',
            theme.eyebrow,
          )}
        >
          {eyebrow}
        </span>
        <h2
          className={cn(
            'text-foreground',
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl',
            theme.heading,
          )}
        >
          {title}
        </h2>
      </div>
      <Link
        to={href}
        className={cn(
          'group inline-flex items-center gap-1 text-xs font-medium hover:underline sm:text-sm',
          theme.eyebrow,
        )}
      >
        <span>{linkLabel}</span>
        <ArrowRight
          className="size-3.5 transition-transform group-hover:translate-x-0.5 sm:size-4"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}

export function HomeCommunityShowcase({
  data,
  base,
  preset = 'classic',
}: {
  data: PublicWebsiteHome;
  base: string;
  preset?: WebsiteLayoutPreset;
}) {
  const { website } = data;
  const theme = THEME_STYLES[preset] ?? THEME_STYLES.classic;
  const isMinimal = preset === 'minimal';

  const events = pickUpcomingEvents(website.events ?? []);
  const achievements = [...(website.achievements ?? [])]
    .sort((a, b) => (b.year || '').localeCompare(a.year || ''))
    .slice(0, 4);
  const extracurriculars =
    website.showExtracurricularsPublic === false
      ? []
      : (data.publicExtracurriculars ?? []).slice(0, 6);
  const teachers =
    website.showTeachersPublic === false ? [] : (data.publicTeachers ?? []).slice(0, 6);

  const galleryPhotos = (website.albums ?? [])
    .flatMap((album) =>
      (album.photos ?? [])
        .map((photo) => ({
          url: normalizeImageUrl(photo.url),
          alt: photo.caption || album.title,
        }))
        .filter((p) => p.url.length > 0),
    )
    .slice(0, 4);
  const downloads = (website.downloads ?? [])
    .filter((d) => !!d.url?.trim())
    .slice(0, 3);

  const hasBand1 = achievements.length > 0 || events.length > 0;
  const hasBand2 = extracurriculars.length > 0 || teachers.length > 0;
  const hasBand3 = galleryPhotos.length > 0 || downloads.length > 0;

  if (!hasBand1 && !hasBand2 && !hasBand3) {
    return null;
  }

  return (
    <>
      {hasBand1 && (
        <section
          aria-label="Prestasi dan Agenda"
          className={cn('border-t border-border/80 py-10 md:py-12', theme.bandA)}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 lg:grid-cols-12">
            {achievements.length > 0 && (
              <div
                className={cn(
                  'flex flex-col gap-4',
                  events.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12',
                )}
              >
                <SectionHeader
                  eyebrow="Capaian"
                  title="Prestasi Sekolah"
                  href={`${base}/prestasi`}
                  linkLabel="Semua prestasi"
                  theme={theme}
                />
                <div
                  className={cn(
                    'grid grid-cols-1 gap-3.5 sm:grid-cols-2',
                    events.length === 0 && 'lg:grid-cols-4',
                  )}
                >
                  {achievements.map((item) => {
                    const photo = normalizeImageUrl(item.photoUrl);
                    return (
                      <article
                        key={item.id}
                        className={cn(
                          'flex flex-col overflow-hidden transition-colors',
                          theme.card,
                          !isMinimal && 'hover:border-foreground/20',
                        )}
                      >
                        {photo && (
                          <div
                            className={cn(
                              'h-28 w-full overflow-hidden bg-muted/40',
                              !isMinimal && 'border-b',
                            )}
                          >
                            <img
                              src={photo}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover"
                            />
                          </div>
                        )}
                        <div className={cn('flex flex-1 flex-col gap-1.5', isMinimal ? 'py-3' : 'p-3.5')}>
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <Badge
                              variant="outline"
                              className={cn(
                                'px-1.5 py-0 text-[10px] font-medium',
                                theme.radius,
                                LEVEL_BADGE_CLASS[item.level] ?? LEVEL_BADGE_CLASS.sekolah,
                              )}
                            >
                              {LEVEL_LABELS[item.level] ?? item.level}
                            </Badge>
                            {item.year && (
                              <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                                {item.year}
                              </span>
                            )}
                          </div>
                          <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-foreground">
                            {item.title}
                          </h3>
                          {item.studentOrTeam && (
                            <p className="mt-auto truncate text-xs text-muted-foreground">
                              {item.studentOrTeam}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {events.length > 0 && (
              <div
                className={cn(
                  'flex flex-col gap-4',
                  achievements.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12',
                )}
              >
                <SectionHeader
                  eyebrow="Kalender"
                  title="Agenda Terdekat"
                  href={`${base}/agenda`}
                  linkLabel="Semua agenda"
                  theme={theme}
                />
                <div className={cn('divide-y divide-border overflow-hidden', theme.card)}>
                  {events.map((event) => {
                    const start = parseDateParts(event.startDate);
                    return (
                      <article
                        key={event.id}
                        className={cn(
                          'flex items-start gap-3.5 transition-colors',
                          isMinimal ? 'py-3.5' : 'p-3.5 hover:bg-muted/30',
                        )}
                      >
                        <div
                          className={cn(
                            'flex w-13 shrink-0 flex-col items-center justify-center border border-primary/15 bg-primary/8 px-1.5 py-2 text-center text-primary',
                            theme.radius,
                          )}
                        >
                          <span className="text-lg leading-none font-bold tabular-nums">
                            {start.day}
                          </span>
                          <span className="mt-0.5 text-[10px] font-bold tracking-wider uppercase">
                            {start.month}
                          </span>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-foreground">
                            {event.title}
                          </h3>
                          {(event.time || event.location) && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                              {event.time && (
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="size-3 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{event.time}</span>
                                </span>
                              )}
                              {event.location && (
                                <span className="inline-flex min-w-0 items-center gap-1">
                                  <MapPin className="size-3 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{event.location}</span>
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {hasBand2 && (
        <section
          aria-label="Ekstrakurikuler dan Tenaga Pendidik"
          className={cn('border-t border-border/80 py-10 md:py-12', theme.bandB)}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4">
            {extracurriculars.length > 0 && (
              <div className="flex flex-col gap-4">
                <SectionHeader
                  eyebrow="Minat & Bakat"
                  title="Ekstrakurikuler"
                  href={`${base}/ekskul`}
                  linkLabel="Semua ekskul"
                  theme={theme}
                />
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {extracurriculars.map((item) => {
                    const photo = normalizeImageUrl(item.photoUrl);
                    return (
                      <article
                        key={item.id}
                        className={cn(
                          'flex items-start gap-3 transition-colors',
                          theme.card,
                          isMinimal ? 'py-3' : 'p-3.5 hover:border-foreground/20',
                        )}
                      >
                        <div
                          className={cn(
                            'flex size-11 shrink-0 items-center justify-center overflow-hidden border border-border/75',
                            !photo && 'bg-primary/8 text-primary',
                            theme.radius,
                          )}
                        >
                          {photo ? (
                            <img
                              src={photo}
                              alt={item.name}
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold tracking-wider uppercase">
                              {getInitials(item.name)}
                            </span>
                          )}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-semibold text-foreground">
                              {item.name}
                            </h3>
                            <Badge
                              variant="outline"
                              className={cn(
                                'shrink-0 px-1.5 py-0 text-[10px] font-medium',
                                theme.radius,
                                item.isMandatory
                                  ? 'border-primary/25 bg-primary/8 text-primary'
                                  : 'border-border bg-muted/50 text-muted-foreground',
                              )}
                            >
                              {item.isMandatory ? 'Wajib' : 'Pilihan'}
                            </Badge>
                          </div>
                          {item.coachName && (
                            <p className="truncate text-xs text-muted-foreground">
                              {item.coachName}
                            </p>
                          )}
                          {item.schedule && (
                            <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="size-3 shrink-0" aria-hidden="true" />
                              <span className="truncate">{item.schedule}</span>
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {teachers.length > 0 && (
              <div className="flex flex-col gap-4">
                <SectionHeader
                  eyebrow="Tenaga Pendidik"
                  title="Guru & Tendik"
                  href={`${base}/guru`}
                  linkLabel="Semua PTK"
                  theme={theme}
                />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {teachers.map((teacher) => {
                    const photo = normalizeImageUrl(teacher.photoUrl);
                    return (
                      <article
                        key={teacher.id}
                        className={cn(
                          'flex flex-col items-center gap-2.5 text-center transition-colors',
                          theme.card,
                          isMinimal ? 'py-3' : 'p-3.5 hover:border-foreground/20',
                        )}
                      >
                        {photo ? (
                          <img
                            src={photo}
                            alt={teacher.name}
                            loading="lazy"
                            decoding="async"
                            className="size-16 rounded-full border border-border/75 object-cover"
                          />
                        ) : (
                          <div className="flex size-16 items-center justify-center rounded-full border border-border/75 bg-primary/8 text-sm font-bold text-primary">
                            {getInitials(teacher.name)}
                          </div>
                        )}
                        <div className="flex w-full flex-col gap-0.5">
                          <h3 className="line-clamp-2 text-xs leading-snug font-semibold text-foreground">
                            {teacher.name}
                          </h3>
                          {teacher.roleTitle && (
                            <p className="line-clamp-1 text-[11px] text-muted-foreground">
                              {teacher.roleTitle}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {hasBand3 && (
        <section
          aria-label="Galeri dan Dokumen Unduhan"
          className={cn('border-t border-border/80 py-8 md:py-10', theme.bandA)}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 lg:grid-cols-12">
            {galleryPhotos.length > 0 && (
              <div
                className={cn(
                  'flex flex-col gap-3.5',
                  downloads.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12',
                )}
              >
                <SectionHeader
                  eyebrow="Dokumentasi"
                  title="Galeri Foto"
                  href={`${base}/galeri`}
                  linkLabel="Lihat semua galeri"
                  theme={theme}
                  compact
                />
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {galleryPhotos.map((photo, index) => (
                    <Link
                      key={`${photo.url}-${index}`}
                      to={`${base}/galeri`}
                      className={cn(
                        'group relative aspect-[4/3] overflow-hidden border bg-muted/40',
                        theme.radius,
                      )}
                    >
                      <img
                        src={photo.url}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {downloads.length > 0 && (
              <div
                className={cn(
                  'flex flex-col gap-3.5',
                  galleryPhotos.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12',
                )}
              >
                <SectionHeader
                  eyebrow="Berkas Publik"
                  title="Dokumen Unduhan"
                  href={`${base}/unduhan`}
                  linkLabel="Lihat semua dokumen"
                  theme={theme}
                  compact
                />
                <div className={cn('divide-y divide-border overflow-hidden', theme.card)}>
                  {downloads.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'group flex items-center justify-between gap-3 transition-colors',
                        isMinimal ? 'py-2.5' : 'px-3.5 py-2.5 hover:bg-muted/30',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <FileText
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-medium text-foreground group-hover:underline">
                            {doc.title}
                          </span>
                          {doc.category && (
                            <span className="truncate text-[11px] text-muted-foreground">
                              {doc.category}
                            </span>
                          )}
                        </div>
                      </div>
                      <ExternalLink
                        className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
