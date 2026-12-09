import {
  ArrowRight,
  Check,
  Cloud,
  Code2,
  Database,
  GitPullRequest,
  GraduationCap,
  Scale,
  Server,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, type MouseEvent } from 'react';
import { Link } from 'react-router';

import { moduleInfo } from '@/config/module-info';
import { MODULES } from '@/config/modules';
import { CodeBlock } from '@/features/system/guide/code-block';
import { applySchoolFavicon, usePageSeo } from '@/lib/seo';

import { DemoShowcase } from './components/demo-showcase';
import { HeroHighlightsTicker } from './components/hero-highlights-ticker';
import { HeroInstallBar } from './components/hero-install-bar';
import { LandingHeader } from './components/landing-header';
import { SectionHeading } from './components/section-heading';
import { ThemesShowcase } from './components/themes-showcase';
import {
  CONTACT_EMAIL,
  CONTACT_HREF,
  INSTALL_COMMAND,
  REPO_URL,
  SEO_DESCRIPTION,
  SEO_TITLE,
  SITE_URL,
} from './landing-content';

const PLANS = [
  {
    icon: Cloud,
    title: 'SIMSchool Cloud',
    tag: 'Tanpa repot',
    text: 'Tidak perlu server atau tenaga IT. Kami siapkan akun sekolah, bantu impor data, dan mengurus pembaruan, backup, serta keamanan.',
    items: [
      'Langsung pakai dari browser',
      'Bantuan impor data siswa',
      'Backup & pembaruan otomatis',
    ],
  },
  {
    icon: Server,
    title: 'Pasang di server sendiri',
    tag: 'Gratis',
    text: 'Pasang di VPS milik sekolah dengan satu perintah. Installer menyiapkan database, HTTPS, akun admin, dan backup harian.',
    items: [
      'Semua modul gratis — aktifkan yang diperlukan',
      'Data sepenuhnya di server sekolah',
      'Domain sendiri atau alamat gratis',
    ],
  },
];

function scrollToSection(id: string, behavior: ScrollBehavior = 'smooth') {
  const el = document.getElementById(id);
  if (!el) return;
  const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 64;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerHeight);
  window.scrollTo({ top, behavior });
}

