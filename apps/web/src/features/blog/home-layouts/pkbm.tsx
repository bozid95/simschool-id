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

function SectionTitle({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="max-w-2xl">
      <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-primary uppercase">
        <span className="h-0.5 w-6 bg-primary" aria-hidden="true" />
        {eyebrow}
      </div>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-balance text-slate-900 sm:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">{subtitle}</p>
      )}
    </div>
  );
}

export function PkbmHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const surface = THEME_SURFACES.pkbm;
  const bands = createBandPicker(surface.light, surface.tinted, 'tinted');
  const statsBand = statItems.length > 0 ? bands.next() : '';
  const principalBand = hasPrincipal(data) ? bands.next() : '';
  const visionBand = hasVisionMission(data) ? bands.next() : '';
  const programBand = bands.next();
  const newsBand = bands.next();

  return (
    <>
      <section
        id="beranda"
        className="relative overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-slate-950 text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-sidebar-primary/20 blur-3xl"
        />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:py-16 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <Reveal variant="classic" immediate delay={0} className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                {stats.activeAcademicYear && (
                  <span className="inline-flex items-center rounded-full border border-sidebar-primary/50 bg-sidebar-primary/15 px-3 py-1 text-xs font-semibold tracking-wide text-amber-100">
                    Tahun Ajaran {stats.activeAcademicYear}
                  </span>
                )}
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
                  Paket A &middot; Paket B &middot; Paket C
                </span>
              </div>

              <h1 className="text-[clamp(1.9rem,6vw,2.75rem)] leading-[1.12] font-extrabold tracking-tight text-balance sm:text-5xl">
                {heroTitle}
              </h1>

              {website.heroSubtitle && (
                <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
                  {website.heroSubtitle}
                </p>
              )}
            </Reveal>

            <Reveal variant="classic" immediate delay={120}>
              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                {data.ppdbOpen && (
                  <Button
                    asChild
                    size="lg"
                    className="h-11 bg-sidebar-primary font-semibold text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                  >
                    <Link to={ppdbHref(school.slug)}>Daftar {terms.student} Baru</Link>
                  </Button>
                )}
                <Button
                  asChild
                  size="lg"
                  variant={data.ppdbOpen ? 'outline' : 'default'}
                  className={
                    data.ppdbOpen
                      ? 'h-11 border-white/35 bg-white/5 text-white hover:bg-white/15 hover:text-white'
                      : 'h-11 bg-white text-slate-950 hover:bg-white/90'
                  }
                >
                  <a href="#program">
                    Lihat {terms.program}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal variant="classic" immediate delay={180} className="lg:col-span-5">
            {heroSlides.length > 0 ? (
              <div className="overflow-hidden rounded-2xl border-2 border-white/20 bg-black/20 shadow-2xl">
                <HeroImageSlideshow
                  slides={heroSlides}
                  alt={heroTitle}
                  variant="framed"
                  className="w-full aspect-[16/10]"
                  imageClassName={HERO_MEDIA_MOTION_CLASS}
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
                <div className="text-xs font-bold tracking-widest text-amber-200 uppercase">
                  Pendidikan Kesetaraan
                </div>
                <p className="mt-2 text-xl font-bold leading-snug text-white">
                  Ijazah Resmi &amp; Jadwal Belajar Fleksibel
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Mendukung pembelajaran tatap muka, tutorial, dan mandiri bagi pekerja maupun
                  peserta belajar dari berbagai usia.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {['Paket A (Setara SD)', 'Paket B (Setara SMP)', 'Paket C (Setara SMA)'].map(
                    (label) => (
                      <span
                        key={label}
                        className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        {label}
                      </span>
                    ),
                  )}
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {statItems.length > 0 && (
        <section
          aria-label={`Statistik ${terms.unit}`}
          className={`border-t ${surface.borderLight} ${statsBand}`}
        >
          <dl
            className={`mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-slate-200/80 sm:divide-y-0 ${STAT_COLS[statItems.length]}`}
          >
            {statItems.map((item) => (
              <div key={item.label} className="px-4 py-6 text-center">
                <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  {item.label}
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-primary tabular-nums sm:text-3xl">
                  <AnimatedCounter value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {hasPrincipal(data) && (
        <section
          id="sambutan"
          className={`scroll-mt-24 border-t ${surface.borderLight} ${principalBand} py-10 md:py-12`}
        >
          <Reveal variant="classic">
            <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 md:grid-cols-12">
              <div className="md:col-span-3">
                <PrincipalPhoto
                  url={website.principalPhotoUrl}
                  name={website.principalName}
                  className="mx-auto aspect-4/5 w-40 overflow-hidden rounded-2xl border-4 border-white shadow-lg sm:w-48 md:mx-0 md:w-56"
                />
              </div>
              <div className="md:col-span-9">
                <SectionTitle
                  eyebrow={`Sambutan ${leader}`}
                  title={website.principalName || leader}
                />
                {website.principalMessage && (
                  <div className="mt-4 space-y-3 text-base leading-relaxed text-slate-700">
                    <Paragraphs text={website.principalMessage} />
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {hasVisionMission(data) && (
        <section
          id="visi-misi"
          className={`scroll-mt-24 border-t ${surface.borderLight} ${visionBand} py-10 md:py-12`}
        >
          <Reveal variant="classic">
            <div className="mx-auto max-w-6xl px-4">
              <SectionTitle eyebrow="Arah Lembaga" title={`Visi & Misi ${terms.unit}`} />
              <div className="mt-8 grid gap-6 lg:grid-cols-12">
                {website.vision && (
                  <div className="flex flex-col justify-center rounded-2xl bg-sidebar p-5 text-white sm:p-6 lg:col-span-5">
                    <span className="text-xs font-bold tracking-widest text-sidebar-primary uppercase">
                      Visi
                    </span>
                    <blockquote className="mt-3 text-lg leading-relaxed font-semibold sm:text-xl">
                      &ldquo;{website.vision}&rdquo;
                    </blockquote>
                  </div>
                )}
                {(website.missions?.length ?? 0) > 0 && (
                  <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6 lg:col-span-7">
                    <span className="text-xs font-bold tracking-widest text-primary uppercase">
                      Misi
                    </span>
                    <ol className="mt-4 space-y-3">
                      {website.missions.map((mission, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-base"
                        >
                          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                            {idx + 1}
                          </span>
                          <span>{mission}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              {highlights.length > 0 && (
                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {highlights.map((item, idx) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-xl border border-border border-l-4 border-l-primary bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:gap-2.5 sm:p-5"
                    >
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                        {item.description && (
                          <p className="text-sm leading-relaxed text-slate-600">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </section>
      )}

      <section
        id="program"
        className={`scroll-mt-24 border-t ${surface.borderLight} ${programBand} py-10 md:py-12`}
      >
        <Reveal variant="classic">
          <div className="mx-auto max-w-6xl px-4">
            <SectionTitle
              eyebrow="Layanan Pendidikan"
              title={website.programsTitle || terms.program}
              subtitle={terms.programDescription}
            />
            {majors.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                {majors.map((major) => (
                  <article
                    key={major.code || major.name}
                    className="flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                  >
                    {major.imageUrl && (
                      <CoverImage
                        src={major.imageUrl}
                        alt={major.name}
                        className="size-20 shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-full sm:rounded-none"
                      />
                    )}
                    <div className="flex min-w-0 flex-1 flex-col sm:p-4">
                      {major.code && (
                        <span className="w-fit rounded-md bg-primary/10 px-2 py-0.5 text-xs font-bold tracking-wide text-primary">
                          {major.code}
                        </span>
                      )}
                      <h3 className="mt-1.5 text-base font-bold text-slate-900 sm:mt-2">
                        {major.name}
                      </h3>
                      {major.summary && (
                        <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {major.summary}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
                Daftar {terms.program} (Paket A, Paket B, Paket C) akan segera ditampilkan.
              </div>
            )}
          </div>
        </Reveal>
      </section>

      <section
        id="berita"
        className={`scroll-mt-24 border-t ${surface.borderLight} ${newsBand} py-10 md:py-12`}
      >
        <Reveal variant="classic">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionTitle
                eyebrow="Publikasi & Pengumuman"
                title={`Kabar Terbaru ${terms.unit}`}
              />
              <Button asChild variant="outline" size="sm">
                <Link to={blogHref(school.slug)}>
                  Lihat semua kabar
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            {latestPosts.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {latestPosts.slice(0, 6).map((post) => (
                  <article
                    key={post.id}
                    className="flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
                  >
                    {post.coverImageUrl && (
                      <Link to={postHref(school.slug, post.slug)} className="block shrink-0">
                        <CoverImage
                          src={post.coverImageUrl}
                          alt={post.title}
                          className="size-24 shrink-0 overflow-hidden rounded-lg sm:h-36 sm:w-full sm:rounded-none"
                        />
                      </Link>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col sm:p-4">
                      <PostMeta post={post} />
                      <h3 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-slate-900 sm:mt-2">
                        <Link
                          to={postHref(school.slug, post.slug)}
                          className="hover:text-primary hover:underline"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      {post.excerpt && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:mt-2 sm:line-clamp-3 sm:text-sm">
                          {post.excerpt}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                Belum ada kabar atau pengumuman yang diterbitkan.
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {data.ppdbOpen && (
        <section className={`border-t ${surface.borderDark} bg-sidebar py-10 text-white`}>
          <Reveal variant="classic">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4">
              <div className="max-w-2xl">
                <div className="text-xs font-bold tracking-widest text-amber-200 uppercase">
                  Penerimaan {terms.student} Baru
                </div>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
                  Lanjutkan Pendidikan Bersama {school.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                  Pendaftaran {terms.program} dibuka secara daring dengan alur yang mudah dan
                  transparan.
                </p>
              </div>
              <Button
                asChild
                size="lg"
                className="h-11 bg-sidebar-primary font-semibold text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
              >
                <Link to={ppdbHref(school.slug)}>
                  Daftar Online Sekarang
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </section>
      )}
    </>
  );
}
