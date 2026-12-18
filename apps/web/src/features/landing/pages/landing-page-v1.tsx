import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Layers,
  Mail,
  Menu,
  Puzzle,
  X,
} from 'lucide-react';

import { useEffect, useState } from 'react';

import { Link } from 'react-router';

import { applySchoolFavicon, usePageSeo } from '@/lib/seo';
import { moduleInfo } from '@/config/module-info';
import { MODULES } from '@/config/modules';

import { SectionHeading } from '../components/section-heading';
import {
  SEO_TITLE,
  SEO_DESCRIPTION,
  SITE_URL,
  CONTACT_EMAIL,
  FAQ,
  NAV,
  CONTACT_HREF,
  demoHref,
  HIGHLIGHTS,
  STEPS,
} from '../landing-content';

export function Component() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    applySchoolFavicon(null);
  }, []);

  usePageSeo({
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    canonicalPath: '/',
    imageUrl: '/og-image.png',
    siteName: 'SIMSchool',
    themeColor: '#172554',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}#organization`,
          name: 'SIMSchool',
          url: SITE_URL,
          logo: `${SITE_URL}favicon.svg`,
          email: CONTACT_EMAIL,
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}#website`,
          url: SITE_URL,
          name: 'SIMSchool',
          inLanguage: 'id-ID',
          publisher: { '@id': `${SITE_URL}#organization` },
        },
        {
          '@type': 'SoftwareApplication',
          name: 'SIMSchool',
          description: SEO_DESCRIPTION,
          url: SITE_URL,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Web',
          inLanguage: 'id-ID',
          featureList: MODULES.map((m) => m.name),
          publisher: { '@id': `${SITE_URL}#organization` },
        },
        {
          '@type': 'FAQPage',
          mainEntity: FAQ.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    },
  });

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
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/portal/login"
              className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:inline-flex"
            >
              Portal Siswa
            </Link>
            <Link
              to="/login"
              className="inline-flex h-10 items-center rounded-full bg-[#172554] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a]"
            >
              Masuk
            </Link>
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 md:hidden"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="border-t border-slate-200 px-4 py-3 md:hidden"
          >
            {[...NAV, { href: '/portal/login', label: 'Portal Siswa' }].map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {n.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_30rem_at_80%_-10%,rgb(251_191_36/0.18),transparent),radial-gradient(50rem_30rem_at_0%_0%,rgb(30_58_138/0.12),transparent)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#172554]/5 px-3 py-1 text-xs font-semibold text-[#1e3a8a] ring-1 ring-[#172554]/10">
                <Layers className="size-3.5" aria-hidden="true" />
                Untuk SD, SMP, SMA, SMK, MI, MTs, dan MA
              </span>
              <h1 className="mt-5 text-4xl leading-[1.1] font-bold tracking-tight text-balance md:text-5xl">
                <span className="relative whitespace-nowrap">
                  <span className="relative z-10">All-in-One</span>
                  <span
                    className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded bg-[#fbbf24]/50"
                    aria-hidden="true"
                  />
                </span>{' '}
                Modul <span className="text-[#1e3a8a]">Manajemen Sekolah</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
                Semua modul manajemen sekolah dalam satu aplikasi berbasis web: data siswa, keuangan
                & SPP, absensi, website sekolah, dan SPMB online — tidak perlu banyak aplikasi
                terpisah. Pilih modul sesuai kebutuhan, tambah kapan saja.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={CONTACT_HREF}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#172554] px-6 text-sm font-semibold text-white shadow-lg shadow-[#172554]/20 transition-colors hover:bg-[#1e3a8a]"
                >
                  <Mail className="size-4" aria-hidden="true" />
                  Hubungi Kami
                </a>
                {demoHref && (
                  <Link
                    to={demoHref}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-slate-800 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
                  >
                    Lihat Contoh Website Sekolah
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                {['Gratis & open source', 'Bisa dari HP', 'Modular & fleksibel'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-500" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
              <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-br from-[#fbbf24]/25 to-[#1e3a8a]/15 blur-2xl" />
              <div className="relative rounded-3xl bg-white p-5 shadow-2xl ring-1 shadow-slate-900/10 ring-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Ringkasan Keuangan</div>
                    <div className="text-sm font-semibold">Desember 2026</div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
                    +12% bulan ini
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <div className="text-xs text-slate-500">Terbayar</div>
                    <div className="mt-1 text-lg font-semibold">Rp 84,2 jt</div>
                  </div>
                  <div className="rounded-2xl bg-rose-50 p-3">
                    <div className="text-xs text-rose-500">Tunggakan</div>
                    <div className="mt-1 text-lg font-semibold text-rose-600">Rp 9,6 jt</div>
                  </div>
                </div>
                <div className="mt-4 flex h-24 items-end gap-1.5">
                  {[40, 55, 48, 70, 62, 80, 74, 92, 85, 96, 88, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-md bg-[#1e3a8a]/80"
                      style={{ height: `${h}%`, opacity: 0.35 + (i / 12) * 0.65 }}
                    />
                  ))}
                </div>
                <div className="mt-4 space-y-2">
                  {[
                    ['Kehadiran hari ini', '96%'],
                    ['Pendaftar SPMB', '128 siswa'],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-sm"
                    >
                      <span className="text-slate-600">{label}</span>
                      <span className="font-semibold">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="fitur" className="scroll-mt-20 bg-slate-50/70 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading
              eyebrow="Kenapa SIMSchool"
              title="Dibuat untuk kebutuhan sekolah di Indonesia"
              text="Sederhana dipakai oleh staf tata usaha, bendahara, dan guru — tanpa pelatihan panjang."
            />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {HIGHLIGHTS.map((h) => (
                <div
                  key={h.title}
                  className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[#172554]/5 text-[#1e3a8a]">
                    <h.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-semibold">{h.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{h.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="modul" className="scroll-mt-20 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading
              eyebrow="Modul"
              title="Mulai dari yang dibutuhkan, tambah kapan saja"
              text="Setiap modul bisa diaktifkan terpisah. Data tetap tersambung satu sama lain."
            />
            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {MODULES.map((m) => (
                <div
                  key={m.key}
                  className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 transition-shadow hover:shadow-md"
                >
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${moduleInfo(m.key).iconClass}`}
                  >
                    <m.icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold">{m.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {moduleInfo(m.key).description}
                    </p>
                  </div>
                </div>
              ))}
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Permintaan Modul Custom')}`}
                className="group flex items-start gap-3 rounded-2xl bg-[#172554] p-4 text-white shadow-sm transition-colors hover:bg-[#1e3a8a]"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#fbbf24]">
                  <Puzzle className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold">Modul Custom</h3>
                  <p className="mt-1 text-sm leading-relaxed text-blue-100">
                    Butuh fitur khusus? Kami bisa mengembangkannya.
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#fbbf24]">
                    Diskusikan
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </a>
            </div>
          </div>
        </section>

        <section id="cara-mulai" className="scroll-mt-20 bg-slate-50/70 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4">
            <SectionHeading eyebrow="Cara mulai" title="Tiga langkah sampai sekolah siap memakai" />
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#172554] text-sm font-bold text-[#fbbf24]">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="yayasan" className="scroll-mt-20 py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
            <div>
              <SectionHeading
                align="left"
                eyebrow="Gratis & Open Source"
                title="1 sekolah 1 VPS, atau banyak sekolah dalam 1 platform"
                text="Seluruh modul bebas digunakan tanpa biaya lisensi. Jalankan secara mandiri per sekolah atau dalam mode yayasan untuk mengelola banyak unit sekolah sekaligus."
              />
              <a
                href={CONTACT_HREF}
                className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#fbbf24] px-6 text-sm font-semibold text-[#172554] shadow-sm transition-colors hover:bg-amber-300"
              >
                <Mail className="size-4" aria-hidden="true" />
                Hubungi Pengembang
              </a>
            </div>
            <div className="flex flex-col gap-3">
              {FAQ.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 open:ring-[#1e3a8a]/20"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    {f.q}
                    <span className="text-xl leading-none text-slate-400 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-16 md:pb-24">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 rounded-[2rem] bg-[#172554] px-6 py-14 text-center text-white md:py-16">
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance md:text-4xl">
              Siap merapikan administrasi sekolah Anda?
            </h2>
            <p className="max-w-xl text-blue-100">
              Kirim email ke kami, ceritakan kebutuhan sekolah Anda, dan kami bantu sampai siap
              dipakai.
            </p>
            <a
              href={CONTACT_HREF}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#fbbf24] px-6 text-sm font-semibold text-[#172554] transition-colors hover:bg-amber-300"
            >
              <Mail className="size-4" aria-hidden="true" />
              {CONTACT_EMAIL}
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 md:flex-row">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-4 text-[#1e3a8a]" aria-hidden="true" />©{' '}
            {new Date().getFullYear()} SIMSchool · simschool.web.id
          </div>
          <nav aria-label="Tautan footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/login" className="hover:text-slate-900">
              Masuk Staf
            </Link>
            <Link to="/portal/login" className="hover:text-slate-900">
              Portal Siswa
            </Link>
            <a href={CONTACT_HREF} className="hover:text-slate-900">
              Kontak
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
