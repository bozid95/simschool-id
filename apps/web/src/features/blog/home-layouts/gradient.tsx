import { ArrowRight, ArrowUpRight, Newspaper } from 'lucide-react';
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

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div>
      <div className="text-xs font-bold tracking-[0.16em] text-primary uppercase">{kicker}</div>
      <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-balance text-foreground sm:text-3xl md:text-4xl">
        {title}
      </h2>
      <div className="mt-3 h-1 w-12 rounded-full bg-sidebar-primary" aria-hidden="true" />
    </div>
  );
}

export function GradientHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const [featuredPost, ...otherPosts] = latestPosts;
  const surface = THEME_SURFACES.gradient;
  const bands = createBandPicker(
    surface.light,
    surface.tinted,
    statItems.length > 0 ? 'tinted' : 'light',
  );

  return (
    <div className="bg-background text-foreground">
      <section
        id="beranda"
        className="relative flex min-h-[420px] items-end overflow-hidden bg-sidebar text-white md:min-h-[520px] lg:min-h-[560px]"
      >
        {heroSlides.length > 0 && (
          <HeroImageSlideshow
            slides={heroSlides}
            alt={heroTitle}
            variant="background"
            className="absolute inset-0 size-full"
            imageClassName={HERO_MEDIA_MOTION_CLASS}
          />
        )}
        <div
          aria-hidden="true"
          className={
            heroSlides.length > 0
              ? 'absolute inset-0 bg-linear-to-t from-slate-950/75 via-slate-950/30 to-slate-950/10'
              : 'absolute inset-0 bg-linear-to-br from-sidebar via-sidebar to-slate-950'
          }
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-14 pb-10 lg:pb-12">
          <div className="flex max-w-2xl flex-col gap-4">
            <Reveal variant="classic" immediate delay={0}>
              <h1 className="text-3xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
                {heroTitle}
              </h1>
            </Reveal>
            {website.heroSubtitle && (
              <Reveal variant="classic" immediate delay={120}>
                <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">
                  {website.heroSubtitle}
                </p>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      <section
        aria-label="Akses cepat"
        className={`border-b ${surface.borderLight} bg-sidebar text-white`}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {data.ppdbOpen ? (
            <Link
              to={ppdbHref(school.slug)}
              className="group flex items-center justify-between gap-4 bg-sidebar-primary px-6 py-5 text-sidebar-primary-foreground transition-colors hover:bg-sidebar-primary/90"
            >
              <div>
                <div className="text-xs font-bold tracking-widest uppercase opacity-80">
                  Penerimaan Baru
                </div>
                <div className="mt-0.5 text-base font-bold">Daftar SPMB Online</div>
              </div>
              <ArrowRight
                className="size-5 shrink-0 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <a
              href="#profil"
              className="group flex items-center justify-between gap-4 px-6 py-5 transition-colors hover:bg-white/5"
            >
              <div>
                <div className="text-xs font-bold tracking-widest text-sidebar-primary uppercase">
                  Institusi
                </div>
                <div className="mt-0.5 text-base font-bold">Profil &amp; Sambutan</div>
              </div>
              <ArrowUpRight className="size-5 shrink-0 text-white/70" aria-hidden="true" />
            </a>
          )}
          <a
            href={majors.length > 0 ? '#program' : '#profil'}
            className="group flex items-center justify-between gap-4 px-6 py-5 transition-colors hover:bg-white/5"
          >
            <div>
              <div className="text-xs font-bold tracking-widest text-sidebar-primary uppercase">
                Akademik
              </div>
              <div className="mt-0.5 text-base font-bold">
                {majors.length > 0 ? `${majors.length} ${terms.program}` : 'Visi & Misi'}
              </div>
            </div>
            <ArrowRight
              className="size-5 shrink-0 text-white/70 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
          <Link
            to={blogHref(school.slug)}
            className="group flex items-center justify-between gap-4 px-6 py-5 transition-colors hover:bg-white/5"
          >
            <div>
              <div className="text-xs font-bold tracking-widest text-sidebar-primary uppercase">
                Publikasi
              </div>
              <div className="mt-0.5 text-base font-bold">Berita &amp; Pengumuman</div>
            </div>
            <ArrowUpRight className="size-5 shrink-0 text-white/70" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {statItems.length > 0 && (
        <section
          aria-label={`Data ${terms.unit.toLowerCase()}`}
          className={`border-b ${surface.borderLight} bg-card`}
        >
          <dl
            className={`mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-border/75 sm:divide-y-0 ${STAT_COLS[statItems.length]}`}
          >
            {statItems.map((item) => (
              <div key={item.label} className="px-5 py-6 text-center sm:text-left">
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {item.label}
                </dt>
                <dd className="mt-1 text-2xl font-bold tracking-tight text-sidebar tabular-nums sm:text-3xl">
                  <AnimatedCounter value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="flex w-full flex-col">
        {hasPrincipal(data) && (
          <section
            id="profil"
            className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto max-w-6xl px-4">
                <div
                  id="sambutan"
                  className="grid scroll-mt-24 grid-cols-1 items-start gap-6 md:grid-cols-12"
                >
                  <div className="md:col-span-3">
                    <div
                      className={`mx-auto w-40 overflow-hidden rounded-xl border ${surface.borderLight} bg-muted/50 sm:w-48 md:mx-0 md:w-56`}
                    >
                      <PrincipalPhoto
                        url={website.principalPhotoUrl}
                        name={website.principalName}
                        className="aspect-4/5 w-full"
                      />
                    </div>
                  </div>
                  <div className="space-y-4 md:col-span-9">
                    <SectionHeading kicker="Sambutan Pimpinan" title={leader} />
                    <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
                      <Paragraphs text={website.principalMessage} />
                    </div>
                    {website.principalName && (
                      <div className={`border-t ${surface.borderLight} pt-4`}>
                        <div className="font-bold text-foreground">{website.principalName}</div>
                        <div className="text-sm text-muted-foreground">
                          {leader} · {school.name}
                        </div>
                      </div>
                    )}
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
            <Reveal variant="classic">
              <div className="mx-auto max-w-6xl px-4">
                <div className="grid grid-cols-1 gap-6 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6 md:grid-cols-12">
                  <div className="space-y-3 md:col-span-5">
                    <SectionHeading kicker="Visi Institusi" title="Arah & Tujuan" />
                    <p className="text-base leading-relaxed font-medium text-foreground">
                      {website.vision}
                    </p>
                  </div>
                  <div className="md:col-span-7">
                    <div className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                      Misi {terms.unit}
                    </div>
                    <ol className="mt-4 space-y-3">
                      {website.missions.map((m, idx) => (
                        <li
                          key={m}
                          className="flex gap-3 text-sm leading-relaxed text-foreground/85 sm:text-base"
                        >
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-sidebar text-xs font-bold text-white">
                            {idx + 1}
                          </span>
                          <span>{m}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>
        )}

        <section
          id="berita"
          className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
        >
          <Reveal variant="classic">
            <div className="mx-auto max-w-6xl space-y-6 px-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <SectionHeading kicker="Publikasi" title="Berita & Pengumuman Terbaru" />
                <Link
                  to={blogHref(school.slug)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Semua berita
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              {latestPosts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  Belum ada berita yang dipublikasikan.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {featuredPost && (
                    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md lg:col-span-7">
                      <Link to={postHref(school.slug, featuredPost.slug)} className="block">
                        <CoverImage
                          src={featuredPost.coverImageUrl}
                          alt={featuredPost.title}
                          className="h-40 w-full sm:h-48"
                          fallback={
                            <div className="flex size-full items-center justify-center bg-muted">
                              <Newspaper
                                className="size-10 text-muted-foreground"
                                aria-hidden="true"
                              />
                            </div>
                          }
                        />
                      </Link>
                      <div className="flex flex-1 flex-col gap-2 p-5">
                        <PostMeta post={featuredPost} />
                        <h3 className="text-xl leading-snug font-bold text-foreground">
                          <Link
                            to={postHref(school.slug, featuredPost.slug)}
                            className="hover:text-primary hover:underline"
                          >
                            {featuredPost.title}
                          </Link>
                        </h3>
                        {featuredPost.excerpt && (
                          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                            {featuredPost.excerpt}
                          </p>
                        )}
                      </div>
                    </article>
                  )}

                  <div className="flex flex-col divide-y divide-border/80 rounded-xl border border-border bg-card shadow-xs lg:col-span-5">
                    {otherPosts.slice(0, 4).map((post) => (
                      <article
                        key={post.id}
                        className="min-w-0 p-3.5 transition-colors hover:bg-muted/40 sm:p-4"
                      >
                        <PostMeta post={post} />
                        <h3 className="mt-1.5 line-clamp-2 text-sm leading-snug font-bold text-foreground sm:text-base">
                          <Link
                            to={postHref(school.slug, post.slug)}
                            className="hover:text-primary hover:underline"
                          >
                            {post.title}
                          </Link>
                        </h3>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </section>

        {majors.length > 0 && (
          <section
            id="program"
            className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto max-w-6xl space-y-6 px-4">
                <SectionHeading kicker="Akademik" title="Program & Kompetensi Keahlian" />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {majors.map((major) => (
                    <div
                      key={major.code}
                      className="flex flex-row items-center gap-3 overflow-hidden rounded-xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                    >
                      {major.imageUrl && (
                        <CoverImage
                          src={major.imageUrl}
                          alt={major.name}
                          className="size-20 shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-full sm:rounded-none"
                        />
                      )}
                      <div className="flex min-w-0 flex-1 flex-col sm:p-4">
                        <span className="w-fit rounded bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                          {major.code}
                        </span>
                        <h3 className="mt-1.5 text-sm font-bold text-foreground sm:mt-2 sm:text-base">
                          {major.name}
                        </h3>
                        {major.summary && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:line-clamp-3 sm:text-sm">
                            {major.summary}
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

        {highlights.length > 0 && (
          <section
            className={`w-full border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto max-w-6xl space-y-6 px-4">
                <SectionHeading kicker="Keunggulan" title={`Mengapa Memilih ${school.name}`} />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {highlights.map((item, idx) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:gap-2.5 sm:p-5"
                    >
                      <span className="inline-flex shrink-0 rounded-md bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-foreground sm:text-lg">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {item.description}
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

        {data.ppdbOpen && (
          <section
            className={`w-full border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto max-w-6xl px-4">
                <div className="rounded-xl bg-sidebar px-5 py-6 text-white sm:px-8 sm:py-8">
                  <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                    <div className="max-w-xl">
                      <div className="text-xs font-bold tracking-[0.16em] text-sidebar-primary uppercase">
                        Penerimaan Murid Baru
                      </div>
                      <h2 className="mt-1.5 text-2xl font-bold sm:text-3xl">
                        SPMB{' '}
                        {stats.activeAcademicYear ? `Tahun Ajaran ${stats.activeAcademicYear}` : ''}{' '}
                        Telah Dibuka
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                        Daftar secara online, lengkapi berkas, dan pantau hasil seleksi langsung
                        melalui portal resmi {school.name}.
                      </p>
                    </div>
                    <Button
                      asChild
                      size="lg"
                      className="h-11 rounded-lg bg-sidebar-primary px-6 font-semibold text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                    >
                      <Link to={ppdbHref(school.slug)}>
                        Daftar Sekarang
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>
        )}
      </div>
    </div>
  );
}
