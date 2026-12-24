import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Clock } from 'lucide-react';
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
import { normalizeImageUrl } from '../types';
import { useSiteSlug } from '../use-site-slug';

type EkskulFilter = 'semua' | 'wajib' | 'pilihan';

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);
  if (parts.length === 0) return name.slice(0, 2).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const [filter, setFilter] = useState<EkskulFilter>('semua');

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const ekskulDesc = data
    ? `Daftar kegiatan ekstrakurikuler pengembangan bakat, minat, dan karakter di ${data.school.name}.`
    : undefined;
  const ekskulImage = data
    ? data.website.heroImageUrl
      ? normalizeImageUrl(data.website.heroImageUrl)
      : data.school.logoUrl || null
    : null;

  usePageSeo({
    title: data ? `Ekstrakurikuler — ${data.school.name}` : 'Ekstrakurikuler',
    description: ekskulDesc,
    imageUrl: ekskulImage,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd:
      data && ekskulDesc
        ? buildPublicPageJsonLd({
            pageType: 'CollectionPage',
            name: 'Ekstrakurikuler',
            description: ekskulDesc,
            schoolName: data.school.name,
            homePath: siteHome(data.school.slug),
            pagePath: `${siteBase(data.school.slug)}/ekskul`,
          })
        : null,
  });

  const items = useMemo(() => {
    if (data?.website.showExtracurricularsPublic === false) return [];
    const list = data?.publicExtracurriculars ?? [];
    if (filter === 'wajib') return list.filter((x) => x.isMandatory);
    if (filter === 'pilihan') return list.filter((x) => !x.isMandatory);
    return list;
  }, [data?.website.showExtracurricularsPublic, data?.publicExtracurriculars, filter]);

  if (isLoading) {
    return <PublicPageSkeleton variant="grid" />;
  }

  if (error || !data) {
    return <ErrorView code="404" fullScreen />;
  }

  const primary = data.school.primaryColor;
  const accent = data.school.accentColor;
  const isDisabled = data.website.showExtracurricularsPublic === false;

  return (
    <PublicSiteShell
      schoolSlug={data.school.slug}
      schoolName={data.school.name}
      logoUrl={data.school.logoUrl}
      primaryColor={primary}
      accentColor={accent}
      activeNav="ekskul"
      website={data.website}
      majors={data.majors}
      activeAcademicYear={data.stats.activeAcademicYear}
      ppdbOpen={data.ppdbOpen}
    >
      <section className="border-b bg-muted/20 py-8 md:py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4">
          <div className="max-w-2xl">
            <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
              Minat &amp; Bakat Siswa
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Ekstrakurikuler
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Wadah pengembangan bakat, minat, kepemimpinan, dan karakter di {data.school.name}.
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
        {!isDisabled && (data.publicExtracurriculars?.length ?? 0) > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { value: 'semua', label: 'Semua' },
                { value: 'wajib', label: 'Wajib' },
                { value: 'pilihan', label: 'Pilihan' },
              ] as const
            ).map((opt) => {
              const active = filter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFilter(opt.value)}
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
        )}

        {isDisabled || items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/75 py-16 text-center text-sm text-muted-foreground">
            <p>
              {isDisabled
                ? 'Daftar ekstrakurikuler saat ini tidak ditampilkan untuk publik.'
                : 'Belum ada kegiatan ekstrakurikuler pada filter ini.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const photo = normalizeImageUrl(item.photoUrl);
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border/75 bg-card transition-colors hover:border-foreground/20"
                >
                  <div className="relative aspect-16/10 overflow-hidden border-b border-border/75 bg-muted/40">
                    {photo ? (
                      <img
                        src={photo}
                        alt={item.name}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-primary/8">
                        <span className="text-3xl font-bold tracking-wider uppercase text-primary/70">
                          {getInitials(item.name)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base leading-snug font-semibold text-foreground sm:text-lg">
                        {item.name}
                      </h2>
                      <Badge
                        variant="outline"
                        className={
                          item.isMandatory
                            ? 'shrink-0 border-primary/25 bg-primary/8 font-medium text-primary'
                            : 'shrink-0 border-border bg-muted/50 font-medium text-muted-foreground'
                        }
                      >
                        {item.isMandatory ? 'Wajib' : 'Pilihan'}
                      </Badge>
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs text-muted-foreground sm:text-sm">
                      {item.coachName && <span>Pembina: {item.coachName}</span>}
                      {item.schedule && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
                          {item.schedule}
                        </span>
                      )}
                    </div>

                    {item.description && (
                      <p className="mt-auto text-sm leading-relaxed text-muted-foreground">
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
          title={`Ekstrakurikuler — ${data.school.name}`}
          label="Bagikan halaman ini:"
          className="border-t pt-5"
        />
      </main>
    </PublicSiteShell>
  );
}
