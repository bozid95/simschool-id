import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { lazy, Suspense } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

import { Reveal } from '../home-layouts/motion';
import { getMotionPreset } from '../home-layouts/motion-utils';
import type { WebsiteLayoutPreset } from '../types';
import { THEME_STYLES } from './home-community-showcase-utils';

const SchoolLocationMap = lazy(() =>
  import('@/components/location-map').then((m) => ({ default: m.SchoolLocationMap })),
);

export function SchoolLocationSection({
  schoolName,
  address,
  latitude,
  longitude,
  preset = 'classic',
  surfaceClass = 'bg-muted/45',
}: {
  schoolName: string;
  address: string;
  latitude: number | null | undefined;
  longitude: number | null | undefined;
  preset?: WebsiteLayoutPreset;
  surfaceClass?: string;
}) {
  if (latitude == null || longitude == null) return null;
  const coords = `${latitude},${longitude}`;
  const theme = THEME_STYLES[preset] ?? THEME_STYLES.classic;
  const motionVariant = getMotionPreset(preset);
  const isSharp =
    preset === 'vocational' || preset === 'prestige' || preset === 'portal' || preset === 'minimal';
  const isCentered = preset === 'prestige' || preset === 'madrasah';
  const mapRadius = isSharp ? 'rounded-none' : 'rounded-xl';

  return (
    <section
      aria-labelledby="school-location-title"
      className={cn('border-t border-border/80 py-10 md:py-12', surfaceClass)}
    >
      <Reveal variant={motionVariant}>
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
          <div className={cn('flex flex-col gap-1.5', isCentered ? 'text-center' : 'text-left')}>
            <span
              className={cn('text-xs font-semibold tracking-[0.14em] uppercase', theme.eyebrow)}
            >
              Lokasi &amp; Akses
            </span>
            <h2
              id="school-location-title"
              className={cn('text-2xl text-foreground sm:text-3xl', theme.heading)}
            >
              Lokasi Sekolah
            </h2>
            {address && (
              <p
                className={cn(
                  'mt-0.5 flex max-w-2xl items-start gap-2 text-sm text-muted-foreground',
                  isCentered && 'mx-auto justify-center',
                )}
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{address}</span>
              </p>
            )}
          </div>
          <Suspense fallback={<Skeleton className={cn('h-80 w-full', mapRadius)} />}>
            <SchoolLocationMap
              point={{ latitude, longitude }}
              title={schoolName}
              className={cn('h-80 shadow-sm md:h-112', mapRadius)}
              actions={
                <>
                  <Button asChild size="sm" className={cn('shadow-md', theme.radius)}>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${coords}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation className="size-4" aria-hidden="true" />
                      Petunjuk Arah
                    </a>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className={cn('bg-background shadow-md', theme.radius)}
                  >
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="size-4" aria-hidden="true" />
                      OpenStreetMap
                    </a>
                  </Button>
                </>
              }
            />
          </Suspense>
        </div>
      </Reveal>
    </section>
  );
}
