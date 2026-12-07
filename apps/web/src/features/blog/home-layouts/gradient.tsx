import { ArrowRight, ArrowUpRight, GraduationCap, Quote } from 'lucide-react';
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

const GRAD = 'bg-linear-to-br from-primary to-sidebar-primary';
const GRAD_TEXT = 'bg-linear-to-r from-primary to-sidebar-primary bg-clip-text text-transparent';

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div>
      <div className={`text-sm font-bold ${GRAD_TEXT}`}>{kicker}</div>
      <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-balance text-slate-900 sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

export function GradientHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);

  return (
    <div className="bg-slate-50">
      <section
        id="beranda"
        className={`relative overflow-hidden ${GRAD} px-4 pt-16 pb-32 text-white md:pt-24 md:pb-40`}
      >
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-96 rounded-full bg-white/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-20 size-96 rounded-full bg-sidebar/40 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span className="w-fit rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-sm font-semibold backdrop-blur">
              {website.tagline || school.name}
            </span>
            <h1 className="text-[clamp(2.25rem,7vw,4rem)] leading-[1.03] font-extrabold tracking-tight text-balance">
              {heroTitle}
            </h1>
            {website.heroSubtitle && (
              <p className="max-w-lg text-lg leading-relaxed text-white/85">
                {website.heroSubtitle}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              {data.ppdbOpen && (
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-xl bg-white px-6 text-primary hover:bg-white/90"
                >
                  <Link to={ppdbHref(school.slug)}>
                    <GraduationCap className="size-4" aria-hidden="true" />
                    Daftar SPMB
                  </Link>
                </Button>
              )}
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-white/40 bg-white/10 px-6 text-white backdrop-blur hover:bg-white/20 hover:text-white"
              >
                <Link to={blogHref(school.slug)}>
                  Berita terbaru
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
          {website.heroImageUrl && (
            <div className="relative hidden lg:block">
              <div className="rotate-3 rounded-3xl border border-white/30 bg-white/10 p-3 backdrop-blur">
                <CoverImage
                  src={website.heroImageUrl}
                  alt=""
                  eager
                  className="aspect-4/3 -rotate-3 rounded-2xl"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {statItems.length > 0 && (
        <section
          aria-label={`Data ${terms.unit.toLowerCase()}`}
          className="relative z-10 mx-auto -mt-20 max-w-6xl px-4"
        >
          <dl
            className={`grid grid-cols-2 gap-3 rounded-3xl border border-white bg-white/80 p-3 shadow-xl shadow-primary/10 backdrop-blur-xl ${STAT_COLS[statItems.length]}`}
          >
            {statItems.map((item) => (
              <div key={item.key} className="flex flex-col-reverse gap-1 rounded-2xl p-5">
                <dt className="text-sm font-medium text-slate-500">{item.label}</dt>
                <dd className={`text-4xl font-extrabold tracking-tight tabular-nums ${GRAD_TEXT}`}>
                  {formatNumber(item.value)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-20 px-4 py-16 md:gap-24">
        {hasPrincipal(data) && (
          <section
            id="sambutan"
            className="relative scroll-mt-24 overflow-hidden rounded-3xl bg-white p-6 shadow-sm sm:p-10"
          >
            <Quote className="absolute top-6 right-6 size-24 text-primary/5" aria-hidden="true" />
            <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="flex flex-col items-center gap-3 md:col-span-4">
                <div className={`rounded-3xl p-1 ${GRAD}`}>
                  <PrincipalPhoto
                    url={website.principalPhotoUrl}
                    name={website.principalName || leader}
                    className="aspect-4/5 w-52 rounded-[1.3rem] bg-white"
                  />
                </div>
                <div className="text-center">
                  <div className="font-bold text-slate-900">{website.principalName || leader}</div>
                  <div className="text-sm text-slate-500">{leader}</div>
                </div>
              </div>
              <div className="flex flex-col gap-4 md:col-span-8">
                <Heading kicker={`Sambutan ${leader}`} title={`Selamat datang di ${school.name}`} />
                {website.principalMessage && (
                  <Paragraphs
                    text={website.principalMessage}
                    className="leading-relaxed text-slate-600"
                  />
                )}
              </div>
            </div>
          </section>
        )}

        {hasVisionMission(data) && (
          <section id="visi-misi" className="flex scroll-mt-24 flex-col gap-8">
            <Heading kicker="Arah Kami" title={`Visi & Misi ${terms.unit}`} />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              {website.vision && (
                <div
                  className={`flex flex-col justify-center gap-3 rounded-3xl p-8 text-white lg:col-span-2 ${GRAD}`}
                >
                  <div className="text-sm font-bold text-white/80">Visi</div>
                  <p className="text-xl leading-relaxed font-bold text-pretty">{website.vision}</p>
                </div>
              )}
              {website.missions.length > 0 && (
                <ol
                  className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${website.vision ? 'lg:col-span-3' : 'lg:col-span-5'}`}
                >
                  {website.missions.map((m, idx) => (
                    <li
                      key={idx}
                      className="flex flex-col gap-2 rounded-2xl bg-white p-5 shadow-sm"
                    >
                      <span className={`text-2xl font-extrabold tabular-nums ${GRAD_TEXT}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 text-sm leading-relaxed wrap-break-word text-slate-600">
                        {m}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        )}

        {majors.length > 0 && (
          <section id="program" className="flex scroll-mt-24 flex-col gap-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <Heading kicker={`${majors.length} pilihan`} title={terms.program} />
              <p className="max-w-md text-slate-600">{terms.programDescription}</p>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {majors.map((major) => (
                <article
                  key={major.code}
                  className="group relative aspect-4/5 overflow-hidden rounded-3xl bg-slate-900"
                >
                  <CoverImage
                    src={major.imageUrl}
                    alt={major.name}
                    className="absolute inset-0"
                    imgClassName="transition-transform duration-700 motion-safe:group-hover:scale-110"
                    fallback={<div className={`size-full ${GRAD}`} />}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/30 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-6 text-white">
                    <span className="w-fit rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold backdrop-blur">
                      {major.code}
                    </span>
                    <h3 className="text-xl font-extrabold">{major.name}</h3>
                    {major.summary && (
                      <p className="line-clamp-2 text-sm text-white/80">{major.summary}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {highlights.length > 0 && (
          <section className="flex flex-col gap-8">
            <Heading kicker="Keunggulan" title={`Kenapa memilih ${school.name}?`} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((h, idx) => {
                const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                return (
                  <div
                    key={`${h.title}-${idx}`}
                    className="flex flex-col gap-3 rounded-3xl bg-white p-6 shadow-sm transition-shadow hover:shadow-lg hover:shadow-primary/10"
                  >
                    <div
                      className={`flex size-12 items-center justify-center rounded-2xl text-white ${GRAD}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-bold text-slate-900">{h.title}</h3>
                    {h.description && (
                      <p className="text-sm leading-relaxed text-slate-600">{h.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Heading kicker="Kabar Terkini" title="Berita & Kegiatan" />
            <Button asChild variant="outline" className="h-11 rounded-xl bg-white">
              <Link to={blogHref(school.slug)}>
                Semua berita
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          {latestPosts.length === 0 ? (
            <p className="rounded-3xl border border-dashed py-12 text-center text-sm text-slate-500">
              Belum ada berita yang dipublikasikan.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestPosts.slice(0, 6).map((post) => (
                <article
                  key={post.id}
                  className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm"
                >
                  <CoverImage
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="aspect-video"
                    imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <PostMeta post={post} className="text-primary" />
                    <h3 className="line-clamp-2 leading-snug font-bold text-slate-900">
                      <Link
                        to={postHref(school.slug, post.slug)}
                        className="hover:text-primary hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <ArrowUpRight
                      className="mt-auto size-5 self-end text-slate-300 transition-colors group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {data.ppdbOpen && (
          <section
            className={`relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white sm:px-12 ${GRAD}`}
          >
            <div
              aria-hidden="true"
              className="absolute -top-20 left-1/2 size-80 -translate-x-1/2 rounded-full bg-white/15 blur-3xl"
            />
            <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4">
              <h2 className="text-3xl font-extrabold text-balance">
                SPMB {stats.activeAcademicYear ? `TA ${stats.activeAcademicYear}` : ''} sudah
                dibuka!
              </h2>
              <p className="text-white/85">
                Daftar secara online, unggah berkas, dan pantau status seleksi dari mana saja.
              </p>
              <Button
                asChild
                size="lg"
                className="mt-2 h-12 rounded-xl bg-white px-8 text-primary hover:bg-white/90"
              >
                <Link to={ppdbHref(school.slug)}>
                  Daftar Sekarang
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
