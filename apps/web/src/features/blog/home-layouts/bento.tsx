import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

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
  THEME_SURFACES,
  type HomeLayoutProps,
} from './utils';

function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/[0.06] px-3 py-1 text-[11px] font-semibold tracking-widest text-primary uppercase">
          {eyebrow}
        </div>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-balance text-foreground sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function BentoSection({
  id,
  band,
  border,
  children,
}: {
  id?: string;
  band: string;
  border: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-24 border-t ${border} ${band} py-12 md:py-16`}>
      <Reveal variant="classic">
        <div className="mx-auto max-w-6xl px-4">{children}</div>
      </Reveal>
    </section>
  );
}

const HERO_GLOW_STYLE = {
  background:
    'radial-gradient(65% 55% at 15% 10%, color-mix(in srgb, var(--primary) 38%, transparent), transparent 70%), radial-gradient(45% 45% at 90% 80%, color-mix(in srgb, var(--primary) 22%, transparent), transparent 75%)',
};

const HERO_FALLBACK_STYLE = {
  background: 'linear-gradient(135deg, color-mix(in srgb, var(--primary) 55%, #09090b), #09090b)',
};

export function BentoHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);
  const heroSlides = resolveHeroSlides(website);
  const surface = THEME_SURFACES.bento;
  const bands = createBandPicker(surface.light, surface.tinted, 'light');

  const principalBand = hasPrincipal(data) ? bands.next() : '';
  const visionBand = hasVisionMission(data) ? bands.next() : '';
  const programBand = majors.length > 0 ? bands.next() : '';
  const highlightsBand = highlights.length > 0 ? bands.next() : '';
  const newsBand = bands.next();
  const ctaBand = data.ppdbOpen ? bands.next() : '';

  const featuredPost = latestPosts[0] ?? null;
  const secondaryPosts = latestPosts.slice(1, 5);

  return (
    <>
      <section id="beranda" className="relative overflow-hidden bg-zinc-950 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={HERO_GLOW_STYLE} />
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 md:py-14">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-7 lg:col-span-7">
              <Reveal variant="classic" immediate delay={0} className="flex flex-col gap-5">
                <span className="inline-flex w-fit items-center rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold tracking-widest text-sidebar-primary uppercase">
                  {stats.activeAcademicYear ? `Tahun Ajaran ${stats.activeAcademicYear}` : terms.unit}
                </span>
                <h1 className="text-3xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
                  {heroTitle}
                </h1>
              </Reveal>

              <Reveal variant="classic" immediate delay={120} className="flex flex-col gap-6">
                {website.heroSubtitle && (
                  <p className="line-clamp-2 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                    {website.heroSubtitle}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  {data.ppdbOpen && (
                    <Button asChild size="lg" className="h-11 rounded-full px-6 font-semibold">
                      <Link to={ppdbHref(school.slug)}>
                        Daftar SPMB
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                  <Button
                    asChild
                    size="lg"
                    variant={data.ppdbOpen ? 'outline' : 'default'}
                    className={cn('h-11 rounded-full px-6', data.ppdbOpen ? 'border-white/20 bg-white/[0.05] text-white hover:bg-white/12 hover:text-white' : 'font-semibold')}
                  >
                    <Link to={blogHref(school.slug)}>
                      Berita &amp; Info
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </Reveal>
            </div>

            <div className="relative min-h-60 overflow-hidden rounded-3xl border border-white/12 bg-white/[0.04] sm:min-h-72 lg:col-span-5 lg:min-h-[340px]">
              <Reveal variant="classic" immediate delay={180} className="h-full">
                {heroSlides.length > 0 ? (
                  <HeroImageSlideshow
                    slides={heroSlides}
                    alt={heroTitle}
                    variant="framed"
                    className="size-full min-h-60 bg-zinc-900 sm:min-h-72 lg:min-h-[340px]"
                    imageClassName={HERO_MEDIA_MOTION_CLASS}
                  />
                ) : (
                  <div className="flex size-full min-h-60 items-center justify-center p-6 text-center sm:min-h-72 lg:min-h-[340px]" style={HERO_FALLBACK_STYLE}>
                    <span className="text-2xl font-bold tracking-tight text-white/90">{school.name}</span>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-zinc-950/80 to-transparent"
                />
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-2">
                  <span className="truncate rounded-full border border-white/20 bg-zinc-950/70 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                    {stats.activeAcademicYear ? `TA ${stats.activeAcademicYear}` : school.name}
                  </span>
                </div>
              </Reveal>
            </div>
          </div>

          {statItems.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {statItems.map((item, idx) => (
                <Reveal key={item.key} variant="classic" immediate delay={220 + idx * 60}>
                  <div
                    className={cn(
                      'flex h-full flex-col justify-between gap-3 rounded-2xl border p-5',
                      idx === 0
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-white/12 bg-white/[0.05] text-white backdrop-blur-sm',
                    )}
                  >
                    <div
                      className={cn(
                        'font-mono text-[11px] tracking-widest uppercase',
                        idx === 0 ? 'text-primary-foreground/80' : 'text-white/55',
                      )}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div>
                      <div className="text-3xl font-bold tracking-tight sm:text-4xl">
                        <AnimatedCounter value={item.value} />
                      </div>
                      <div
                        className={cn(
                          'mt-1 text-xs font-medium sm:text-sm',
                          idx === 0 ? 'text-primary-foreground/85' : 'text-white/70',
                        )}
                      >
                        {item.label}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {hasPrincipal(data) && (
        <BentoSection id="sambutan" band={principalBand} border={surface.borderLight}>
          <SectionHeader eyebrow="Sambutan Pimpinan" title={`Pesan dari ${leader}`} />
          <div className="mt-7 grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <div className="mx-auto flex w-full max-w-[260px] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-xs lg:col-span-4 lg:mx-0 lg:max-w-none">
              <div className="relative aspect-4/5 w-full overflow-hidden bg-muted lg:max-h-72">
                <PrincipalPhoto
                  url={website.principalPhotoUrl}
                  name={website.principalName || leader}
                  className="size-full"
                />
              </div>
              <div className="border-t border-border p-5">
                <div className="text-base font-bold tracking-tight text-foreground">
                  {website.principalName || leader}
                </div>
                <div className="mt-0.5 text-xs font-medium text-muted-foreground">{leader}</div>
              </div>
            </div>
            <div className="flex flex-col justify-center rounded-3xl border border-border border-l-4 border-l-primary bg-card p-5 shadow-xs sm:p-6 lg:col-span-8">
              {website.principalMessage ? (
                <Paragraphs
                  text={website.principalMessage}
                  className="text-sm leading-relaxed text-foreground/85 sm:text-base"
                />
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Selamat datang di website resmi {school.name}.
                </p>
              )}
            </div>
          </div>
        </BentoSection>
      )}

      {hasVisionMission(data) && (
        <BentoSection id="visi-misi" band={visionBand} border={surface.borderLight}>
          <SectionHeader eyebrow="Arah & Tujuan" title="Visi & Misi" />
          <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 p-5 text-white sm:p-6 lg:col-span-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full opacity-35 blur-3xl"
                style={{ background: 'var(--primary)' }}
              />
              <div className="relative z-10">
                <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-sidebar-primary uppercase">
                  Visi
                </span>
                <p className="mt-5 text-lg leading-relaxed font-semibold text-white/95 sm:text-xl">
                  {website.vision || `Menjadi ${terms.unit.toLowerCase()} unggulan dan adaptif.`}
                </p>
              </div>
              <div className="relative z-10 font-mono text-xs text-white/50">{school.name}</div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {website.missions.length > 0 ? (
                website.missions.map((mission, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/35 hover:shadow-md"
                  >
                    <span className="inline-flex w-fit rounded-lg bg-primary/[0.08] px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm leading-relaxed text-foreground/85">{mission}</p>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground sm:col-span-2">
                  Daftar misi akan segera diperbarui.
                </div>
              )}
            </div>
          </div>
        </BentoSection>
      )}

      {majors.length > 0 && (
        <BentoSection id="program" band={programBand} border={surface.borderLight}>
          <SectionHeader
            eyebrow={terms.program}
            title={website.programsTitle || `${terms.program} Unggulan`}
            subtitle={`Pilihan ${terms.program.toLowerCase()} terstruktur untuk mengembangkan potensi peserta didik.`}
          />
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {majors.map((major, idx) => {
              const isFeatured = idx === 0 && majors.length >= 3;
              return (
                <article
                  key={`${major.code}-${major.name}`}
                  className={cn(
                    'group flex flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-col sm:items-stretch sm:gap-0 sm:p-0',
                    isFeatured && 'lg:col-span-2 lg:flex-row',
                  )}
                >
                  {major.imageUrl && (
                    <CoverImage
                      src={major.imageUrl}
                      alt={major.name}
                      className={cn(
                        'size-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-full sm:rounded-none',
                        isFeatured ? 'sm:h-32 lg:h-auto lg:w-5/12' : 'sm:h-32',
                      )}
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:gap-3 sm:p-4">
                    <div>
                      {major.code && (
                        <span className="inline-flex rounded-md border border-primary/20 bg-primary/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-primary uppercase">
                          {major.code}
                        </span>
                      )}
                      <h3 className={cn('mt-1.5 font-bold tracking-tight text-foreground sm:mt-3', isFeatured ? 'text-base sm:text-xl lg:text-2xl' : 'text-base sm:text-lg')}>
                        {major.name}
                      </h3>
                      {major.summary && (
                        <p className={cn('mt-1 text-xs leading-relaxed text-muted-foreground sm:mt-2 sm:text-sm', isFeatured ? 'line-clamp-2 lg:line-clamp-4' : 'line-clamp-2 sm:line-clamp-3')}>
                          {major.summary}
                        </p>
                      )}
                    </div>
                    <div className="hidden font-mono text-[11px] text-muted-foreground sm:block">{String(idx + 1).padStart(2, '0')}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </BentoSection>
      )}

      {highlights.length > 0 && (
        <BentoSection band={highlightsBand} border={surface.borderLight}>
          <SectionHeader eyebrow="Keunggulan" title={`Mengapa ${school.name}`} />
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {highlights.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border p-4 transition-all duration-200 hover:shadow-md sm:flex-col sm:gap-2.5 sm:p-5',
                  idx === 0
                    ? 'border-primary/25 bg-primary/[0.07]'
                    : 'border-border bg-card shadow-xs hover:border-primary/35',
                )}
              >
                <span
                  className={cn(
                    'inline-flex shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold',
                    idx === 0 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold tracking-tight text-foreground sm:text-lg">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </BentoSection>
      )}

      <BentoSection id="berita" band={newsBand} border={surface.borderLight}>
        <SectionHeader
          eyebrow="Publikasi"
          title="Berita Terbaru"
          action={
            <Button asChild variant="outline" size="sm" className="rounded-full px-4">
              <Link to={blogHref(school.slug)}>
                Semua berita
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        {featuredPost ? (
          <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md lg:col-span-7">
              <Link to={postHref(school.slug, featuredPost.slug)} className="block">
                <CoverImage
                  src={featuredPost.coverImageUrl}
                  alt={featuredPost.title}
                  className="h-40 w-full sm:h-48"
                  imgClassName="transition-transform duration-300 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                <div>
                  <PostMeta post={featuredPost} className="text-muted-foreground" />
                  <h3 className="mt-2.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    <Link to={postHref(school.slug, featuredPost.slug)} className="hover:text-primary">
                      {featuredPost.title}
                    </Link>
                  </h3>
                  {featuredPost.excerpt && (
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {featuredPost.excerpt}
                    </p>
                  )}
                </div>
                <Link
                  to={postHref(school.slug, featuredPost.slug)}
                  className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Baca selengkapnya
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
            <div className="flex flex-col gap-3 lg:col-span-5">
              {secondaryPosts.length > 0 ? (
                secondaryPosts.map((post) => (
                  <article
                    key={post.id}
                    className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:gap-4 sm:p-4"
                  >
                    <Link to={postHref(school.slug, post.slug)} className="block size-20 shrink-0 overflow-hidden rounded-xl">
                      <CoverImage
                        src={post.coverImageUrl}
                        alt={post.title}
                        className="size-full"
                        imgClassName="transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <PostMeta post={post} className="text-muted-foreground" />
                      <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-foreground sm:text-base">
                        <Link to={postHref(school.slug, post.slug)} className="hover:text-primary">
                          {post.title}
                        </Link>
                      </h3>
                    </div>
                  </article>
                ))
              ) : (
                <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
                  Berita lainnya akan muncul di sini.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
            Belum ada berita yang diterbitkan.
          </div>
        )}
      </BentoSection>

      {data.ppdbOpen && (
        <BentoSection band={ctaBand} border={surface.borderLight}>
          <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-zinc-950 px-5 py-6 text-white sm:px-8 sm:py-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full opacity-35 blur-3xl"
              style={{ background: 'var(--primary)' }}
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-sidebar-primary uppercase">
                  SPMB Dibuka
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                  Siap Bergabung dengan {school.name}?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/75 sm:text-base">
                  Pendaftaran {terms.student.toLowerCase()} baru dilakukan secara daring dengan proses
                  yang cepat dan transparan.
                </p>
              </div>
              <Button asChild size="lg" className="h-11 shrink-0 rounded-full px-7 font-semibold">
                <Link to={ppdbHref(school.slug)}>
                  Daftar SPMB Sekarang
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </BentoSection>
      )}
    </>
  );
}
