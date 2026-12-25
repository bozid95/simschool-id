import { ArrowRight, GraduationCap } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { leaderTitle } from '../site-terms';
import { HeroImageSlideshow } from '../components/hero-image-slideshow';
import { resolveHeroSlides } from '../components/hero-image-slideshow-utils';
import { AnimatedCounter, Reveal } from './motion';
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

function SectionHeading({
  eyebrow,
  title,
  center = false,
}: {
  eyebrow: string;
  title: string;
  center?: boolean;
}) {
  return (
    <div className={center ? 'text-center' : undefined}>
      <span className="mb-3 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
        {eyebrow}
      </span>
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
    </div>
  );
}

const TILE_TONES = [
  'border border-primary/25 bg-primary/[0.07] text-foreground shadow-xs',
  'border border-sidebar-primary/35 bg-sidebar-primary/12 text-foreground shadow-xs',
  'border border-border bg-card text-foreground shadow-xs',
];

export function ModernSplitHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const [firstPost, ...morePosts] = latestPosts;
  const surface = THEME_SURFACES['modern-split'];
  const bands = createBandPicker(surface.light, surface.tinted, 'tinted');

  return (
    <>
      <section
        id="beranda"
        className={`relative overflow-x-clip border-b ${surface.borderLight} bg-primary/[0.06]`}
      >
        <div className="relative mx-auto grid min-h-[420px] max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 md:min-h-[500px] md:grid-cols-12 md:py-14">
          <div className="flex flex-col gap-6 md:col-span-6">
            <Reveal variant="classic" immediate delay={0} className="flex flex-col gap-6">
              <span className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-background/85 px-3.5 py-1 text-sm font-medium text-foreground shadow-xs">
                {stats.activeAcademicYear ? `Tahun Ajaran ${stats.activeAcademicYear}` : terms.unit}
              </span>
              <h1 className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                {heroTitle}
              </h1>
            </Reveal>
            <Reveal variant="classic" immediate delay={120} className="flex flex-col gap-6">
              {website.heroSubtitle && (
                <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {website.heroSubtitle}
                </p>
              )}
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {data.ppdbOpen && (
                  <Button
                    asChild
                    size="lg"
                    className="h-12 rounded-full px-7 text-base shadow-lg shadow-primary/25"
                  >
                    <Link to={ppdbHref(school.slug)}>Daftar Sekarang</Link>
                  </Button>
                )}
                <Button
                  asChild
                  size="lg"
                  variant={data.ppdbOpen ? 'outline' : 'default'}
                  className="h-12 rounded-full bg-background/80 px-7 text-base"
                >
                  <Link to={blogHref(school.slug)}>Kabar Terbaru</Link>
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal variant="classic" immediate delay={180} className="relative md:col-span-6">
            {heroSlides.length > 0 ? (
              <HeroImageSlideshow
                slides={heroSlides}
                alt={heroTitle}
                variant="framed"
                className={`w-full aspect-[16/10] rounded-2xl border ${surface.borderLight} bg-card shadow-xl`}
              />
            ) : (
              <div
                className={`flex aspect-[16/10] items-center justify-center rounded-2xl border ${surface.borderLight} bg-linear-to-br from-primary/20 to-sidebar-primary/30 shadow-xl`}
              >
                <GraduationCap className="size-20 text-primary" aria-hidden="true" />
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {statItems.length > 0 && (
        <section
          aria-label={`Data ${terms.unit.toLowerCase()}`}
          className="w-full bg-background py-8"
        >
          <div className="mx-auto max-w-6xl px-4">
            <dl className={`grid grid-cols-2 gap-3 ${STAT_COLS[statItems.length]}`}>
              {statItems.map((s, idx) => (
                <div
                  key={s.key}
                  className={`flex flex-col-reverse gap-1 rounded-2xl p-5 sm:p-6 ${TILE_TONES[idx % TILE_TONES.length]}`}
                >
                  <dt className="text-sm font-medium text-muted-foreground">{s.label}</dt>
                  <dd className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                    <AnimatedCounter value={s.value} />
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
            <Reveal variant="classic">
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <SectionHeading eyebrow={`Pesan ${leader}`} title="Kata Sambutan" />
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-center">
                    <PrincipalPhoto
                      url={website.principalPhotoUrl}
                      name={website.principalName || leader}
                      className="aspect-4/5 w-36 shrink-0 rounded-2xl ring-4 ring-primary/20 sm:w-44 md:w-52"
                      iconClassName="size-10"
                    />
                    <div className="sm:text-center">
                      <div className="text-sm font-bold">{website.principalName || leader}</div>
                      <div className="text-xs text-muted-foreground">{leader}</div>
                    </div>
                  </div>
                  <div className="relative rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
                    {website.principalMessage ? (
                      <Paragraphs
                        text={website.principalMessage}
                        className="text-base leading-relaxed text-foreground/85"
                      />
                    ) : (
                      <p className="text-muted-foreground">Selamat datang di {school.name}.</p>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </section>
        )}

        {hasVisionMission(data) &&
          (() => {
            bands.reset('light');
            return (
              <section
                id="visi-misi"
                className={`w-full scroll-mt-24 border-t ${surface.borderDark} bg-sidebar py-10 text-white md:py-12`}
              >
                <Reveal variant="classic">
                  <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                    <div className="text-center">
                      <span className="mb-3 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sidebar-primary">
                        Komitmen kami
                      </span>
                      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                        {`Visi & Misi ${terms.unit}`}
                      </h2>
                    </div>
                    {website.vision && (
                      <div className="rounded-2xl border border-white/15 bg-white/10 p-5 text-center sm:p-6">
                        <div className="text-xs font-semibold tracking-widest text-sidebar-primary uppercase">
                          Visi
                        </div>
                        <p className="mx-auto mt-3 max-w-3xl text-xl leading-relaxed font-semibold text-balance sm:text-2xl">
                          “{website.vision}”
                        </p>
                      </div>
                    )}
                    {website.missions.length > 0 && (
                      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {website.missions.map((m, idx) => (
                          <li
                            key={idx}
                            className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/[0.06] p-4 sm:p-5"
                          >
                            <span className="flex size-10 items-center justify-center rounded-full bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed text-white/85">{m}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </Reveal>
              </section>
            );
          })()}

        {highlights.length > 0 && (
          <section
            className={`w-full border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <SectionHeading center eyebrow="Sekilas" title={`Kenapa ${school.name}?`} />
                <div className="grid grid-cols-1 gap-3 sm:auto-rows-[minmax(7rem,auto)] sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  <div className="flex flex-col justify-end gap-4 rounded-2xl bg-primary p-5 text-primary-foreground sm:col-span-2 sm:row-span-2 sm:gap-6">
                    <div>
                      <p className="text-2xl leading-snug font-bold text-balance sm:text-3xl">
                        {website.tagline || `Belajar nyaman di ${school.name}`}
                      </p>
                    </div>
                  </div>
                  {highlights.map((pillar, idx) => (
                    <div
                      key={`${pillar.title}-${idx}`}
                      className={`flex items-start gap-3 rounded-2xl p-4 sm:flex-col sm:gap-2.5 sm:p-5 ${TILE_TONES[idx % TILE_TONES.length]} ${
                        idx === 0 && highlights.length % 2 === 1 ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <span className="shrink-0 font-mono text-xs font-semibold text-primary tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold">{pillar.title}</h3>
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

        {majors.length > 0 && (
          <section
            id="program"
            className={`w-full scroll-mt-24 border-t ${surface.borderLight} ${bands.next()} py-10 md:py-12`}
          >
            <Reveal variant="classic">
              <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <SectionHeading eyebrow={`${majors.length} pilihan`} title={terms.program} />
                  <p className="max-w-sm text-sm text-muted-foreground">
                    {terms.programDescription}
                  </p>
                </div>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {majors.map((major) => (
                    <li
                      key={major.code}
                      className="group flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs sm:relative sm:block sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
                    >
                      <CoverImage
                        src={major.imageUrl}
                        alt={major.name}
                        className="size-20 shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-full sm:rounded-none"
                        imgClassName="transition-transform duration-700 motion-safe:group-hover:scale-110"
                        fallback={
                          <div className="size-full bg-linear-to-br from-primary to-sidebar-primary/80" />
                        }
                      />
                      <div
                        aria-hidden="true"
                        className="hidden sm:absolute sm:inset-0 sm:block sm:bg-linear-to-t sm:from-black/85 sm:via-black/30 sm:to-transparent"
                      />
                      <span className="hidden rounded-full bg-white/90 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-900 sm:absolute sm:top-2.5 sm:left-2.5 sm:inline-flex">
                        {major.code}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:absolute sm:inset-x-0 sm:bottom-0 sm:p-3 sm:text-white">
                        <span className="w-fit rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-bold text-primary sm:hidden">
                          {major.code}
                        </span>
                        <h3 className="text-sm leading-snug font-bold text-foreground sm:text-white">
                          {major.name}
                        </h3>
                        {major.summary && (
                          <p className="line-clamp-2 text-xs text-muted-foreground sm:line-clamp-1 sm:text-white/85">
                            {major.summary}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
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
              <div className="flex flex-wrap items-end justify-between gap-3">
                <SectionHeading eyebrow={`Kabar ${terms.unit}`} title="Cerita Terbaru" />
                <Button asChild variant="outline" className="h-11 rounded-full px-5">
                  <Link to={blogHref(school.slug)}>
                    Semua cerita
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
              {!firstPost ? (
                <p className="rounded-2xl border border-dashed py-12 text-center text-sm text-muted-foreground">
                  Belum ada berita yang dipublikasikan.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[firstPost, ...morePosts.slice(0, 2)].map((post, idx) => (
                    <article
                      key={post.id}
                      className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md ${
                        idx === 0 ? 'md:col-span-2 md:row-span-2' : ''
                      }`}
                    >
                      <CoverImage
                        src={post.coverImageUrl}
                        alt={post.title}
                        className={idx === 0 ? 'h-40 w-full sm:h-48' : 'h-36 w-full sm:h-40'}
                        imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                      <div className="flex min-w-0 flex-col gap-1.5 p-4 sm:p-5">
                        <PostMeta
                          post={post}
                          className="text-muted-foreground [&>span:first-child]:text-primary"
                        />
                        <h3
                          className={`leading-snug font-bold ${idx === 0 ? 'text-xl sm:text-2xl' : 'line-clamp-2 text-base'}`}
                        >
                          <Link
                            to={postHref(school.slug, post.slug)}
                            className="hover:text-primary"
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
    </>
  );
}
