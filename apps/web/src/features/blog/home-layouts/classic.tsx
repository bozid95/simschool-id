import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { leaderTitle } from '../site-terms';
import { HeroImageSlideshow } from '../components/hero-image-slideshow';
import { resolveHeroSlides } from '../components/hero-image-slideshow-utils';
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

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-primary uppercase">
        <span className="h-0.5 w-6 bg-sidebar-primary" aria-hidden="true" />
        {eyebrow}
      </div>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl">{title}</h2>
    </div>
  );
}

export function ClassicHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts, categories } = data;
  const [featuredPost, ...otherPosts] = latestPosts;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const surface = THEME_SURFACES.classic;
  const bands = createBandPicker(
    surface.light,
    surface.tinted,
    statItems.length > 0 ? 'tinted' : 'light',
  );

  return (
    <>
      <section
        id="beranda"
        className="relative flex min-h-[420px] flex-col justify-center overflow-hidden bg-sidebar text-white md:min-h-[520px] lg:min-h-[560px]"
      >
        {heroSlides.length > 0 && (
          <>
            <HeroImageSlideshow
              slides={heroSlides}
              alt={heroTitle}
              variant="background"
              className="absolute inset-0 bg-transparent"
              imageClassName={`object-center ${HERO_MEDIA_MOTION_CLASS}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] bg-linear-to-t from-black/75 via-black/30 to-black/15 md:bg-linear-to-r md:from-black/75 md:via-black/35 md:to-transparent"
            />
          </>
        )}

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
          <div className="flex max-w-2xl flex-col gap-5">
            <Reveal variant="classic" immediate delay={0} className="flex flex-col gap-5">
              <h1 className="text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem]">
                {heroTitle}
              </h1>
            </Reveal>

            <Reveal variant="classic" immediate delay={120} className="flex flex-col gap-5">
              {website.heroSubtitle && (
                <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
                  {website.heroSubtitle}
                </p>
              )}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
                {data.ppdbOpen ? (
                  <>
                    <Button
                      asChild
                      size="lg"
                      className="h-11 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                    >
                      <Link to={ppdbHref(school.slug)}>Daftar SPMB Online</Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-11 border-white/40 bg-black/20 text-white backdrop-blur-xs hover:bg-white/15 hover:text-white"
                    >
                      <Link to={blogHref(school.slug)}>Berita &amp; Pengumuman</Link>
                    </Button>
                  </>
                ) : (
                  <Button
                    asChild
                    size="lg"
                    className="h-11 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                  >
                    <Link to={blogHref(school.slug)}>Berita &amp; Pengumuman</Link>
                  </Button>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {statItems.length > 0 && (
        <section aria-label={`Data ${terms.unit.toLowerCase()}`} className="border-b bg-card">
          <dl
            className={`mx-auto grid max-w-6xl grid-cols-2 gap-px bg-border ${STAT_COLS[statItems.length]}`}
          >
            {statItems.map((item) => (
              <div
                key={item.key}
                className="flex flex-col-reverse gap-0.5 bg-card px-4 py-5 sm:px-6"
              >
                <dt className="text-sm font-medium text-muted-foreground">{item.label}</dt>
                <dd className="text-2xl font-bold tracking-tight text-primary tabular-nums sm:text-3xl">
                  <AnimatedCounter value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <main className="flex w-full flex-1 flex-col">
        {hasPrincipal(data) && (
          <section
            id="sambutan"
            className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto max-w-6xl px-4">
                <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12 md:gap-8">
                  <div className="flex flex-col items-center gap-4 md:col-span-4">
                    <div className="relative">
                      <div
                        aria-hidden="true"
                        className="absolute -right-3 -bottom-3 size-full rounded-2xl bg-sidebar-primary/30"
                      />
                      <PrincipalPhoto
                        url={website.principalPhotoUrl}
                        name={website.principalName || leader}
                        className="relative aspect-4/5 w-40 rounded-2xl border shadow-sm sm:w-48 md:w-56"
                      />
                    </div>
                    <div className="pt-2 text-center">
                      <div className="text-base font-bold">{website.principalName || leader}</div>
                      <div className="mt-0.5 text-sm text-muted-foreground">
                        {leader} {school.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center gap-5 md:col-span-8">
                    <SectionHeading
                      eyebrow={`Sambutan ${leader}`}
                      title={`Selamat Datang di ${school.name}`}
                    />
                    {website.principalMessage && (
                      <Paragraphs
                        text={website.principalMessage}
                        className="max-w-prose text-base leading-relaxed text-muted-foreground"
                      />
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
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <SectionHeading eyebrow="Arah Pendidikan" title={`Visi & Misi ${terms.unit}`} />
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {website.vision && (
                    <div
                      className={`flex flex-col justify-center gap-3 rounded-2xl bg-sidebar p-5 text-white sm:p-6 ${
                        website.missions.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
                      }`}
                    >
                      <div className="text-xs font-semibold tracking-widest text-sidebar-primary uppercase">
                        Visi
                      </div>
                      <blockquote className="text-lg leading-relaxed font-medium text-pretty sm:text-xl">
                        “{website.vision}”
                      </blockquote>
                    </div>
                  )}
                  {website.missions.length > 0 && (
                    <div
                      className={`rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6 ${
                        website.vision ? 'lg:col-span-7' : 'lg:col-span-12'
                      }`}
                    >
                      <div className="text-xs font-semibold tracking-widest text-primary uppercase">
                        Misi
                      </div>
                      <ol className="mt-3 divide-y">
                        {website.missions.map((m, idx) => (
                          <li key={idx} className="flex items-start gap-4 py-3 last:pb-0">
                            <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="min-w-0 text-base leading-relaxed wrap-break-word text-muted-foreground">
                              {m}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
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
            <Reveal variant="classic">
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <SectionHeading
                    eyebrow={`${majors.length} ${terms.program}`}
                    title={terms.program}
                  />
                  <p className="max-w-md text-sm text-muted-foreground">
                    {terms.programDescription}
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {majors.map((major) => (
                    <article
                      key={major.code}
                      className="group flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                    >
                      <CoverImage
                        src={major.imageUrl}
                        alt={major.name}
                        className="size-20 shrink-0 overflow-hidden rounded-lg border sm:h-32 sm:w-full sm:rounded-none sm:border-0 sm:border-b"
                        imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                        fallback={
                          <div className="flex size-full items-center justify-center bg-linear-to-br from-primary/15 to-muted">
                            <span className="font-mono text-lg font-bold text-primary/70 sm:text-xl">
                              {major.code}
                            </span>
                          </div>
                        }
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:p-4">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {major.code}
                        </span>
                        <h3 className="text-sm leading-snug font-semibold sm:text-base">
                          {major.name}
                        </h3>
                        {major.summary && (
                          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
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

        {highlights.length > 0 && (
          <section
            className={`w-full border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <SectionHeading eyebrow="Keunggulan" title={`Mengapa Memilih ${school.name}?`} />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {highlights.map((pillar, idx) => (
                    <div
                      key={`${pillar.title}-${idx}`}
                      className="flex items-start gap-3 rounded-2xl border border-border border-t-2 border-t-primary/70 bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:gap-2.5 sm:p-5"
                    >
                      <span className="inline-flex shrink-0 items-center rounded-md bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold">{pillar.title}</h3>
                        {pillar.description && (
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {pillar.description}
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

        <section
          id="berita"
          className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
        >
          <Reveal variant="classic">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <SectionHeading eyebrow="Kabar Terkini" title="Berita & Kegiatan Terbaru" />
                <div className="flex flex-wrap items-center gap-2">
                  {categories.slice(0, 4).map((cat) => (
                    <Button key={cat.slug} asChild variant="outline" size="sm">
                      <Link to={blogHref(school.slug, cat.slug)}>{cat.name}</Link>
                    </Button>
                  ))}
                  <Button asChild size="sm">
                    <Link to={blogHref(school.slug)}>
                      Semua berita
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>

              {latestPosts.length === 0 ? (
                <p className="rounded-2xl border border-dashed py-12 text-center text-sm text-muted-foreground">
                  Belum ada berita yang dipublikasikan.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {featuredPost && (
                    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md lg:col-span-7">
                      <CoverImage
                        src={featuredPost.coverImageUrl}
                        alt={featuredPost.title}
                        className="h-40 w-full border-b sm:h-48"
                        imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                      <div className="flex flex-col gap-2.5 p-4 sm:p-5">
                        <PostMeta
                          post={featuredPost}
                          className="text-muted-foreground [&>span:first-child]:text-primary"
                        />
                        <h3 className="text-xl leading-snug font-bold sm:text-2xl">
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

                  {otherPosts.length > 0 && (
                    <div className="flex flex-col divide-y rounded-2xl border border-border bg-card shadow-xs lg:col-span-5">
                      {otherPosts.slice(0, 4).map((post) => (
                        <article key={post.id} className="group flex gap-3 p-3 sm:gap-4 sm:p-4">
                          <CoverImage
                            src={post.coverImageUrl}
                            alt=""
                            className="aspect-4/3 w-24 shrink-0 rounded-lg sm:w-28"
                          />
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <PostMeta post={post} className="text-muted-foreground" />
                            <h3 className="line-clamp-2 text-sm leading-snug font-semibold">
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
              )}
            </div>
          </Reveal>
        </section>

        {data.ppdbOpen && (
          <section
            className={`w-full border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto max-w-6xl px-4">
                <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-sidebar px-5 py-6 text-white sm:px-8 sm:py-8 md:flex-row md:items-center">
                  <div className="max-w-xl">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      Penerimaan Murid Baru{' '}
                      {stats.activeAcademicYear ? `TA ${stats.activeAcademicYear}` : ''}
                    </h2>
                    <p className="mt-1.5 text-sm text-white/80 sm:text-base">
                      Daftar secara online, unggah berkas, dan pantau status seleksi dari mana saja.
                    </p>
                  </div>
                  <Button
                    asChild
                    size="lg"
                    className="h-11 w-full shrink-0 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90 md:w-auto"
                  >
                    <Link to={ppdbHref(school.slug)}>
                      Daftar Sekarang
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Reveal>
          </section>
        )}
      </main>
    </>
  );
}
