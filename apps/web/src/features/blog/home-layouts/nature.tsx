import { ArrowRight, GraduationCap, Leaf, Sprout, TreePine } from 'lucide-react';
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
  postHref,
  ppdbHref,
  type HomeLayoutProps,
} from './utils';

const BLOBS = [
  'rounded-[60%_40%_55%_45%/50%_60%_40%_50%]',
  'rounded-[45%_55%_40%_60%/55%_45%_60%_40%]',
  'rounded-[50%_50%_60%_40%/40%_55%_45%_60%]',
];

const NATURE_ICONS = [Leaf, Sprout, TreePine];

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
        <Leaf className="size-4" aria-hidden="true" />
        {kicker}
      </div>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-balance text-emerald-950 sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

export function NatureHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, latestPosts } = data;
  const highlights = website.highlights ?? [];
  const statItems = buildStats(data, terms);
  const leader = leaderTitle(website, terms);

  return (
    <div className="bg-[#f6f4ec] text-emerald-950">
      <section id="beranda" className="mx-auto max-w-6xl px-4 pt-10 pb-14 md:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-800/10 px-4 py-1.5 text-sm font-medium text-emerald-800">
              <Sprout className="size-4" aria-hidden="true" />
              {website.tagline || school.name}
            </span>
            <h1 className="text-[clamp(2rem,7vw,3.75rem)] leading-[1.05] font-bold tracking-tight text-balance">
              {heroTitle}
            </h1>
            {website.heroSubtitle && (
              <p className="max-w-lg text-lg leading-relaxed text-emerald-950/70">
                {website.heroSubtitle}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              {data.ppdbOpen && (
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full bg-emerald-800 px-6 text-white hover:bg-emerald-900"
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
                className="h-12 rounded-full border-emerald-800/30 bg-transparent px-6 text-emerald-900 hover:bg-emerald-800/10"
              >
                <Link to={blogHref(school.slug)}>
                  Berita {terms.unit}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative lg:col-span-6">
            <div
              aria-hidden="true"
              className={`absolute inset-6 -rotate-6 bg-emerald-300/50 ${BLOBS[1]}`}
            />
            <CoverImage
              src={website.heroImageUrl}
              alt=""
              eager
              className={`relative aspect-square w-full ${BLOBS[0]}`}
              fallback={
                <div className="flex size-full items-center justify-center bg-emerald-800">
                  <TreePine className="size-20 text-emerald-200" aria-hidden="true" />
                </div>
              }
            />
          </div>
        </div>
      </section>

      {statItems.length > 0 && (
        <section aria-label={`Data ${terms.unit.toLowerCase()}`} className="mx-auto max-w-6xl px-4">
          <dl className="flex flex-wrap justify-center gap-3 rounded-[2rem] bg-emerald-900 p-3 text-white sm:justify-between">
            {statItems.map((item, idx) => {
              const Icon = NATURE_ICONS[idx % NATURE_ICONS.length];
              return (
                <div
                  key={item.key}
                  className="flex min-w-36 flex-1 items-center gap-3 rounded-3xl bg-white/5 px-5 py-4"
                >
                  <Icon className="size-6 shrink-0 text-emerald-300" aria-hidden="true" />
                  <div className="flex flex-col-reverse">
                    <dt className="text-xs text-emerald-100/70">{item.label}</dt>
                    <dd className="text-2xl font-bold tabular-nums">{formatNumber(item.value)}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </section>
      )}

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-20 px-4 py-16 md:gap-24">
        {hasPrincipal(data) && (
          <section id="sambutan" className="scroll-mt-24">
            <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
              <div className="mx-auto md:col-span-5">
                <PrincipalPhoto
                  url={website.principalPhotoUrl}
                  name={website.principalName || leader}
                  className={`aspect-square w-64 border-8 border-white shadow-lg sm:w-72 ${BLOBS[2]}`}
                />
              </div>
              <div className="flex flex-col gap-5 md:col-span-7">
                <Heading kicker={`Sambutan ${leader}`} title={`Selamat datang di ${school.name}`} />
                {website.principalMessage && (
                  <Paragraphs
                    text={website.principalMessage}
                    className="leading-relaxed text-emerald-950/75"
                  />
                )}
                <div className="border-l-4 border-emerald-600 pl-4">
                  <div className="font-semibold">{website.principalName || leader}</div>
                  <div className="text-sm text-emerald-950/60">{leader}</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {hasVisionMission(data) && (
          <section
            id="visi-misi"
            className="scroll-mt-24 rounded-[2.5rem] bg-white p-6 shadow-sm sm:p-12"
          >
            <Heading kicker="Akar & Tujuan" title={`Visi & Misi ${terms.unit}`} />
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {website.vision && (
                <div className="flex flex-col gap-3 rounded-[2rem] bg-emerald-50 p-6 sm:p-8">
                  <Sprout className="size-8 text-emerald-600" aria-hidden="true" />
                  <div className="text-sm font-semibold text-emerald-700">Visi</div>
                  <p className="text-xl leading-relaxed font-medium text-pretty">
                    {website.vision}
                  </p>
                </div>
              )}
              {website.missions.length > 0 && (
                <ol className="flex flex-col gap-3">
                  {website.missions.map((m, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Leaf className="mt-1 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="min-w-0 leading-relaxed wrap-break-word text-emerald-950/75">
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
              <p className="max-w-md text-emerald-950/65">{terms.programDescription}</p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {majors.map((major, idx) => (
                <article key={major.code} className="flex flex-col items-center gap-4 text-center">
                  <CoverImage
                    src={major.imageUrl}
                    alt={major.name}
                    className={`aspect-square w-52 ${BLOBS[idx % BLOBS.length]}`}
                    fallback={
                      <div className="flex size-full items-center justify-center bg-emerald-200">
                        <span className="text-2xl font-bold text-emerald-800">{major.code}</span>
                      </div>
                    }
                  />
                  <h3 className="text-lg font-bold">{major.name}</h3>
                  {major.summary && (
                    <p className="line-clamp-3 text-sm leading-relaxed text-emerald-950/65">
                      {major.summary}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {highlights.length > 0 && (
          <section className="flex flex-col gap-8">
            <Heading kicker="Keunggulan" title="Tumbuh bersama alam & karakter" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((h, idx) => {
                const Icon = NATURE_ICONS[idx % NATURE_ICONS.length];
                return (
                  <div
                    key={`${h.title}-${idx}`}
                    className="flex flex-col gap-3 rounded-[2rem] border border-emerald-900/10 bg-white p-6"
                  >
                    <Icon className="size-7 text-emerald-600" aria-hidden="true" />
                    <h3 className="font-bold">{h.title}</h3>
                    {h.description && (
                      <p className="text-sm leading-relaxed text-emerald-950/65">{h.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Heading kicker="Kabar Terbaru" title="Berita & Kegiatan" />
            <Link
              to={blogHref(school.slug)}
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-emerald-800 hover:underline"
            >
              Semua berita
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {latestPosts.length === 0 ? (
            <p className="rounded-[2rem] border border-dashed border-emerald-900/20 py-12 text-center text-sm text-emerald-950/60">
              Belum ada berita yang dipublikasikan.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {latestPosts.slice(0, 4).map((post) => (
                <article
                  key={post.id}
                  className="group flex gap-4 rounded-[2rem] bg-white p-3 shadow-sm"
                >
                  <CoverImage
                    src={post.coverImageUrl}
                    alt=""
                    className="aspect-square w-28 shrink-0 rounded-3xl sm:w-36"
                    imgClassName="transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                  <div className="flex min-w-0 flex-col justify-center gap-1.5 py-2 pr-2">
                    <PostMeta post={post} className="text-emerald-700" />
                    <h3 className="line-clamp-3 leading-snug font-bold">
                      <Link
                        to={postHref(school.slug, post.slug)}
                        className="hover:text-emerald-700 hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {data.ppdbOpen && (
          <section className="relative overflow-hidden rounded-[2.5rem] bg-emerald-700 px-6 py-12 text-white sm:px-12">
            <Leaf
              className="absolute -right-6 -bottom-6 size-48 rotate-12 text-white/10"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="text-2xl font-bold sm:text-3xl">
                  SPMB {stats.activeAcademicYear ? `TA ${stats.activeAcademicYear}` : ''} telah
                  dibuka
                </h2>
                <p className="mt-2 text-emerald-50/85">
                  Daftar secara online, unggah berkas, dan pantau status seleksi dari mana saja.
                </p>
              </div>
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full bg-white px-6 text-emerald-800 hover:bg-emerald-50"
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
