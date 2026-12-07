import { ArrowRight, BookOpen, Code2, GitBranch, GraduationCap, Server } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { DOC_ARTICLES } from '@/features/system/guide/guide-articles';
import { GuideContent } from '@/features/system/guide/guide-content';
import { NAV_ITEMS } from '@/features/system/guide/guide-nav';
import { applySchoolFavicon, usePageSeo } from '@/lib/seo';

import { CONTACT_EMAIL, REPO_URL } from './landing-content';

const VALID_KEYS = new Set(NAV_ITEMS.map((item) => item.key));

export function Component() {
  const { topic } = useParams();
  const navigate = useNavigate();

  const activeKey = topic && VALID_KEYS.has(topic) ? topic : 'overview';
  const activeArticle = DOC_ARTICLES.find((a) => a.key === activeKey);

  useEffect(() => {
    applySchoolFavicon(null);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeKey]);

  usePageSeo({
    title: activeArticle
      ? `${activeArticle.title} — Panduan SIMSchool`
      : 'Dokumentasi & Panduan Pengguna — SIMSchool',
    description:
      activeArticle?.summary ??
      'Panduan lengkap penggunaan SIMSchool: pemasangan VPS, alur setup sekolah, 18 modul operasional, flowchart kerja, dan tanya jawab (Q&A).',
    canonicalPath: activeKey === 'overview' ? '/panduan' : `/panduan/${activeKey}`,
    imageUrl: '/og-image.png',
    siteName: 'SIMSchool',
    themeColor: '#172554',
  });

  const handleSelectTopic = (key: string) => {
    void navigate(key === 'overview' ? '/panduan' : `/panduan/${key}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-svh bg-white text-slate-900 antialiased">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="flex items-center gap-2.5" aria-label="SIMSchool — beranda">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#172554] text-[#fbbf24]">
              <GraduationCap className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">SIMSchool</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Beranda
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:inline-flex"
            >
              <Code2 className="size-4" aria-hidden="true" />
              GitHub
            </a>
            <Link
              to="/#mulai"
              className="inline-flex h-10 items-center rounded-full bg-[#172554] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a]"
            >
              Mulai
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-slate-200/80">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_22rem_at_90%_-10%,rgb(251_191_36/0.16),transparent),radial-gradient(45rem_20rem_at_0%_0%,rgb(30_58_138/0.10),transparent)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:flex-row md:items-end md:justify-between md:py-10">
          <div className="flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#172554]/5 px-3 py-1 text-xs font-semibold text-[#1e3a8a] ring-1 ring-[#172554]/10">
              <BookOpen className="size-3.5" aria-hidden="true" />
              Dokumentasi SIMSchool
            </span>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Dokumentasi &amp; Panduan Pengguna
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              Referensi pemasangan di VPS sendiri, alur setup sekolah, panduan lengkap 18 modul,
              flowchart operasional, dan tanya jawab (Q&amp;A).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectTopic('overview')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                activeKey === 'overview'
                  ? 'border-[#172554] bg-[#172554] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <GitBranch className="size-3.5" aria-hidden="true" />
              Alur Setup
            </button>
            <button
              type="button"
              onClick={() => handleSelectTopic('self-host')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                activeKey === 'self-host'
                  ? 'border-[#172554] bg-[#172554] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Server className="size-3.5" aria-hidden="true" />
              Pasang di VPS
            </button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <GuideContent activeKey={activeKey} onSelectTopic={handleSelectTopic} publicMode />

        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Siap mencoba SIMSchool di sekolah Anda?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pakai layanan SIMSchool Cloud tanpa repot, atau pasang gratis di VPS milik sekolah.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/#mulai"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#172554] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a]"
            >
              Mulai sekarang
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Code2 className="size-4" aria-hidden="true" />
              Lihat GitHub
            </a>
          </div>
        </div>
      </main>

      <footer className="mt-12 border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 md:flex-row">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-4 text-[#1e3a8a]" aria-hidden="true" />©{' '}
            {new Date().getFullYear()} SIMSchool · simschool.web.id
          </div>
          <nav aria-label="Tautan footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/" className="hover:text-slate-900">
              Beranda
            </Link>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-slate-900">
              GitHub
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-slate-900">
              Kontak
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
