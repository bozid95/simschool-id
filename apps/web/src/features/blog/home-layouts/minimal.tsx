import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';

import { leaderTitle } from '../site-terms';
import { HeroImageSlideshow } from '../components/hero-image-slideshow';
import { resolveHeroSlides } from '../components/hero-image-slideshow-utils';
import { AnimatedCounter, Reveal } from './motion';
import { Paragraphs, PostMeta, PrincipalPhoto } from './shared';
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

function SectionTitle({ index, label, title }: { index: string; label: string; title: string }) {
  return (
    <div>
      <p className="flex items-baseline gap-3 text-xs font-medium tracking-widest text-muted-foreground uppercase">
        <span className="font-mono text-primary">{index}</span>
        <span>{label}</span>
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}

export function MinimalHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const surface = THEME_SURFACES.minimal;
  const bands = createBandPicker(
    surface.light,
    surface.tinted,
    statItems.length > 0 ? 'light' : 'tinted',
  );
  let n = 0;
  const next = () => String(++n).padStart(2, '0');

  return (
    <div className={surface.light}>
      <section id="beranda" className="mx-auto max-w-5xl px-4 pt-10 pb-8 md:pt-14 md:pb-10">
        <Reveal variant="editorial" immediate delay={0}>
          <h1 className="max-w-4xl text-[clamp(2.25rem,8vw,4.5rem)] leading-[1.02] font-semibold tracking-tight text-balance">
            {heroTitle}
          </h1>
        </Reveal>
        <Reveal variant="editorial" immediate delay={120}>
          {website.heroSubtitle && (
            <p className="mt-6 line-clamp-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              {website.heroSubtitle}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm font-medium">
            {data.ppdbOpen && (
              <Link
                to={ppdbHref(school.slug)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-6 text-background hover:bg-foreground/85"
              >
                Daftar SPMB
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
            <Link
              to={blogHref(school.slug)}
              className="inline-flex min-h-11 items-center gap-1 underline decoration-foreground/30 underline-offset-4 hover:decoration-primary"
            >
              Berita terbaru
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
        {heroSlides.length > 0 && (
          <HeroImageSlideshow
            slides={heroSlides}
            alt={heroTitle}
            variant="framed"
            className="mt-8 aspect-[16/9] max-h-[460px] w-full rounded-md sm:min-h-[320px] md:min-h-[400px]"
          />
        )}
      </section>

      {statItems.length > 0 && (
        <section
          aria-label={`Data ${terms.unit.toLowerCase()}`}
          className={`border-t ${surface.borderLight} ${surface.tinted}`}
        >
          <div className="mx-auto max-w-5xl px-4">
            <dl
              className={`grid grid-cols-2 divide-x divide-border/60 ${STAT_COLS[statItems.length]}`}
            >
              {statItems.map((item) => (
                <div key={item.key} className="flex flex-col-reverse gap-1 px-4 py-6 first:pl-0">
                  <dt className="text-xs text-muted-foreground">{item.label}</dt>
                  <dd className="text-3xl font-light tracking-tight tabular-nums sm:text-4xl">
                    <AnimatedCounter value={item.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <main className="flex flex-1 flex-col">
        {hasPrincipal(data) && (
          <section
            id="sambutan"
            className={`scroll-mt-24 border-t ${surface.borderLight} ${bands.next()}`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-start gap-8 px-4 py-10 md:grid-cols-12 md:py-12">
                <div className="md:col-span-4">
                  <SectionTitle
                    index={next()}
                    label={`Sambutan ${leader}`}
                    title={website.principalName || leader}
                  />
                  <PrincipalPhoto
                    url={website.principalPhotoUrl}
                    name={website.principalName || leader}
                    className="mt-6 aspect-4/5 w-40 rounded-xl border border-border/80 sm:w-48 md:w-56"
                  />
                  <div className="mt-4 text-xs text-muted-foreground">
                    {leader} · {school.name}
                  </div>
                </div>
                {website.principalMessage && (
                  <Paragraphs
                    text={website.principalMessage}
                    className="text-lg leading-relaxed text-foreground/80 md:col-span-8"
                  />
                )}
              </div>
            </Reveal>
          </section>
        )}

        {hasVisionMission(data) && (
          <section
            id="visi-misi"
            className={`scroll-mt-24 border-t ${surface.borderLight} ${bands.next()}`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-start gap-8 px-4 py-10 md:grid-cols-12 md:py-12">
                <div className="md:col-span-4">
                  <SectionTitle index={next()} label="Visi & Misi" title="Arah Pendidikan" />
                </div>
                <div className="flex flex-col gap-10 md:col-span-8">
                  {website.vision && (
                    <p className="text-2xl leading-snug font-medium tracking-tight text-pretty sm:text-3xl">
                      {website.vision}
                    </p>
                  )}
                  {website.missions.length > 0 && (
                    <ol className="flex flex-col">
                      {website.missions.map((m, idx) => (
                        <li
                          key={idx}
                          className="flex gap-6 border-t border-border/75 py-4 text-base leading-relaxed text-foreground/80"
                        >
                          <span className="font-mono text-sm text-muted-foreground tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 wrap-break-word">{m}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </Reveal>
          </section>
        )}

        {majors.length > 0 && (
          <section
            id="program"
            className={`scroll-mt-24 border-t ${surface.borderLight} ${bands.next()}`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-12">
                <SectionTitle index={next()} label={terms.program} title={terms.program} />
                <p className="mt-3 max-w-xl text-sm text-muted-foreground">
                  {terms.programDescription}
                </p>
                <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {majors.map((major) => (
                    <li
                      key={major.code}
                      className="flex flex-col gap-1.5 border border-border/90 bg-card p-4 shadow-2xs transition-colors hover:border-foreground/35"
                    >
                      <span className="font-mono text-xs text-primary">{major.code}</span>
                      <h3 className="text-base font-medium tracking-tight sm:text-lg">
                        {major.name}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {major.summary}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </section>
        )}

        {highlights.length > 0 && (
          <section className={`border-t ${surface.borderLight} ${bands.next()}`}>
            <Reveal variant="editorial">
              <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-12">
                <SectionTitle index={next()} label="Keunggulan" title={`Mengapa ${school.name}`} />
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {highlights.map((h, idx) => (
                    <div
                      key={`${h.title}-${idx}`}
                      className="flex items-start gap-3 border border-border/90 border-l-2 border-l-primary bg-card p-4 shadow-2xs transition-colors hover:border-foreground/35 sm:flex-col sm:gap-2 sm:p-5"
                    >
                      <span className="mt-0.5 shrink-0 font-mono text-xs text-primary tabular-nums sm:mt-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-medium sm:text-lg">{h.title}</h3>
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

        <section
          id="berita"
          className={`scroll-mt-24 border-t ${surface.borderLight} ${bands.next()}`}
        >
          <Reveal variant="editorial">
            <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-12">
              <div className="flex items-end justify-between gap-4">
                <SectionTitle index={next()} label="Berita" title="Kabar & Pengumuman" />
                <Link
                  to={blogHref(school.slug)}
                  className="inline-flex min-h-11 items-center gap-1 text-sm underline underline-offset-4"
                >
                  Semua berita
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              {latestPosts.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">
                  Belum ada berita yang dipublikasikan.
                </p>
              ) : (
                <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {latestPosts.slice(0, 5).map((post) => (
                    <li key={post.id}>
                      <Link
                        to={postHref(school.slug, post.slug)}
                        className="group flex h-full items-start justify-between gap-4 border border-border/90 bg-card p-4 shadow-2xs transition-colors hover:border-foreground/35"
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <PostMeta post={post} className="text-muted-foreground" />
                          <h3 className="line-clamp-2 text-base leading-snug font-medium group-hover:text-primary sm:text-lg">
                            {post.title}
                          </h3>
                        </div>
                        <ArrowUpRight
                          className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        </section>

        {data.ppdbOpen &&
          (() => {
            bands.reset('light');
            return (
              <section className={`border-t ${surface.borderDark} bg-foreground text-background`}>
                <Reveal variant="editorial">
                  <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-4 py-10 md:flex-row md:items-end md:justify-between md:py-12">
                    <h2 className="max-w-xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                      Penerimaan Murid Baru{' '}
                      {stats.activeAcademicYear ? `TA ${stats.activeAcademicYear}` : ''} telah
                      dibuka.
                    </h2>
                    <Link
                      to={ppdbHref(school.slug)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-background px-6 text-sm font-medium text-foreground hover:bg-background/90"
                    >
                      Daftar sekarang
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </Reveal>
              </section>
            );
          })()}
      </main>
    </div>
  );
}
