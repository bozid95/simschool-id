import { Clock, ExternalLink, FileText, MapPin } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import { Reveal } from '../home-layouts/motion';
import { getMotionPreset } from '../home-layouts/motion-utils';
import { createBandPicker } from '../home-layouts/utils';
import { normalizeImageUrl, type PublicWebsiteHome, type WebsiteLayoutPreset } from '../types';
import { GalleryLightbox } from './gallery-lightbox';
import { SectionHeader } from './home-community-showcase-helpers';
import { TelegramGalleryMosaic } from './telegram-gallery-mosaic';
import {
  getInitials,
  LEVEL_BADGE_CLASS,
  LEVEL_LABELS,
  parseDateParts,
  pickUpcomingEvents,
  THEME_STYLES,
} from './home-community-showcase-utils';

export function HomeCommunityShowcase({
  data,
  base,
  preset = 'classic',
  startTone = 'tinted',
}: {
  data: PublicWebsiteHome;
  base: string;
  preset?: WebsiteLayoutPreset;
  startTone?: 'light' | 'tinted';
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const { website } = data;
  const theme = THEME_STYLES[preset] ?? THEME_STYLES.classic;
  const motionVariant = getMotionPreset(preset);
  const bands = createBandPicker(theme.bandA, theme.bandB, startTone);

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

  const galleryPhotos = (website.albums ?? []).flatMap((album) =>
    (album.photos ?? [])
      .map((photo) => ({
        url: normalizeImageUrl(photo.url),
        alt: photo.caption || album.title,
        caption: photo.caption,
        album: album.title,
      }))
      .filter((p) => p.url.length > 0),
  );
  const downloads = (website.downloads ?? []).filter((d) => !!d.url?.trim()).slice(0, 3);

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
          className={cn('border-t border-border/80 py-10 md:py-12', bands.next())}
        >
          <Reveal variant={motionVariant}>
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 lg:grid-cols-12">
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
                      'grid grid-cols-1 gap-3 sm:grid-cols-2',
                      events.length === 0 && 'lg:grid-cols-4',
                    )}
                  >
                    {achievements.map((item) => {
                      const photo = normalizeImageUrl(item.photoUrl);
                      return (
                        <article
                          key={item.id}
                          className={cn(
                            photo
                              ? 'flex flex-row items-center gap-3 p-3 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0'
                              : 'flex flex-col p-3.5 sm:p-0',
                            'overflow-hidden',
                            theme.card,
                          )}
                        >
                          {photo && (
                            <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-border/80 bg-muted/40 sm:h-28 sm:w-full sm:rounded-none sm:border-0 sm:border-b">
                              <img
                                src={photo}
                                alt={item.title}
                                loading="lazy"
                                decoding="async"
                                className="size-full object-cover"
                              />
                            </div>
                          )}
                          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <Badge
                                variant="outline"
                                className={cn(
                                  'px-1.5 py-0 text-xs font-medium',
                                  theme.radius,
                                  LEVEL_BADGE_CLASS[item.level] ?? LEVEL_BADGE_CLASS.sekolah,
                                )}
                              >
                                {LEVEL_LABELS[item.level] ?? item.level}
                              </Badge>
                              {item.year && (
                                <span className="text-xs font-medium text-muted-foreground tabular-nums">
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
                          className="flex items-start gap-3 p-3.5 transition-colors hover:bg-muted/30 sm:gap-3.5 sm:p-4"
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
                            <span className="mt-0.5 text-xs font-bold tracking-wider uppercase">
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
          </Reveal>
        </section>
      )}

      {hasBand2 && (
        <section
          aria-label="Ekstrakurikuler dan Tenaga Pendidik"
          className={cn('border-t border-border/80 py-10 md:py-12', bands.next())}
        >
          <Reveal variant={motionVariant}>
            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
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
                          className={cn('flex items-start gap-3 p-3.5 sm:p-4', theme.card)}
                        >
                          <div
                            className={cn(
                              'flex size-11 shrink-0 items-center justify-center overflow-hidden border border-border/90',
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
                                  'shrink-0 px-1.5 py-0 text-xs font-medium',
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
                            'flex flex-col items-center gap-2.5 p-3.5 text-center',
                            theme.card,
                          )}
                        >
                          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-muted/30">
                            {photo ? (
                              <img
                                src={photo}
                                alt={teacher.name}
                                loading="lazy"
                                decoding="async"
                                className="size-full object-cover object-top transition-transform duration-300 hover:scale-[1.04]"
                              />
                            ) : (
                              <div className="flex size-full items-center justify-center bg-primary/8 text-sm font-bold text-primary">
                                {getInitials(teacher.name)}
                              </div>
                            )}
                          </div>
                          <div className="flex w-full flex-col gap-0.5">
                            <h3 className="line-clamp-2 text-xs leading-snug font-semibold text-foreground">
                              {teacher.name}
                            </h3>
                            {teacher.roleTitle && (
                              <p className="line-clamp-1 text-xs text-muted-foreground">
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
          </Reveal>
        </section>
      )}

      {hasBand3 && (
        <section
          aria-label="Galeri dan Dokumen Unduhan"
          className={cn('border-t border-border/80 py-10 md:py-12', bands.next())}
        >
          <Reveal variant={motionVariant}>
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
                  <TelegramGalleryMosaic
                    photos={galleryPhotos}
                    radiusClass={theme.radius}
                    onSelect={setLightboxIdx}
                  />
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
                        className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/30"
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
                              <span className="truncate text-xs text-muted-foreground">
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
          </Reveal>
        </section>
      )}
      <GalleryLightbox
        items={galleryPhotos}
        activeIndex={lightboxIdx}
        onIndexChange={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
      />
    </>
  );
}
