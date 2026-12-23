import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { ErrorView } from '@/components/error-view';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageSeo } from '@/lib/seo';
import { siteHome } from '@/lib/site-host';

import { getDefaultPublicWebsiteHome, getPublicWebsiteHome } from '../api';
import { PublicSiteShell } from '../components/public-site-shell';
import { RichContent } from '../components/rich-content';
import { useSiteSlug } from '../use-site-slug';

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const { pageSlug = '' } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const page = data?.website.pages?.find((p) => p.slug === pageSlug);

  usePageSeo({
    title: page && data ? `${page.title} — ${data.school.name}` : (data?.school.name ?? 'Halaman'),
    siteName: data?.school.name,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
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
