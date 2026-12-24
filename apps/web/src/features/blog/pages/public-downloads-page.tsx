import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, FileText, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { ErrorView } from '@/components/error-view';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { buildPublicPageJsonLd, usePageSeo } from '@/lib/seo';
import { siteBase, siteHome } from '@/lib/site-host';

import { getDefaultPublicWebsiteHome, getPublicWebsiteHome } from '../api';
import { PublicPageSkeleton } from '../components/public-page-skeleton';
import { PublicSiteShell } from '../components/public-site-shell';
import { normalizeImageUrl } from '../types';
import { useSiteSlug } from '../use-site-slug';

function formatPublishedDate(ymd: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!match) return ymd;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function safeDocumentHref(raw: string): string {
  const url = raw.trim();
  if (/^https?:\/\/\S+$/i.test(url)) return url;
  if (url.startsWith('/')) return url;
  return '#';
}

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('semua');

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const downloadsDesc = data
    ? `Unduh formulir, brosur, panduan, dan dokumen resmi ${data.school.name}.`
    : undefined;
  const downloadsImage = data
    ? data.website.heroImageUrl
      ? normalizeImageUrl(data.website.heroImageUrl)
      : data.school.logoUrl || null
    : null;

  usePageSeo({
    title: data ? `Dokumen Unduhan — ${data.school.name}` : 'Dokumen Unduhan',
    description: downloadsDesc,
    imageUrl: downloadsImage,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd:
      data && downloadsDesc
        ? buildPublicPageJsonLd({
            pageType: 'CollectionPage',
            name: 'Dokumen Unduhan',
            description: downloadsDesc,
            schoolName: data.school.name,
            homePath: siteHome(data.school.slug),
            pagePath: `${siteBase(data.school.slug)}/unduhan`,
          })
        : null,
  });

  const allDownloads = useMemo(() => data?.website.downloads ?? [], [data?.website.downloads]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const d of allDownloads) {
      const c = d.category.trim();
      if (c) set.add(c);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allDownloads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allDownloads
      .filter((d) => (category === 'semua' ? true : d.category.trim() === category))
      .filter((d) => {
        if (!q) return true;
        return (
          d.title.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
  }, [allDownloads, category, search]);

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
      activeNav="unduhan"
      website={data.website}
      majors={data.majors}
      activeAcademicYear={data.stats.activeAcademicYear}
      ppdbOpen={data.ppdbOpen}
    >
      <section className="border-b bg-muted/20 py-8 md:py-10">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-4">
          <div className="max-w-2xl">
            <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
              Pusat Dokumen Resmi
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Dokumen Unduhan
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Formulir, brosur, panduan, dan dokumen resmi {data.school.name}.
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

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 md:py-10">
        {allDownloads.length > 0 && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari dokumen..."
                className="pl-9"
                aria-label="Cari dokumen"
              />
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCategory('semua')}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    category === 'semua'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground hover:border-foreground/20 hover:text-foreground'
                  }`}
                >
                  Semua
                </button>
                {categories.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-muted-foreground hover:border-foreground/20 hover:text-foreground'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/75 py-16 text-center text-sm text-muted-foreground">
            <p>
              {allDownloads.length === 0
                ? 'Belum ada dokumen unduhan yang dipublikasikan.'
                : 'Tidak ada dokumen yang sesuai dengan filter atau pencarian.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((doc) => {
              const href = safeDocumentHref(doc.url);
              return (
                <article
                  key={doc.id}
                  className="flex flex-col gap-4 rounded-xl border border-border/75 bg-card p-5 transition-colors hover:border-foreground/20 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border/75 bg-primary/8 text-primary">
                      <FileText className="size-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {doc.category && (
                          <Badge
                            variant="outline"
                            className="border-border bg-muted/50 text-xs font-medium text-muted-foreground"
                          >
                            {doc.category}
                          </Badge>
                        )}
                        {doc.publishedDate && (
                          <span className="text-xs text-muted-foreground">
                            {formatPublishedDate(doc.publishedDate)}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1.5 text-base leading-snug font-semibold text-foreground">
                        {doc.title}
                      </h2>
                      {doc.description && (
                        <p className="mt-1 text-sm text-muted-foreground">{doc.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Button asChild size="sm" className="w-full sm:w-auto">
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="size-4" aria-hidden="true" />
                        Unduh / Buka
                      </a>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </PublicSiteShell>
  );
}
