import { ArrowRight, GraduationCap, Newspaper, Star } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { leaderTitle } from '../site-terms';
import { CoverImage, Paragraphs, PostMeta, PrincipalPhoto } from './shared';
import {
  blogHref,
  buildStats,
  formatNumber,
  hasPrincipal,
  hasVisionMission,
  PILLAR_ICONS,
  postHref,
  ppdbHref,
  STAT_COLS,
  type HomeLayoutProps,
} from './utils';

const TINTS = [
  { card: 'bg-sky-100', ink: 'text-sky-700', solid: 'bg-sky-400' },
  { card: 'bg-amber-100', ink: 'text-amber-700', solid: 'bg-amber-400' },
  { card: 'bg-rose-100', ink: 'text-rose-700', solid: 'bg-rose-400' },
  { card: 'bg-emerald-100', ink: 'text-emerald-700', solid: 'bg-emerald-400' },
  { card: 'bg-violet-100', ink: 'text-violet-700', solid: 'bg-violet-400' },
];
const tint = (i: number) => TINTS[i % TINTS.length];

function Heading({ kicker, title, center }: { kicker: string; title: string; center?: boolean }) {
  return (
    <div className={center ? 'text-center' : ''}>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-700">
        <Star className="size-3.5 fill-current" aria-hidden="true" />
        {kicker}
      </span>
      <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-balance text-slate-800 sm:text-4xl">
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

  return (
    <div className="bg-background">
      <section id="beranda" className="relative">
        <div className="relative h-56 w-full overflow-hidden bg-primary sm:h-64 md:h-72">
          {website.heroImageUrl ? (
            <img
              src={website.heroImageUrl}
              alt={school.name}
              loading="eager"
              className="size-full object-cover"
            />
          ) : (
            <div className="size-full bg-linear-to-r from-sky-600 via-primary to-amber-500" />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-slate-950/50 via-transparent to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto -mt-16 max-w-4xl px-4 sm:-mt-20">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-200/80 bg-white px-6 py-6 text-center shadow-xl sm:px-8 sm:py-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold tracking-wide text-amber-800 uppercase">
              <Star className="size-3.5 fill-current" aria-hidden="true" />
              {website.tagline || school.name}
            </span>
            <h1 className="max-w-3xl text-[clamp(1.875rem,6vw,3.1rem)] leading-[1.1] font-extrabold tracking-tight text-balance text-slate-900">
              {heroTitle}
            </h1>
            {website.heroSubtitle && (
              <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {website.heroSubtitle}
              </p>
            )}
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row sm:flex-wrap">
              {data.ppdbOpen && (
                <Button asChild size="lg" className="h-12 rounded-xl px-7 text-base font-bold">
                  <Link to={ppdbHref(school.slug)}>
                    <GraduationCap className="size-5" aria-hidden="true" />
                    Daftar Sekarang
                  </Link>
                </Button>
              )}
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-slate-300 bg-white px-7 text-base font-bold text-slate-800 hover:bg-slate-50"
              >
                <Link to={blogHref(school.slug)}>
                  <Newspaper className="size-5" aria-hidden="true" />
                  Kabar {terms.unit}
                </Link>
              </Button>
            </div>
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
                  <dd className="text-3xl font-extrabold text-slate-800 tabular-nums">
                    {formatNumber(item.value)}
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
            className="w-full scroll-mt-24 border-t border-border/75 bg-amber-50/45 py-10 md:py-12"
          >
            <div className="mx-auto max-w-6xl px-4">
              <div className="rounded-2xl border border-amber-200/60 bg-white p-5 shadow-sm sm:p-8">
                <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <PrincipalPhoto
                      url={website.principalPhotoUrl}
                      name={website.principalName || leader}
                      className="size-44 rounded-full border-4 border-sky-100"
                    />
                    <div>
                      <div className="font-extrabold text-slate-800">
                        {website.principalName || leader}
                      </div>
                      <div className="text-sm text-slate-500">{leader}</div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 md:col-span-2">
                    <Heading kicker={`Sambutan ${leader}`} title={`Selamat datang di ${school.name}`} />
                    {website.principalMessage && (
                      <Paragraphs
                        text={website.principalMessage}
                        className="text-base leading-relaxed text-slate-600"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {highlights.length > 0 && (
          <section className="w-full border-t border-border/75 bg-background py-10 md:py-12">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
              <Heading kicker="Keunggulan" title={`Kenapa ${school.name}?`} center />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {highlights.map((h, idx) => {
                  const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                  return (
                    <div
                      key={`${h.title}-${idx}`}
                      className={`flex flex-col gap-3 rounded-2xl p-5 ${tint(idx).card}`}
                    >
                      <div
                        className={`flex size-12 items-center justify-center rounded-2xl text-white ${tint(idx).solid}`}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-base font-extrabold text-slate-800">{h.title}</h3>
                      {h.description && (
                        <p className="text-sm leading-relaxed text-slate-600">{h.description}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {majors.length > 0 && (
          <section
            id="program"
            className="w-full scroll-mt-24 border-t border-border/75 bg-amber-50/45 py-10 md:py-12"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
              <Heading kicker={terms.program} title={terms.program} center />
              <p className="mx-auto -mt-3 max-w-xl text-center text-sm text-slate-600">
                {terms.programDescription}
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {majors.map((major, idx) => (
                  <article
                    key={major.code}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-transform motion-safe:hover:-translate-y-1"
                  >
                    <CoverImage
                      src={major.imageUrl}
                      alt={major.name}
                      className="h-28 w-full sm:h-32"
                      fallback={
                        <div
                          className={`flex size-full items-center justify-center ${tint(idx).card}`}
                        >
                          <span className={`text-2xl font-extrabold ${tint(idx).ink}`}>
                            {major.code}
                          </span>
                        </div>
                      }
                    />
                    <div className="flex flex-col gap-1 p-3.5 sm:p-4">
                      <h3 className="text-base font-extrabold text-slate-800">{major.name}</h3>
                      {major.summary && (
                        <p className="line-clamp-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {major.summary}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section
          id="berita"
          className="w-full scroll-mt-24 border-t border-border/75 bg-background py-10 md:py-12"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
              <Heading kicker="Kabar Terbaru" title="Cerita & Kegiatan" />
              <Button asChild variant="outline" className="h-11 rounded-xl border bg-white font-bold">
                <Link to={blogHref(school.slug)}>
                  Lihat semua
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            {latestPosts.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-amber-300 py-10 text-center text-sm text-slate-500">
                Belum ada berita yang dipublikasikan.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {latestPosts.slice(0, 6).map((post, idx) => (
                  <article
                    key={post.id}
                    className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
                  >
                    <CoverImage
                      src={post.coverImageUrl}
                      alt={post.title}
                      className={`h-36 w-full sm:h-40 ${tint(idx).card}`}
                      imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                    />
                    <div className="flex flex-col gap-2 p-4">
                      <PostMeta post={post} className={tint(idx).ink} />
                      <h3 className="line-clamp-2 leading-snug font-extrabold text-slate-800">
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
        </section>

        {hasVisionMission(data) && (
          <section
            id="visi-misi"
            className="w-full scroll-mt-24 border-t border-border/75 bg-amber-50/45 py-10 md:py-12"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4">
              <Heading kicker="Cita-cita Kami" title={`Visi & Misi ${terms.unit}`} center />
              {website.vision && (
                <div className="mx-auto max-w-3xl rounded-2xl bg-primary px-6 py-8 text-center text-white sm:px-10">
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
                        className={`flex size-10 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white ${tint(idx).solid}`}
                      >
                        {idx + 1}
                      </span>
                      <span className="min-w-0 pt-1.5 leading-relaxed wrap-break-word text-slate-700">
                        {m}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        )}
      </main>

      {data.ppdbOpen && (
        <section className="w-full border-t border-border/75 bg-background py-10 md:py-12">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 md:flex-row md:items-center">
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
        </section>
      )}
    </div>
  );
}
