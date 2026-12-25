import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { leaderTitle } from '../site-terms';
import { HeroImageSlideshow } from '../components/hero-image-slideshow';
import { resolveHeroSlides } from '../components/hero-image-slideshow-utils';
import { AnimatedCounter, HERO_MEDIA_MOTION_CLASS, Reveal } from './motion';
import {
  CoverImage,
  IslamicPattern,
  OrnamentDivider,
  Paragraphs,
  PostMeta,
  PrincipalPhoto,
  StarOrnament,
} from './shared';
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

const ARCH = 'rounded-2xl border-2 border-sidebar-primary/60 shadow-xl';

function SectionHeading({
  eyebrow,
  title,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div
        className={`text-xs font-semibold tracking-[0.2em] uppercase ${
          dark ? 'text-sidebar-primary' : 'text-primary'
        }`}
      >
        {eyebrow}
      </div>
      <h2 className="font-serif text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      <OrnamentDivider className={`mt-1 ${dark ? 'text-sidebar-primary' : 'text-primary'}`} />
    </div>
  );
}

export function MadrasahHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const startsWithSalam = /^\s*assalamu/i.test(website.principalMessage);
  const surface = THEME_SURFACES.madrasah;
  const bands = createBandPicker(surface.light, surface.tinted, 'light');
  const principalBand = hasPrincipal(data) ? bands.next() : '';
  if (hasVisionMission(data)) bands.reset('light');
  const majorsBand = majors.length > 0 ? bands.next() : '';
  const highlightsBand = highlights.length > 0 ? bands.next() : '';
  const newsBand = bands.next();
  const ppdbBand = data.ppdbOpen ? bands.next() : '';

  return (
    <>
      <section
        id="beranda"
        className="relative flex min-h-[420px] items-center overflow-hidden bg-sidebar text-white md:min-h-[520px] lg:min-h-[560px]"
      >
        {heroSlides.length > 0 && (
          <HeroImageSlideshow
            slides={heroSlides}
            alt={heroTitle}
            variant="background"
            className="absolute inset-0"
            imageClassName={HERO_MEDIA_MOTION_CLASS}
            controlsClassName="sm:bottom-16"
          />
        )}
        <div
          aria-hidden="true"
          className={
            heroSlides.length > 0
              ? 'pointer-events-none absolute inset-0 z-[2] bg-linear-to-t from-sidebar/75 via-sidebar/35 to-sidebar/15'
              : 'pointer-events-none absolute inset-0 bg-sidebar'
          }
        />
        <IslamicPattern className="pointer-events-none z-[2] text-white/[0.06]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 z-[2] rounded-2xl border border-sidebar-primary/35 md:inset-8"
        />
        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 pt-12 pb-20 text-center md:pt-14 md:pb-24">
          <div className="mx-auto flex flex-col items-center gap-5">
            <Reveal
              variant="editorial"
              immediate
              delay={0}
              className="flex flex-col items-center gap-5"
            >
              <p
                lang="ar"
                dir="rtl"
                className="font-serif text-2xl leading-loose text-sidebar-primary sm:text-3xl"
              >
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
              <h1 className="font-serif text-[clamp(2rem,7vw,2.75rem)] leading-tight font-bold text-balance sm:text-5xl lg:text-6xl">
                {heroTitle}
              </h1>
              <OrnamentDivider className="text-sidebar-primary" />
              {website.heroSubtitle && (
                <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
                  {website.heroSubtitle}
                </p>
              )}
            </Reveal>
            <Reveal variant="editorial" immediate delay={120}>
              <div className="flex w-full flex-col justify-center gap-3 pt-2 sm:w-auto sm:flex-row sm:flex-wrap">
                {data.ppdbOpen ? (
                  <>
                    <Button
                      asChild
                      size="lg"
                      className="h-12 rounded-full bg-sidebar-primary px-7 text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                    >
                      <Link to={ppdbHref(school.slug)}>Daftar SPMB Online</Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-12 rounded-full border-white/40 bg-slate-950/25 px-7 text-white backdrop-blur-[2px] hover:bg-white/15 hover:text-white"
                    >
                      <Link to={blogHref(school.slug)}>Berita &amp; Pengumuman</Link>
                    </Button>
                  </>
                ) : (
                  <Button
                    asChild
                    size="lg"
                    className="h-12 rounded-full bg-sidebar-primary px-7 text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                  >
                    <Link to={blogHref(school.slug)}>Berita &amp; Pengumuman</Link>
                  </Button>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <main className="flex flex-1 flex-col">
        {statItems.length > 0 && (
          <div className="bg-background pb-6">
            <div className="relative z-10 mx-auto -mt-12 w-full max-w-5xl px-4">
              <dl
                className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border shadow-lg ${STAT_COLS[statItems.length]}`}
              >
                {statItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-col-reverse items-center gap-1 bg-card px-4 py-5 text-center"
                  >
                    <dt className="text-xs font-medium text-muted-foreground sm:text-sm">
                      {item.label}
                    </dt>
                    <dd className="font-serif text-3xl font-bold text-primary tabular-nums">
                      <AnimatedCounter value={item.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

        {hasPrincipal(data) && (
          <section
            id="sambutan"
            className={`scroll-mt-24 border-t ${surface.borderLight} ${principalBand}`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:py-12">
                <SectionHeading
                  eyebrow={`Sambutan ${leader}`}
                  title={`Ahlan wa Sahlan di ${school.name}`}
                />
                <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
                  <div className="flex flex-col items-center gap-4 md:col-span-3">
                    <div className="relative w-40 sm:w-48 md:w-56">
                      <div
                        aria-hidden="true"
                        className={`absolute -inset-2 border border-primary/40 ${ARCH}`}
                      />
                      <PrincipalPhoto
                        url={website.principalPhotoUrl}
                        name={website.principalName || leader}
                        className={`relative aspect-4/5 w-full ${ARCH}`}
                      />
                    </div>
                    <div className="text-center">
                      <div className="font-serif text-lg font-bold">
                        {website.principalName || leader}
                      </div>
                      <div className="text-sm text-muted-foreground">{leader}</div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 md:col-span-9">
                    {!startsWithSalam && (
                      <p className="font-serif text-lg text-primary italic">
                        Assalamu&rsquo;alaikum warahmatullahi wabarakatuh,
                      </p>
                    )}
                    {website.principalMessage && (
                      <Paragraphs
                        text={website.principalMessage}
                        className="max-w-prose text-base leading-loose text-muted-foreground"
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
            className={`relative scroll-mt-24 overflow-hidden border-t ${surface.borderDark} bg-sidebar text-white`}
          >
            <IslamicPattern className="text-white/[0.05]" />
            <Reveal variant="editorial">
              <div className="relative mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 md:py-12">
                <SectionHeading
                  dark
                  eyebrow="Arah & Cita-cita"
                  title={`Visi & Misi ${terms.unit}`}
                />
                {website.vision && (
                  <blockquote className="mx-auto max-w-3xl text-center font-serif text-xl leading-relaxed text-pretty sm:text-2xl">
                    “{website.vision}”
                  </blockquote>
                )}
                {website.missions.length > 0 && (
                  <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {website.missions.map((m, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-xl border border-white/15 bg-white/[0.06] p-4 text-sm leading-relaxed text-white/85 sm:text-base"
                      >
                        <span className="relative mt-0.5 flex size-7 shrink-0 items-center justify-center">
                          <StarOrnament className="absolute size-7 text-sidebar-primary" />
                          <span className="relative text-xs font-bold text-sidebar-primary-foreground">
                            {idx + 1}
                          </span>
                        </span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </Reveal>
          </section>
        )}

        {majors.length > 0 && (
          <section
            id="program"
            className={`scroll-mt-24 border-t ${surface.borderLight} ${majorsBand}`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 md:py-12">
                <SectionHeading
                  eyebrow={`${majors.length} Pilihan Program`}
                  title={terms.program}
                />
                <p className="-mt-3 text-center text-sm text-muted-foreground">
                  {terms.programDescription}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {majors.map((major) => (
                    <article
                      key={major.code}
                      className="group flex flex-row items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md sm:flex-col sm:items-center sm:gap-0 sm:p-0 sm:text-center"
                    >
                      <CoverImage
                        src={major.imageUrl}
                        alt={major.name}
                        className="size-20 shrink-0 overflow-hidden rounded-lg border border-sidebar-primary/50 sm:h-32 sm:w-full sm:rounded-t-2xl sm:rounded-b-none sm:border-0 sm:border-b"
                        imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                        fallback={
                          <div className="relative flex size-full items-center justify-center bg-secondary">
                            <IslamicPattern className="text-primary/15" />
                            <span className="relative font-serif text-lg font-bold text-primary sm:text-2xl">
                              {major.code}
                            </span>
                          </div>
                        }
                      />
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-1 sm:items-center sm:p-4">
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                          {major.code}
                        </span>
                        <h3 className="font-serif text-base font-bold">{major.name}</h3>
                        {major.summary && (
                          <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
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
          <section className={`border-t ${surface.borderLight} ${highlightsBand}`}>
            <Reveal variant="editorial">
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:py-12">
                <SectionHeading eyebrow="Keunggulan" title={`Mengapa Memilih ${school.name}?`} />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {highlights.map((pillar, idx) => (
                    <div
                      key={`${pillar.title}-${idx}`}
                      className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md sm:flex-col sm:items-center sm:gap-2.5 sm:p-5 sm:text-center"
                    >
                      <div className="relative flex size-11 shrink-0 items-center justify-center sm:size-14">
                        <StarOrnament className="absolute size-11 text-primary/10 sm:size-14" />
                        <span className="relative font-serif text-base font-bold text-primary tabular-nums sm:text-lg">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:items-center">
                        <h3 className="font-serif text-base font-bold sm:text-lg">
                          {pillar.title}
                        </h3>
                        {pillar.description && (
                          <p className="text-sm leading-relaxed text-muted-foreground">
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

        <section id="berita" className={`scroll-mt-24 border-t ${surface.borderLight} ${newsBand}`}>
          <Reveal variant="editorial">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:py-12">
              <SectionHeading eyebrow={`Kabar ${terms.unit}`} title="Berita & Kegiatan" />
              {latestPosts.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-white/70 py-10 text-center text-sm text-muted-foreground">
                  Belum ada berita yang dipublikasikan.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                  {latestPosts.slice(0, 3).map((post) => (
                    <article
                      key={post.id}
                      className="group flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                    >
                      <CoverImage
                        src={post.coverImageUrl}
                        alt={post.title}
                        className="size-24 shrink-0 overflow-hidden rounded-lg sm:h-36 sm:w-full sm:rounded-none"
                        imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2 sm:p-4">
                        <PostMeta
                          post={post}
                          className="text-muted-foreground [&>span:first-child]:text-primary"
                        />
                        <h3 className="line-clamp-2 font-serif text-base leading-snug font-bold sm:text-lg">
                          <Link
                            to={postHref(school.slug, post.slug)}
                            className="hover:text-primary hover:underline"
                          >
                            {post.title}
                          </Link>
                        </h3>
                        {post.excerpt && (
                          <p className="line-clamp-2 text-xs text-muted-foreground sm:text-sm">
                            {post.excerpt}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
              <div className="flex justify-center">
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 rounded-full bg-white px-6"
                >
                  <Link to={blogHref(school.slug)}>
                    Lihat semua berita
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </section>

        {data.ppdbOpen && (
          <section className={`border-t ${surface.borderLight} ${ppdbBand}`}>
            <Reveal variant="editorial">
              <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-12">
                <div className="relative overflow-hidden rounded-3xl bg-sidebar px-5 py-6 text-center text-white sm:px-8 sm:py-8">
                  <IslamicPattern className="text-white/[0.06]" />
                  <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4">
                    <StarOrnament className="size-6 text-sidebar-primary" />
                    <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
                      Penerimaan Murid Baru Telah Dibuka
                    </h2>
                    <p className="text-sm text-white/80 sm:text-base">
                      Bergabunglah bersama keluarga besar {school.name}. Daftar online, unggah
                      berkas, dan pantau hasil seleksi dari rumah.
                    </p>
                    <Button
                      asChild
                      size="lg"
                      className="mt-2 h-12 w-full rounded-full bg-sidebar-primary px-8 text-sidebar-primary-foreground hover:bg-sidebar-primary/90 sm:w-auto"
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
      </main>
    </>
  );
}
