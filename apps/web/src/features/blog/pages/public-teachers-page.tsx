import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Search } from 'lucide-react';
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

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const teachersDesc = data
    ? `Daftar pendidik dan tenaga kependidikan ${data.school.name}.`
    : undefined;
  const teachersImage = data
    ? data.website.heroImageUrl
      ? normalizeImageUrl(data.website.heroImageUrl)
      : data.school.logoUrl || null
    : null;

  usePageSeo({
    title: data ? `Direktori PTK — ${data.school.name}` : 'Direktori PTK',
    description: teachersDesc,
    imageUrl: teachersImage,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd:
      data && teachersDesc
        ? buildPublicPageJsonLd({
            pageType: 'CollectionPage',
            name: 'Direktori PTK',
            description: teachersDesc,
            schoolName: data.school.name,
            homePath: siteHome(data.school.slug),
            pagePath: `${siteBase(data.school.slug)}/guru`,
          })
        : null,
  });

  const teachers = useMemo(() => {
    const enabled = data?.website.showTeachersPublic !== false;
    if (!enabled) return [];
    const list = data?.publicTeachers ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.roleTitle.toLowerCase().includes(q) ||
        (t.employmentType ?? '').toLowerCase().includes(q),
    );
  }, [data?.website.showTeachersPublic, data?.publicTeachers, search]);

  if (isLoading) {
    return <PublicPageSkeleton variant="grid" />;
  }

  if (error || !data) {
    return <ErrorView code="404" fullScreen />;
  }

  const primary = data.school.primaryColor;
  const isDisabled = data.website.showTeachersPublic === false;

  return (
    <PublicSiteShell
      schoolSlug={data.school.slug}
      schoolName={data.school.name}
      logoUrl={data.school.logoUrl}
      primaryColor={primary}
      accentColor={data.school.accentColor}
      activeNav="guru"
      website={data.website}
      majors={data.majors}
      activeAcademicYear={data.stats.activeAcademicYear}
      ppdbOpen={data.ppdbOpen}
    >
      <section className="border-b bg-muted/20 py-8 md:py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4">
          <div className="max-w-2xl">
            <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-primary">
              Pendidik &amp; Tenaga Kependidikan
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Direktori PTK
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Mengenal jajaran pendidik dan tenaga kependidikan {data.school.name}.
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
        {!isDisabled && (data.publicTeachers?.length ?? 0) > 0 && (
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, jabatan, atau status..."
              className="pl-9"
              aria-label="Cari PTK"
            />
          </div>
        )}

        {isDisabled || teachers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/75 py-16 text-center text-sm text-muted-foreground">
            <p>
              {isDisabled
                ? 'Direktori PTK saat ini tidak ditampilkan untuk publik.'
                : search.trim()
                  ? 'Tidak ada PTK yang sesuai dengan kata kunci pencarian.'
                  : 'Data PTK belum dipublikasikan.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {teachers.map((teacher) => {
              const photo = normalizeImageUrl(teacher.photoUrl);
              return (
                <article
                  key={teacher.id}
                  className="flex flex-col items-center rounded-xl border border-border/75 bg-card p-6 text-center transition-colors hover:border-foreground/20"
                >
                  {photo ? (
                    <img
                      src={photo}
                      alt={teacher.name}
                      loading="lazy"
                      className="size-24 rounded-full border border-border/75 object-cover"
                    />
                  ) : (
                    <div className="flex size-24 items-center justify-center rounded-full border border-border/75 bg-primary/8 text-2xl font-bold text-primary">
                      {getInitials(teacher.name)}
                    </div>
                  )}

                  <h2 className="mt-4 text-base leading-snug font-semibold text-foreground">
                    {teacher.name}
                  </h2>

                  {teacher.roleTitle && (
                    <Badge
                      variant="outline"
                      className="mt-2 border-primary/25 bg-primary/8 font-medium text-primary"
                    >
                      {teacher.roleTitle}
                    </Badge>
                  )}

                  {teacher.employmentType && (
                    <span className="mt-2 text-xs text-muted-foreground">
                      {teacher.employmentType}
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </PublicSiteShell>
  );
}
