import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { HeroImageSlideshow } from '../components/hero-image-slideshow';
import { resolveHeroSlides } from '../components/hero-image-slideshow-utils';
import { leaderTitle } from '../site-terms';
import { AnimatedCounter, HERO_MEDIA_MOTION_CLASS, Reveal } from './motion';
import { CoverImage, Paragraphs, PostMeta, PrincipalPhoto } from './shared';
import {
  blogHref,
  buildStats,
  createBandPicker,
  hasPrincipal,
  hasVisionMission,
  postHref,
  ppdbHref,
  STAT_COLS,
  THEME_SURFACES,
  type HomeLayoutProps,
} from './utils';

const TINTS = [
  {
    card: 'border border-primary/25 bg-primary/[0.07] shadow-xs',
    ink: 'text-primary',
    solid: 'bg-primary text-primary-foreground',
  },
  {
    card: 'border border-amber-300/80 bg-amber-100/70 shadow-xs',
    ink: 'text-amber-900',
    solid: 'bg-amber-500 text-white',
  },
  {
    card: 'border border-border bg-card shadow-xs',
    ink: 'text-primary',
    solid: 'bg-primary text-primary-foreground',
  },
];
const tint = (i: number) => TINTS[i % TINTS.length];

function Heading({ kicker, title, center }: { kicker: string; title: string; center?: boolean }) {
  return (
    <div className={center ? 'text-center' : ''}>
      <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
        {kicker}
      </span>
      <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-balance text-foreground sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

export function PlayfulHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const surface = THEME_SURFACES.playful;
  const bands = createBandPicker(surface.light, surface.tinted, 'tinted');

  return (
    <div className="bg-background text-foreground">
      <section id="beranda" className="relative">
        <div className="relative h-56 w-full overflow-hidden bg-primary sm:h-72 md:h-[380px] lg:h-[440px]">
          {heroSlides.length > 0 ? (
            <HeroImageSlideshow
              slides={heroSlides}
              alt={heroTitle}
              variant="framed"
              className="size-full"
              imageClassName={`size-full object-cover ${HERO_MEDIA_MOTION_CLASS}`}
              controlsClassName="bottom-20 sm:bottom-24"
            />
          ) : (
            <div className="size-full bg-linear-to-r from-primary via-primary/90 to-amber-500" />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto -mt-16 max-w-4xl px-4 sm:-mt-20">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200/80 bg-card p-5 text-center shadow-xl sm:p-6">
            <Reveal
              variant="spring"
              immediate
              delay={0}
              className="flex flex-col items-center gap-4"
            >
              <h1 className="max-w-3xl text-[clamp(1.875rem,6vw,3.1rem)] leading-[1.1] font-extrabold tracking-tight text-balance text-foreground">
                {heroTitle}
              </h1>
            </Reveal>
            <Reveal
              variant="spring"
              immediate
              delay={120}
              className="flex flex-col items-center gap-4"
            >
              {website.heroSubtitle && (
                <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {website.heroSubtitle}
                </p>
              )}
              <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row sm:flex-wrap">
                {data.ppdbOpen && (
                  <Button asChild size="lg" className="h-12 rounded-xl px-7 text-base font-bold">
                    <Link to={ppdbHref(school.slug)}>Daftar Sekarang</Link>
                  </Button>
                )}
                <Button
                  asChild
                  size="lg"
                  variant={data.ppdbOpen ? 'outline' : 'default'}
                  className={
                    data.ppdbOpen
                      ? 'h-12 rounded-xl border-border/75 bg-card px-7 text-base font-bold text-foreground hover:bg-muted/50'
                      : 'h-12 rounded-xl px-7 text-base font-bold'
                  }
                >
                  <Link to={blogHref(school.slug)}>Kabar {terms.unit}</Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {statItems.length > 0 && (
        <section
          aria-label={`Data ${terms.unit.toLowerCase()}`}
          className="w-full bg-background py-8"
        >
          <div className="mx-auto max-w-6xl px-4">
            <dl className={`grid grid-cols-2 gap-3 ${STAT_COLS[statItems.length]}`}>
              {statItems.map((item, idx) => (
                <div
                  key={item.key}
                  className={`flex flex-col-reverse items-center gap-1 rounded-2xl px-4 py-5 text-center ${tint(idx).card}`}
                >
                  <dt className={`text-sm font-bold ${tint(idx).ink}`}>{item.label}</dt>
                  <dd className="text-3xl font-extrabold text-foreground tabular-nums">
                    <AnimatedCounter value={item.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <main className="flex w-full flex-1 flex-col">
        {hasPrincipal(data) && (
          <section
            id="sambutan"
            className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="spring">
              <div className="mx-auto max-w-6xl px-4">
                <div className="rounded-2xl border border-amber-300/80 bg-card p-4 shadow-xs sm:p-6">
                  <div className="grid grid-cols-1 items-start gap-5 sm:gap-6 md:grid-cols-3">
                    <div className="flex flex-col items-center gap-3 text-center">
                      <PrincipalPhoto
                        url={website.principalPhotoUrl}
                        name={website.principalName || leader}
                        className="aspect-4/5 w-36 shrink-0 rounded-2xl border-4 border-primary/15 sm:w-44 md:w-52"
                      />
                      <div>
                        <div className="font-extrabold text-foreground">
                          {website.principalName || leader}
                        </div>
                        <div className="text-sm text-muted-foreground">{leader}</div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-4 md:col-span-2">
                      <Heading
                        kicker={`Sambutan ${leader}`}
                        title={`Selamat datang di ${school.name}`}
                      />
                      {website.principalMessage && (
                        <Paragraphs
                          text={website.principalMessage}
                          className="text-base leading-relaxed text-muted-foreground"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>
        )}

        {hasVisionMission(data) && (
          <section
            id="visi-misi"
            className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="spring">
              <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
                <Heading kicker="Cita-cita Kami" title={`Visi & Misi ${terms.unit}`} center />
                {website.vision && (
                  <div className="mx-auto max-w-3xl rounded-2xl bg-primary p-5 text-center text-primary-foreground sm:p-6">
                    <div className="text-sm font-extrabold text-amber-300">Visi</div>
                    <p className="mt-2 text-xl leading-relaxed font-bold text-pretty sm:text-2xl">
                      {website.vision}
                    </p>
                  </div>
                )}
                {website.missions.length > 0 && (
                  <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {website.missions.map((m, idx) => (
                      <li
                        key={idx}
                        className={`flex items-start gap-4 rounded-2xl p-5 ${tint(idx).card}`}
                      >
                        <span
                          className={`flex size-10 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ${tint(idx).solid}`}
                        >
                          {idx + 1}
                        </span>
                        <span className="min-w-0 pt-1.5 leading-relaxed wrap-break-word text-foreground/85">
                          {m}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </Reveal>
          </section>
        )}

        {highlights.length > 0 && (
          <section
            className={`w-full border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="spring">
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <Heading kicker="Keunggulan" title={`Kenapa ${school.name}?`} center />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {highlights.map((h, idx) => (
                    <div
                      key={`${h.title}-${idx}`}
                      className={`flex items-start gap-3 rounded-2xl p-3.5 sm:flex-col sm:gap-2.5 sm:p-4 ${tint(idx).card}`}
                    >
                      <span
                        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold tabular-nums ${tint(idx).solid}`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-extrabold text-foreground">{h.title}</h3>
                        {h.description && (
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {h.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </section>
        )}

        {majors.length > 0 && (
          <section
            id="program"
            className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="spring">
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <Heading kicker={terms.program} title={terms.program} center />
                <p className="mx-auto -mt-3 max-w-xl text-center text-sm text-muted-foreground">
                  {terms.programDescription}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {majors.map((major, idx) => (
                    <article
                      key={major.code}
                      className="flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0 motion-safe:hover:-translate-y-1"
                    >
                      <CoverImage
                        src={major.imageUrl}
                        alt={major.name}
                        className="size-20 shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-full sm:rounded-none"
                        fallback={
                          <div
                            className={`flex size-full items-center justify-center ${tint(idx).card}`}
                          >
                            <span className={`text-lg font-extrabold sm:text-2xl ${tint(idx).ink}`}>
                              {major.code}
                            </span>
                          </div>
                        }
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:p-4">
                        <h3 className="text-sm font-extrabold text-foreground sm:text-base">
                          {major.name}
                        </h3>
                        {major.summary && (
                          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:line-clamp-3 sm:text-sm">
                            {major.summary}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </Reveal>
          </section>
        )}

        <section
          id="berita"
          className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
        >
          <Reveal variant="spring">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
                <Heading kicker="Kabar Terbaru" title="Cerita & Kegiatan" />
                <Button
                  asChild
                  variant="outline"
                  className="h-11 rounded-xl border-border/75 bg-card font-bold"
                >
                  <Link to={blogHref(school.slug)}>
                    Lihat semua
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
              {latestPosts.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-amber-300 py-10 text-center text-sm text-muted-foreground">
                  Belum ada berita yang dipublikasikan.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {latestPosts.slice(0, 6).map((post, idx) => (
                    <article
                      key={post.id}
                      className="group flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                    >
                      <CoverImage
                        src={post.coverImageUrl}
                        alt={post.title}
                        className={`size-24 shrink-0 overflow-hidden rounded-lg sm:h-36 sm:w-full sm:rounded-none ${tint(idx).card}`}
                        imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:p-4">
                        <PostMeta post={post} className={tint(idx).ink} />
                        <h3 className="line-clamp-2 text-sm leading-snug font-extrabold text-foreground sm:text-base">
                          <Link
                            to={postHref(school.slug, post.slug)}
                            className="hover:text-primary hover:underline"
                          >
                            {post.title}
                          </Link>
                        </h3>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </section>
      </main>

      {data.ppdbOpen && (
        <section
          className={`w-full border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
        >
          <Reveal variant="spring">
            <div className="mx-auto max-w-6xl px-4">
              <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-5 py-6 text-primary-foreground sm:px-8 sm:py-8 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <h2 className="text-2xl font-extrabold sm:text-3xl">
                    Penerimaan Murid Baru{' '}
                    {stats.activeAcademicYear ? `TA ${stats.activeAcademicYear}` : ''} Telah Dibuka
                  </h2>
                  <p className="mt-2 text-primary-foreground/85">
                    Daftar online dengan mudah, unggah berkas, dan pantau hasil seleksi dari rumah.
                  </p>
                </div>
                <Button
                  asChild
                  size="lg"
                  className="h-12 shrink-0 rounded-xl bg-white px-7 text-base font-bold text-primary hover:bg-white/90"
                >
                  <Link to={ppdbHref(school.slug)}>
                    Daftar Sekarang
                    <ArrowRight className="size-5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </section>
      )}
    </div>
  );
}
