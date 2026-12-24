import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ChevronDown, Clock, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { ErrorView } from '@/components/error-view';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { buildPublicPageJsonLd, usePageSeo } from '@/lib/seo';
import { siteBase, siteHome } from '@/lib/site-host';

import { getDefaultPublicWebsiteHome, getPublicWebsiteHome } from '../api';
import { PublicPageSkeleton } from '../components/public-page-skeleton';
import { PublicSiteShell } from '../components/public-site-shell';
import { ShareBar } from '../components/share-bar';
import { normalizeImageUrl, type WebsiteEventItem } from '../types';
import { useSiteSlug } from '../use-site-slug';

type CategoryFilter = 'semua' | WebsiteEventItem['category'];

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'akademik', label: 'Akademik' },
  { value: 'kesiswaan', label: 'Kesiswaan' },
  { value: 'libur', label: 'Libur' },
  { value: 'umum', label: 'Umum' },
];

const CATEGORY_BADGE_CLASS: Record<WebsiteEventItem['category'], string> = {
  akademik: 'border-primary/25 bg-primary/8 text-primary',
  kesiswaan: 'border-border bg-muted/50 text-muted-foreground',
  libur: 'border-border bg-muted/50 text-muted-foreground',
  umum: 'border-border bg-muted/50 text-muted-foreground',
};

const CATEGORY_LABELS: Record<WebsiteEventItem['category'], string> = {
  akademik: 'Akademik',
  kesiswaan: 'Kesiswaan',
  libur: 'Libur',
  umum: 'Umum',
};

function parseDateParts(ymd: string): { day: string; month: string; year: string; full: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!match) return { day: '—', month: '', year: '', full: ymd || '—' };
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date).toUpperCase(),
    year: String(date.getFullYear()),
    full: new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date),
  };
}

function EventCard({
  event,
  isPast = false,
}: {
  event: WebsiteEventItem;
  isPast?: boolean;
}) {
  const start = parseDateParts(event.startDate);
  const end = event.endDate && event.endDate !== event.startDate ? parseDateParts(event.endDate) : null;

  return (
    <article
      className={`flex flex-col gap-4 rounded-xl border border-border/75 bg-card p-4 transition-colors sm:flex-row sm:items-start sm:p-5 ${
        isPast ? 'opacity-75' : 'hover:border-foreground/20'
      }`}
    >
      <div
        className={`flex shrink-0 flex-row items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-center sm:w-20 sm:flex-col sm:gap-0.5 sm:px-2 sm:py-3 ${
          isPast
            ? 'border-border/75 bg-muted/60 text-muted-foreground'
            : 'border-t-2 border-border/75 border-t-primary bg-muted/60 text-foreground'
        }`}
      >
        <span className="text-2xl leading-none font-bold tabular-nums sm:text-3xl">{start.day}</span>
        <span className="text-xs font-semibold tracking-wider uppercase">{start.month}</span>
        <span className="text-[11px] font-medium text-muted-foreground">{start.year}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={CATEGORY_BADGE_CLASS[event.category]}>
            {CATEGORY_LABELS[event.category]}
          </Badge>
          {end && (
            <span className="text-xs font-medium text-muted-foreground">
              s.d. {end.full}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold leading-snug text-foreground sm:text-lg">
          {event.title}
        </h3>

        {(event.time || event.location) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground sm:text-sm">
            {event.time && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
                {event.time}
              </span>
            )}
            {event.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
                {event.location}
              </span>
            )}
          </div>
        )}

        {event.description && (
          <p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>
        )}
      </div>
    </article>
  );
}

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const [category, setCategory] = useState<CategoryFilter>('semua');
  const [showPast, setShowPast] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const agendaDesc = data
    ? `Jadwal kegiatan akademik, kesiswaan, dan agenda penting di ${data.school.name}.`
    : undefined;
  const agendaImage = data
    ? data.website.heroImageUrl
      ? normalizeImageUrl(data.website.heroImageUrl)
      : data.school.logoUrl || null
    : null;

  usePageSeo({
    title: data ? `Agenda Kegiatan — ${data.school.name}` : 'Agenda Kegiatan',
    description: agendaDesc,
    imageUrl: agendaImage,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd:
      data && agendaDesc
        ? buildPublicPageJsonLd({
            pageType: 'CollectionPage',
            name: 'Agenda Kegiatan',
            description: agendaDesc,
            schoolName: data.school.name,
            homePath: siteHome(data.school.slug),
            pagePath: `${siteBase(data.school.slug)}/agenda`,
          })
        : null,
  });

  const { upcoming, past } = useMemo(() => {
    const todayYmd = new Date().toLocaleDateString('sv-SE');
    const all = (data?.website.events ?? []).filter((ev) =>
      category === 'semua' ? true : ev.category === category,
    );
    const up: WebsiteEventItem[] = [];
    const old: WebsiteEventItem[] = [];
    for (const ev of all) {
      const compareDate = ev.endDate || ev.startDate;
      if (compareDate >= todayYmd) up.push(ev);
      else old.push(ev);
    }
    up.sort((a, b) => a.startDate.localeCompare(b.startDate));
    old.sort((a, b) => b.startDate.localeCompare(a.startDate));
    return { upcoming: up, past: old };
  }, [data?.website.events, category]);

  if (isLoading) {
    return <PublicPageSkeleton variant="list" />;
  }

  if (error || !data) {
    return <ErrorView code="404" fullScreen />;
  }

  const primary = data.school.primaryColor;

  return (
    <PublicSiteShell
      schoolSlug={data.school.slug}
      schoolName={data.school.name}
      logoUrl={data.school.logoUrl}
      primaryColor={primary}
      accentColor={data.school.accentColor}
      activeNav="agenda"
      website={data.website}
      majors={data.majors}
      activeAcademicYear={data.stats.activeAcademicYear}
      ppdbOpen={data.ppdbOpen}
    >
      <section className="border-b bg-muted/20 py-8 md:py-10">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4">
          <div className="max-w-2xl">
            <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
              Kalender &amp; Kegiatan
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Agenda Kegiatan
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Jadwal kegiatan akademik, kesiswaan, dan agenda penting di {data.school.name}.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to={siteHome(data.school.slug)}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke beranda
            </Link>
          </Button>
        </div>
      </section>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 md:py-10">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_OPTIONS.map((opt) => {
            const active = category === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategory(opt.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground hover:border-foreground/20 hover:text-foreground'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              Agenda Mendatang ({upcoming.length})
            </h2>
          </div>

          {upcoming.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/75 py-14 text-center text-sm text-muted-foreground">
              <p>Belum ada agenda mendatang pada kategori ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {upcoming.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          )}
        </section>

        {past.length > 0 && (
          <section className="flex flex-col gap-4 border-t pt-6">
            <button
              type="button"
              onClick={() => setShowPast((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-border/75 bg-muted/25 px-4 py-3 text-left text-sm font-medium text-foreground transition-colors hover:border-foreground/20"
            >
              <span>Agenda Selesai ({past.length})</span>
              <ChevronDown
                className={`size-4 transition-transform ${showPast ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {showPast && (
              <div className="grid grid-cols-1 gap-3.5">
                {past.map((ev) => (
                  <EventCard key={ev.id} event={ev} isPast />
                ))}
              </div>
            )}
          </section>
        )}

        <ShareBar
          title={`Agenda Kegiatan — ${data.school.name}`}
          label="Bagikan halaman ini:"
          className="border-t pt-5"
        />
      </main>
    </PublicSiteShell>
  );
}
