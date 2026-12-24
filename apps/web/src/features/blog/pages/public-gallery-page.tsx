import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Images, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { ErrorView } from '@/components/error-view';
import { Button } from '@/components/ui/button';
import { buildPublicPageJsonLd, usePageSeo } from '@/lib/seo';
import { siteBase, siteHome } from '@/lib/site-host';

import { getDefaultPublicWebsiteHome, getPublicWebsiteHome } from '../api';
import { PublicPageSkeleton } from '../components/public-page-skeleton';
import { PublicSiteShell } from '../components/public-site-shell';
import { normalizeImageUrl } from '../types';
import { useSiteSlug } from '../use-site-slug';

export function Component() {
  const schoolSlug = useSiteSlug() || undefined;
  const [lightbox, setLightbox] = useState<{ url: string; caption: string; album: string } | null>(
    null,
  );

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
  });

  const galleryDesc = data
    ? `Dokumentasi foto kegiatan dan momen penting di ${data.school.name}.`
    : undefined;
  const galleryImage = data
    ? data.website.heroImageUrl
      ? normalizeImageUrl(data.website.heroImageUrl)
      : data.school.logoUrl || null
    : null;

  usePageSeo({
    title: data ? `Galeri Foto — ${data.school.name}` : 'Galeri Foto',
    description: galleryDesc,
    imageUrl: galleryImage,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd:
      data && galleryDesc
        ? buildPublicPageJsonLd({
            pageType: 'CollectionPage',
            name: 'Galeri Kegiatan',
            description: galleryDesc,
            schoolName: data.school.name,
            homePath: siteHome(data.school.slug),
            pagePath: `${siteBase(data.school.slug)}/galeri`,
          })
        : null,
  });

  if (isLoading) {
    return <PublicPageSkeleton variant="grid" />;
  }

  if (error || !data) {
    return <ErrorView code="404" fullScreen />;
  }

  const albums = data.website.albums ?? [];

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
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              Galeri Kegiatan
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Dokumentasi foto kegiatan {data.school.name}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to={siteHome(data.school.slug)}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke beranda
            </Link>
          </Button>
        </div>

        {albums.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center text-sm text-muted-foreground">
            <Images className="size-10 opacity-40" aria-hidden="true" />
            <p>Belum ada album foto yang dipublikasikan.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            {albums.map((album) => (
              <section key={album.id} className="flex flex-col gap-4">
                <div className="border-b pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-foreground">{album.title}</h2>
                    {album.date && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="size-3.5" aria-hidden="true" />
                        {album.date}
                      </span>
                    )}
                  </div>
                  {album.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{album.description}</p>
                  )}
                </div>

                {album.photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {album.photos.map((photo, idx) => {
                      const src = normalizeImageUrl(photo.url);
                      return (
                        <button
                          key={`${photo.url}-${idx}`}
                          type="button"
                          onClick={() =>
                            setLightbox({
                              url: src,
                              caption: photo.caption,
                              album: album.title,
                            })
                          }
                          className="group relative aspect-4/3 overflow-hidden rounded-xl border bg-muted/30 text-left"
                        >
                          <img
                            src={src}
                            alt={photo.caption || album.title}
                            loading="lazy"
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          {photo.caption && (
                            <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent px-2.5 py-2 text-xs text-white opacity-95">
                              {photo.caption}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </main>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-xl bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              type="button"
              size="icon"
              variant="secondary"
              aria-label="Tutup pratinjau"
              className="absolute top-3 right-3 z-10 rounded-full"
              onClick={() => setLightbox(null)}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
            <img
              src={lightbox.url}
              alt={lightbox.caption || lightbox.album}
              className="max-h-[80vh] w-auto object-contain"
            />
            {(lightbox.caption || lightbox.album) && (
              <div className="bg-black/90 px-4 py-3 text-sm text-white">
                <div className="font-semibold">{lightbox.album}</div>
                {lightbox.caption && (
                  <div className="mt-0.5 text-xs text-white/80">{lightbox.caption}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </PublicSiteShell>
  );
}