export function Component() {
  useEffect(() => {
    applySchoolFavicon(null);
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      window.requestAnimationFrame(() => scrollToSection(hash, 'smooth'));
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollToSection(id, 'smooth');
    window.history.replaceState(null, '', `#${id}`);
  };

  const handleBrandClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  usePageSeo({
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    canonicalPath: '/',
    imageUrl: '/og-image.png',
    siteName: 'SIMSchool',
    themeColor: '#172554',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'SIMSchool',
      description: SEO_DESCRIPTION,
      url: SITE_URL,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Linux',
      inLanguage: 'id-ID',
      isAccessibleForFree: true,
      license: 'https://www.gnu.org/licenses/agpl-3.0.html',
      codeRepository: REPO_URL,
      keywords:
        'aplikasi manajemen sekolah gratis, aplikasi sekolah open source, free open source school management, sistem informasi manajemen sekolah gratis, ERP sekolah, AGPL-3.0',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'IDR',
        availability: 'https://schema.org/InStock',
      },
      featureList: MODULES.map((m) => m.name),
    },
  });

  return (
    <div className="min-h-svh overflow-x-clip bg-white text-slate-900 antialiased">
      <LandingHeader
        active="home"
        onAnchorClick={handleAnchorClick}
        onBrandClick={handleBrandClick}
      />

      <main>
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_80%_-10%,rgb(251_191_36/0.18),transparent),radial-gradient(50rem_30rem_at_0%_0%,rgb(30_58_138/0.12),transparent)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:gap-10 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
            <div className="text-center lg:col-span-6 lg:text-left">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#172554]/5 px-3 py-1 text-[11px] font-semibold text-[#1e3a8a] ring-1 ring-[#172554]/15 transition-colors hover:bg-[#172554]/10 sm:gap-2 sm:text-xs"
              >
                <Code2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Gratis &amp; Open Source (AGPL-3.0) · Lihat di GitHub</span>
                <ArrowRight className="size-3 shrink-0" aria-hidden="true" />
              </a>
              <h1 className="mt-4 text-3xl leading-[1.12] font-bold tracking-tight text-balance sm:mt-5 sm:text-5xl sm:leading-[1.08]">
                Satu aplikasi untuk{' '}
                <span className="relative sm:whitespace-nowrap">
                  <span className="relative z-10">semua kebutuhan</span>
                  <span
                    className="absolute inset-x-0 bottom-0.5 -z-0 h-2.5 rounded bg-[#fbbf24]/50 sm:bottom-1 sm:h-3"
                    aria-hidden="true"
                  />
                </span>{' '}
                sekolah
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:mt-5 sm:text-lg lg:mx-0">
                Aplikasi manajemen sekolah gratis untuk SD, SMP, SMA, SMK, hingga Madrasah. Pilih{' '}
                <strong className="text-slate-900">{MODULES.length} modul</strong> sesuai kebutuhan,
                atur hak akses peran, dan gunakan berbagai template website siap pakai.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3 lg:justify-start">
                <a
                  href="#demo"
                  onClick={(e) => handleAnchorClick(e, 'demo')}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#172554] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a] sm:h-12 sm:w-auto"
                >
                  Coba Demo
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
                <a
                  href="#modul"
                  onClick={(e) => handleAnchorClick(e, 'modul')}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full px-6 text-sm font-semibold text-slate-700 ring-1 ring-slate-300 transition-colors hover:bg-slate-50 sm:h-12 sm:w-auto"
                >
                  Lihat semua modul
                </a>
              </div>
              <HeroHighlightsTicker />
            </div>
            <div className="min-w-0 lg:col-span-6">
              <HeroInstallBar />
            </div>
          </div>
        </section>

        <DemoShowcase />

        <section id="modul" className="scroll-mt-16 py-12 sm:scroll-mt-20 sm:py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading
              eyebrow={`${MODULES.length} Modul Gratis`}
              title="Pilih modul yang Anda butuhkan"
              text="Setiap sekolah punya kebutuhan berbeda. Nyalakan modul yang dipakai sehari-hari agar menu staf tetap ringkas, dan aktifkan sisanya kapan saja."
            />
            <div className="mt-6 flex items-start gap-3.5 rounded-2xl border border-[#172554]/15 bg-[#172554]/[0.03] p-4 sm:mt-8 sm:items-center sm:px-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#172554] text-[#fbbf24]">
                <SlidersHorizontal className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    Nyalakan yang perlu, nonaktifkan yang belum dipakai
                  </p>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    100% Gratis
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Seluruh modul di bawah sudah termasuk gratis tanpa biaya tambahan. Anda bebas
                  mengatur modul mana yang aktif dari dashboard sekolah—ruang kerja guru dan admin
                  jadi lebih fokus dan tidak penuh menu yang belum terpakai.
                </p>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {MODULES.map((m) => (
                <Link
                  key={m.key}
                  to={`/panduan/${m.key}`}
                  className="group flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-[#1e3a8a]/30 active:scale-[0.99] sm:p-4"
                >
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${moduleInfo(m.key).iconClass}`}
                  >
                    <m.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-semibold text-slate-900">{m.name}</h3>
                      <ArrowRight
                        className="size-3.5 shrink-0 text-slate-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#1e3a8a]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {moduleInfo(m.key).description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <ThemesShowcase />

        <section
          id="mulai"
          className="scroll-mt-16 border-t border-slate-200/70 bg-slate-50/60 py-12 sm:scroll-mt-20 sm:py-16 md:py-24"
        >
          <div className="mx-auto max-w-5xl px-4">
            <SectionHeading
              eyebrow="Cara memakai"
              title="Pilih cara yang paling cocok"
              text="Aplikasinya sama. Bedanya hanya siapa yang mengurus servernya."
            />
            <div className="mt-8 grid gap-5 sm:mt-12 sm:gap-6 md:grid-cols-2">
              {PLANS.map((p) => (
                <div
                  key={p.title}
                  className="flex min-w-0 flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:rounded-3xl sm:p-6 md:p-8"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-2xl bg-[#172554] text-[#fbbf24] sm:size-11">
                      <p.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[#fbbf24]/20 px-3 py-1 text-xs font-semibold text-[#92400e]">
                      {p.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold sm:mt-5 sm:text-xl">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.text}</p>
                  <ul className="mt-4 space-y-2 text-sm sm:mt-5">
                    {p.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    {p.icon === Cloud ? (
                      <a
                        href={CONTACT_HREF}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#172554] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a] sm:w-auto"
                      >
                        Hubungi kami
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <div className="min-w-0 space-y-3">
                        <CodeBlock code={INSTALL_COMMAND} label="bash" className="mt-0" />
                        <Link
                          to="/panduan/self-host"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e3a8a] hover:underline"
                        >
                          Panduan pemasangan
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="open-source" className="scroll-mt-16 bg-[#172554] py-14 text-white sm:py-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <div className="text-xs font-semibold tracking-wider text-[#fbbf24] uppercase sm:text-sm">
                Gratis &amp; Open Source · AGPL-3.0
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl md:text-4xl">
                Kode terbuka, data sepenuhnya milik sekolah
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:mt-4 sm:text-base">
                SIMSchool dibangun secara terbuka agar sekolah di Indonesia dapat memakai,
                mempelajari, dan mengembangkan sistem manajemen sekolah secara gratis dan
                transparan.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:mt-12 md:grid-cols-3 md:gap-6">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fbbf24]/15 text-[#fbbf24]">
                  <Scale className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-white">Gratis &amp; Lisensi AGPL-3.0</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Seluruh {MODULES.length} modul bebas dipakai gratis di server sendiri, dapat
                  diaudit, dan bebas disesuaikan kebutuhan sekolah.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fbbf24]/15 text-[#fbbf24]">
                  <Database className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-white">Data Milik Sekolah Sepenuhnya</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Database PostgreSQL berjalan di server sekolah sendiri — mudah di-backup,
                  diekspor, dan dipindahkan kapan saja.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fbbf24]/15 text-[#fbbf24]">
                  <GitPullRequest className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-semibold text-white">Terbuka untuk Kontribusi</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Developer dan tim IT sekolah bisa ikut melaporkan bug, mengusulkan fitur, atau
                  mengirim Pull Request di GitHub.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-2.5 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-3">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#fbbf24] px-6 text-sm font-semibold text-[#172554] transition-colors hover:bg-amber-300 sm:w-auto"
              >
                <Code2 className="size-4" aria-hidden="true" />
                Buka Repository GitHub
              </a>
              <a
                href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
              >
                Panduan Kontribusi
              </a>
              <a
                href={`${REPO_URL}/issues`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
              >
                Lapor Bug / Usul Fitur
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-7 sm:py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center text-sm text-slate-500 sm:gap-4 md:flex-row md:text-left">
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <GraduationCap className="size-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
            <span>© {new Date().getFullYear()} SIMSchool · simschool.web.id</span>
            <a
              href={`${REPO_URL}/releases`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#172554]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1e3a8a] ring-1 ring-[#172554]/20 transition-colors hover:bg-[#172554]/15"
            >
              v{__APP_VERSION__}
            </a>
          </div>
          <nav
            aria-label="Tautan footer"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            <Link to="/tema" className="hover:text-slate-900">
              Tema
            </Link>
            <Link to="/panduan" className="hover:text-slate-900">
              Panduan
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
