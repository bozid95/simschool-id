import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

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

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function GoldRule() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-2 text-sidebar-primary">
      <span className="h-px w-10 bg-current" />
      <span className="size-1.5 rotate-45 bg-current" />
      <span className="h-px w-10 bg-current" />
    </div>
  );
}

function Heading({ kicker, title, dark }: { kicker: string; title: string; dark?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="text-xs tracking-[0.3em] text-sidebar-primary uppercase">{kicker}</div>
      <h2
        className={`font-serif text-3xl tracking-tight text-balance sm:text-4xl ${dark ? 'text-white' : 'text-slate-900'}`}
      >
        {title}
      </h2>
      <GoldRule />
    </div>
  );
}

const goldBtn =
  'inline-flex min-h-11 items-center gap-2 border border-sidebar-primary px-6 text-xs tracking-[0.2em] uppercase transition-colors';

export function PrestigeHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const [featured, ...rest] = latestPosts;
  const surface = THEME_SURFACES.prestige;
  const bands = createBandPicker(surface.light, surface.tinted, 'light');
  const principalBand = hasPrincipal(data) ? bands.next() : '';
  if (hasVisionMission(data)) bands.reset('light');
  const majorsBand = majors.length > 0 ? bands.next() : '';
  const highlightsBand = highlights.length > 0 ? bands.next() : '';
  const newsBand = bands.next();
  if (data.ppdbOpen) bands.reset('light');

  return (
    <div className="bg-background">
      <section
        id="beranda"
        className="relative flex min-h-[420px] items-center overflow-hidden bg-slate-950 text-white md:min-h-[520px] lg:min-h-[560px]"
      >
        {heroSlides.length > 0 && (
          <>
            <HeroImageSlideshow
              slides={heroSlides}
              alt={heroTitle}
              variant="background"
              className="absolute inset-0 bg-transparent"
              imageClassName={HERO_MEDIA_MOTION_CLASS}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-slate-950/75 via-slate-950/35 to-slate-950/15"
            />
          </>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-4 border border-sidebar-primary/30 md:inset-8"
        />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-8 py-12 text-center md:py-14">
          <Reveal
            variant="editorial"
            immediate
            delay={0}
            className="flex flex-col items-center gap-6"
          >
            <h1 className="font-serif text-[clamp(2.25rem,7vw,4rem)] leading-[1.08] text-balance">
              {heroTitle}
            </h1>
            <GoldRule />
            {website.heroSubtitle && (
              <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
                {website.heroSubtitle}
              </p>
            )}
          </Reveal>
          <Reveal variant="editorial" immediate delay={120}>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              {data.ppdbOpen ? (
                <>
                  <Link
                    to={ppdbHref(school.slug)}
                    className={`${goldBtn} justify-center bg-sidebar-primary text-slate-950 hover:bg-sidebar-primary/90`}
                  >
                    Pendaftaran Dibuka
                  </Link>
                  <Link
                    to={blogHref(school.slug)}
                    className={`${goldBtn} justify-center text-sidebar-primary hover:bg-white/5`}
                  >
                    Kabar {terms.unit}
                  </Link>
                </>
              ) : (
                <Link
                  to={blogHref(school.slug)}
                  className={`${goldBtn} justify-center bg-sidebar-primary text-slate-950 hover:bg-sidebar-primary/90`}
                >
                  Kabar {terms.unit}
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {statItems.length > 0 && (
        <section
          aria-label={`Data ${terms.unit.toLowerCase()}`}
          className="bg-slate-900 text-white"
        >
          <dl
            className={`mx-auto grid max-w-6xl grid-cols-2 divide-x divide-sidebar-primary/20 ${STAT_COLS[statItems.length]}`}
          >
            {statItems.map((item) => (
              <div
                key={item.key}
                className="flex flex-col-reverse items-center gap-1 px-4 py-6 text-center"
              >
                <dt className="text-xs tracking-[0.2em] text-white/60 uppercase">{item.label}</dt>
                <dd className="font-serif text-4xl text-sidebar-primary tabular-nums">
                  <AnimatedCounter value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <main className="flex flex-1 flex-col">
        {hasPrincipal(data) && (
          <section
            id="sambutan"
            className={`scroll-mt-24 border-t ${surface.borderLight} ${principalBand}`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
                <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12 md:gap-8">
                  <div className="mx-auto p-3 md:col-span-5">
                    <div className="relative">
                      <div
                        aria-hidden="true"
                        className="absolute -inset-2.5 border border-sidebar-primary/60"
                      />
                      <PrincipalPhoto
                        url={website.principalPhotoUrl}
                        name={website.principalName || leader}
                        className="relative aspect-4/5 w-40 sm:w-48 md:w-56"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-5 md:col-span-7">
                    <div className="text-xs tracking-[0.3em] text-sidebar-primary uppercase">
                      Sambutan {leader}
                    </div>
                    <h2 className="font-serif text-3xl tracking-tight text-slate-900 sm:text-4xl">
                      {website.principalName || leader}
                    </h2>
                    {website.principalMessage && (
                      <Paragraphs
                        text={website.principalMessage}
                        className="font-serif text-lg leading-relaxed text-slate-600"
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
            className={`scroll-mt-24 border-t ${surface.borderDark} bg-slate-950 px-4 py-10 text-white md:py-14`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto flex max-w-5xl flex-col gap-8">
                <Heading kicker="Arah & Tujuan" title={`Visi & Misi ${terms.unit}`} dark />
                {website.vision && (
                  <blockquote className="mx-auto max-w-3xl text-center font-serif text-2xl leading-relaxed text-pretty italic sm:text-3xl">
                    “{website.vision}”
                  </blockquote>
                )}
                {website.missions.length > 0 && (
                  <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {website.missions.map((m, idx) => (
                      <li
                        key={idx}
                        className="flex gap-5 border border-white/15 bg-white/[0.06] p-5"
                      >
                        <span className="w-8 shrink-0 font-serif text-xl text-sidebar-primary">
                          {ROMAN[idx] ?? idx + 1}
                        </span>
                        <span className="min-w-0 leading-relaxed wrap-break-word text-white/75">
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

        {majors.length > 0 && (
          <section
            id="program"
            className={`scroll-mt-24 border-t ${surface.borderLight} ${majorsBand}`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
                <Heading kicker={`${majors.length} Pilihan`} title={terms.program} />
                <p className="mx-auto mt-4 max-w-xl text-center text-slate-600">
                  {terms.programDescription}
                </p>
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {majors.map((major) => (
                    <article
                      key={major.code}
                      className="group flex flex-row items-center gap-3 border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                    >
                      <CoverImage
                        src={major.imageUrl}
                        alt={major.name}
                        className="size-20 shrink-0 overflow-hidden rounded-none sm:h-32 sm:w-full"
                        imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                        fallback={
                          <div className="flex size-full items-center justify-center bg-slate-900">
                            <span className="font-serif text-lg text-sidebar-primary sm:text-2xl">
                              {major.code}
                            </span>
                          </div>
                        }
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:border-t-2 sm:border-sidebar-primary sm:p-4">
                        <h3 className="font-serif text-base leading-snug text-slate-900">
                          {major.name}
                        </h3>
                        {major.summary && (
                          <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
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
            className={`border-t ${surface.borderLight} ${highlightsBand} px-4 py-10 md:py-14`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto max-w-6xl">
                <Heading kicker="Keunggulan" title={`Tradisi ${school.name}`} />
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {highlights.map((h, idx) => (
                    <div
                      key={`${h.title}-${idx}`}
                      className="flex items-start gap-3 border border-border bg-card p-4 text-left shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md sm:flex-col sm:items-center sm:gap-2.5 sm:p-5 sm:text-center"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-sidebar-primary font-serif text-lg text-sidebar-primary sm:size-14 sm:text-xl">
                        {ROMAN[idx] ?? idx + 1}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:items-center">
                        <h3 className="font-serif text-base text-slate-900 sm:text-lg">
                          {h.title}
                        </h3>
                        {h.description && (
                          <p className="text-sm leading-relaxed text-slate-600">{h.description}</p>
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
            <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-14">
              <Heading kicker="Warta" title="Berita & Kegiatan" />
              {latestPosts.length === 0 ? (
                <p className="mt-10 text-center text-sm text-slate-500">
                  Belum ada berita yang dipublikasikan.
                </p>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {featured && (
                    <article className="group border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:border-primary/45 hover:shadow-md lg:col-span-7">
                      <CoverImage
                        src={featured.coverImageUrl}
                        alt={featured.title}
                        className="aspect-16/10 max-h-48 w-full"
                        imgClassName="transition-transform duration-700 motion-safe:group-hover:scale-105"
                      />
                      <PostMeta
                        post={featured}
                        className="mt-5 tracking-widest text-sidebar-primary uppercase"
                      />
                      <h3 className="mt-2 font-serif text-2xl leading-snug text-slate-900 sm:text-3xl">
                        <Link to={postHref(school.slug, featured.slug)} className="hover:underline">
                          {featured.title}
                        </Link>
                      </h3>
                      {featured.excerpt && (
                        <p className="mt-2 line-clamp-3 text-slate-600">{featured.excerpt}</p>
                      )}
                    </article>
                  )}
                  <div className="flex flex-col divide-y divide-border/80 border border-border bg-card px-4 shadow-xs sm:px-5 lg:col-span-5">
                    {rest.slice(0, 4).map((post) => (
                      <article key={post.id} className="py-4">
                        <PostMeta post={post} className="tracking-wider text-slate-500 uppercase" />
                        <h3 className="mt-1.5 font-serif text-lg leading-snug text-slate-900">
                          <Link to={postHref(school.slug, post.slug)} className="hover:underline">
                            {post.title}
                          </Link>
                        </h3>
                      </article>
                    ))}
                    <Link
                      to={blogHref(school.slug)}
                      className="inline-flex min-h-11 items-center gap-2 py-4 text-xs tracking-[0.2em] text-slate-900 uppercase hover:text-sidebar-primary"
                    >
                      Seluruh warta
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </section>

        {data.ppdbOpen && (
          <section
            className={`border-t ${surface.borderDark} bg-slate-950 px-4 py-10 text-center text-white md:py-14`}
          >
            <Reveal variant="editorial">
              <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
                <GoldRule />
                <h2 className="font-serif text-3xl tracking-tight text-balance sm:text-4xl">
                  Penerimaan Murid Baru{' '}
                  {stats.activeAcademicYear ? `TA ${stats.activeAcademicYear}` : ''}
                </h2>
                <p className="text-white/70">
                  Daftar secara online, unggah berkas, dan pantau status seleksi dari mana saja.
                </p>
                <Link
                  to={ppdbHref(school.slug)}
                  className={`${goldBtn} bg-sidebar-primary text-slate-950 hover:bg-sidebar-primary/90`}
                >
                  Daftar Sekarang
                </Link>
              </div>
            </Reveal>
          </section>
        )}
      </main>
    </div>
  );
}
