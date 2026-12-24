import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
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
import { normalizeImageUrl, type WebsiteAchievementItem } from '../types';
import { useSiteSlug } from '../use-site-slug';

type LevelFilter = 'semua' | WebsiteAchievementItem['level'];

const LEVEL_OPTIONS: { value: LevelFilter; label: string }[] = [
  { value: 'semua', label: 'Semua' },
  { value: 'internasional', label: 'Internasional' },
  { value: 'nasional', label: 'Nasional' },
  { value: 'provinsi', label: 'Provinsi' },
  { value: 'kabupaten', label: 'Kabupaten' },
  { value: 'kecamatan', label: 'Kecamatan' },
  { value: 'sekolah', label: 'Sekolah' },
];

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

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const [level, setLevel] = useState<LevelFilter>('semua');

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const achievementsDesc = data
    ? `Rekam jejak prestasi dan penghargaan siswa, tim, serta pendidik ${data.school.name}.`
    : undefined;
  const achievementsImage = data
    ? data.website.heroImageUrl
      ? normalizeImageUrl(data.website.heroImageUrl)
      : data.school.logoUrl || null
    : null;

  usePageSeo({
    title: data ? `Prestasi — ${data.school.name}` : 'Prestasi',
    description: achievementsDesc,
    imageUrl: achievementsImage,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd:
      data && achievementsDesc
        ? buildPublicPageJsonLd({
            pageType: 'CollectionPage',
            name: 'Prestasi & Penghargaan',
            description: achievementsDesc,
            schoolName: data.school.name,
            homePath: siteHome(data.school.slug),
            pagePath: `${siteBase(data.school.slug)}/prestasi`,
          })
        : null,
  });

  const achievements = useMemo(() => {
    const list = data?.website.achievements ?? [];
    const filtered = level === 'semua' ? list : list.filter((a) => a.level === level);
    return [...filtered].sort((a, b) => (b.year || '').localeCompare(a.year || ''));
  }, [data?.website.achievements, level]);

  if (isLoading) {
    return <PublicPageSkeleton variant="grid" />;
  }

  if (error || !data) {
    return <ErrorView code="404" fullScreen />;
  }

  const primary = data.school.primaryColor;
  const accent = data.school.accentColor;

  return (
    <PublicSiteShell
      schoolSlug={data.school.slug}
      schoolName={data.school.name}
      logoUrl={data.school.logoUrl}
      primaryColor={primary}
      accentColor={accent}
      activeNav="prestasi"
      website={data.website}
      majors={data.majors}
      activeAcademicYear={data.stats.activeAcademicYear}
      ppdbOpen={data.ppdbOpen}
    >
      <section className="border-b bg-muted/20 py-8 md:py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4">
          <div className="max-w-2xl">
            <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
              Rekam Jejak Keberhasilan
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Prestasi &amp; Penghargaan
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Apresiasi atas capaian siswa, tim, dan pendidik {data.school.name}.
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

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 md:py-10">
        <div className="flex flex-wrap items-center gap-2">
          {LEVEL_OPTIONS.map((opt) => {
            const active = level === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setLevel(opt.value)}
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

        {achievements.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/75 py-16 text-center text-sm text-muted-foreground">
            <p>Belum ada data prestasi pada tingkat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((item) => {
              const photo = normalizeImageUrl(item.photoUrl);
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border/75 bg-card transition-colors hover:border-foreground/20"
                >
                  {photo && (
                    <div className="relative aspect-16/10 overflow-hidden border-b border-border/75 bg-muted/40">
                      <img
                        src={photo}
                        alt={item.title}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col gap-2.5 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={LEVEL_BADGE_CLASS[item.level]}>
                          {LEVEL_LABELS[item.level]}
                        </Badge>
                        {item.category && (
                          <Badge
                            variant="outline"
                            className="border-border bg-muted/50 font-normal text-muted-foreground"
                          >
                            {item.category}
                          </Badge>
                        )}
                      </div>
                      {item.year && (
                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                          {item.year}
                        </span>
                      )}
                    </div>

                    <h2 className="text-base leading-snug font-semibold text-foreground sm:text-lg">
                      {item.title}
                    </h2>

                    {item.studentOrTeam && (
                      <span className="text-sm font-medium text-foreground/80">
                        {item.studentOrTeam}
                      </span>
                    )}

                    {item.description && (
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <ShareBar
          title={`Prestasi & Penghargaan — ${data.school.name}`}
          label="Bagikan halaman ini:"
          className="border-t pt-5"
        />
      </main>
    </PublicSiteShell>
  );
}
