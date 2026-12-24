import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { ErrorView } from '@/components/error-view';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { buildPublicPageJsonLd, usePageSeo } from '@/lib/seo';
import { siteBase, siteHome } from '@/lib/site-host';

import { getDefaultPublicWebsiteHome, getPublicWebsiteHome } from '../api';
import { PublicPageSkeleton } from '../components/public-page-skeleton';
import { PublicSiteShell } from '../components/public-site-shell';
import { RichContent } from '../components/rich-content';
import { normalizeImageUrl } from '../types';
import { useSiteSlug } from '../use-site-slug';

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const { pageSlug = '' } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const page = data?.website.pages?.find((p) => p.slug === pageSlug);

  const plainExcerpt = page?.content
    ? page.content
        .replace(/<[^>]+>/g, ' ')
        .replace(/[#*_`>[\]()!]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 155)
    : '';
  const pageDesc =
    page && data
      ? plainExcerpt || `Informasi resmi ${page.title} di ${data.school.name}.`
      : data
        ? `Halaman informasi resmi ${data.school.name}.`
        : undefined;
  const pageImage = data
    ? data.website.heroImageUrl
      ? normalizeImageUrl(data.website.heroImageUrl)
      : data.school.logoUrl || null
    : null;

  usePageSeo({
    title: page && data ? `${page.title} — ${data.school.name}` : (data?.school.name ?? 'Halaman'),
    description: pageDesc,
    imageUrl: pageImage,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd:
      page && data && pageDesc
        ? buildPublicPageJsonLd({
            pageType: 'WebPage',
            name: page.title,
            description: pageDesc,
            schoolName: data.school.name,
            homePath: siteHome(data.school.slug),
            pagePath: `${siteBase(data.school.slug)}/p/${page.slug}`,
          })
        : null,
  });

  if (isLoading) {
    return <PublicPageSkeleton variant="article" />;
  }

  if (error || !data || !page) {
    return <ErrorView code="404" fullScreen />;
  }

  return (
    <PublicSiteShell
      schoolSlug={data.school.slug}
      schoolName={data.school.name}
      logoUrl={data.school.logoUrl}
      primaryColor={data.school.primaryColor}
      accentColor={data.school.accentColor}
      activeNav="home"
      website={data.website}
      majors={data.majors}
      activeAcademicYear={data.stats.activeAcademicYear}
      ppdbOpen={data.ppdbOpen}
    >
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-8 md:py-12">
        <div>
          <Button asChild variant="outline" size="sm">
            <Link to={siteHome(data.school.slug)}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke beranda
            </Link>
          </Button>
        </div>
        <Card>
          <CardContent className="flex flex-col gap-5 p-6 sm:p-10">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {page.title}
            </h1>
            <div className="border-t pt-5">
              {page.content.trim() ? (
                <RichContent content={page.content} />
              ) : (
                <p className="text-sm text-muted-foreground">Halaman ini belum memiliki konten.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </PublicSiteShell>
  );
}
