import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Building2, GraduationCap, LogIn, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { PartnerLogoMarquee } from '@/components/partner-logo-marquee';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getInstitutionOption } from '@/lib/institution';
import { usePageSeo } from '@/lib/seo';

import {
  InstitutionFooter,
  InstitutionMapSection,
  InstitutionSchoolCard,
} from '../components/institution-landing-sections';
import { getPublicInstitutionPortal, type PublicInstitutionPortal } from '../institution-api';

export function InstitutionLandingView({ data }: { data: PublicInstitutionPortal }) {
  const { settings, schools } = data;
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');

  const title = settings.name.trim() || 'Portal Lembaga Pendidikan';
  const tagline =
    settings.tagline.trim() ||
    'Informasi resmi, pendaftaran peserta didik baru, dan layanan digital seluruh unit sekolah.';
  const primaryColor = settings.primaryColor || '#1e3a8a';
  const totalStudents = schools.reduce((sum, s) => sum + s.activeStudents, 0);
  const uniqueLevels = Array.from(
    new Set(schools.map((s) => getInstitutionOption(s.institutionType).label)),
  );
  const hasMedia = Boolean(settings.heroVideoUrl || settings.heroImageUrl);
  const hasTopContact = Boolean(settings.phone || settings.email);
  const hasMap = schools.some((s) => s.latitude !== null && s.longitude !== null);
  const partners = settings.partners ?? [];
  const hasPartners = partners.length > 0;

  const filteredSchools =
    selectedLevel === 'ALL'
      ? schools
      : schools.filter((s) => getInstitutionOption(s.institutionType).label === selectedLevel);

  usePageSeo({
    title,
    description: settings.description.trim() || tagline,
    imageUrl: settings.heroImageUrl || settings.logoUrl || undefined,
    themeColor: primaryColor,
  });

  return (
    <div className="flex min-h-svh flex-col bg-white text-slate-900">
      {hasTopContact && (
        <div className="bg-slate-950 text-xs text-slate-300">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {settings.phone && (
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Phone className="size-3 text-slate-400" aria-hidden="true" />
                  {settings.phone}
                </a>
              )}
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Mail className="size-3 text-slate-400" aria-hidden="true" />
                  {settings.email}
                </a>
              )}
            </div>
            {settings.address && (
              <div className="hidden truncate text-slate-400 md:block">{settings.address}</div>
            )}
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#" className="flex min-w-0 items-center gap-3">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={title}
                className="size-9 shrink-0 rounded-lg object-contain"
              />
            ) : (
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: primaryColor }}
              >
                <Building2 className="size-4.5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <div className="truncate text-sm leading-tight font-bold tracking-tight text-slate-900 sm:text-base">
                {title}
              </div>
              <div className="hidden truncate text-[11px] text-slate-500 sm:block">
                Portal Resmi Lembaga Pendidikan
              </div>
            </div>
          </a>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-6 text-sm md:flex">
            {settings.description.trim() && (
              <a
                href="#profil"
                className="font-medium text-slate-600 transition-colors hover:text-slate-950"
              >
                Profil
              </a>
            )}
            <a
              href="#unit-sekolah"
              className="font-medium text-slate-600 transition-colors hover:text-slate-950"
            >
              Unit Sekolah
            </a>
            {hasPartners && (
              <a
                href="#mitra"
                className="font-medium text-slate-600 transition-colors hover:text-slate-950"
              >
                Mitra
              </a>
            )}
            {hasMap && (
              <a
                href="#lokasi"
                className="font-medium text-slate-600 transition-colors hover:text-slate-950"
              >
                Lokasi
              </a>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" size="sm" className="rounded-lg">
              <Link to="/portal/login">
                <GraduationCap className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Portal Siswa</span>
                <span className="sm:hidden">Siswa</span>
              </Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="rounded-lg text-white"
              style={{ backgroundColor: primaryColor }}
            >
              <Link to="/login">
                <LogIn className="size-4" aria-hidden="true" />
                Masuk
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section
        className="relative flex min-h-[480px] flex-col justify-between overflow-hidden text-white sm:min-h-[540px]"
        style={hasMedia ? undefined : { backgroundColor: primaryColor }}
      >
        {settings.heroVideoUrl ? (
          <>
            <video
              autoPlay
              muted
              loop
              playsInline
              poster={settings.heroImageUrl || undefined}
              src={settings.heroVideoUrl}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-slate-950/75 via-slate-950/55 to-slate-950/80" />
          </>
        ) : settings.heroImageUrl ? (
          <>
            <img
              src={settings.heroImageUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-slate-950/75 via-slate-950/55 to-slate-950/80" />
          </>
        ) : null}

        <div className="relative mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-24">
          {settings.logoUrl && (
            <img
              src={settings.logoUrl}
              alt={title}
              className="mb-6 size-16 rounded-xl bg-white object-contain p-1.5 shadow-md"
            />
          )}

          <p className="text-xs font-semibold tracking-[0.2em] text-white/75 uppercase">
            Portal Resmi Lembaga Pendidikan
          </p>

          <h1 className="mt-3 text-3xl leading-[1.15] font-bold tracking-tight sm:text-5xl">
            {title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-xl">
            {tagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#unit-sekolah"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-slate-100"
            >
              Lihat Unit Sekolah
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <Link
              to="/portal/login"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/40 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <GraduationCap className="size-4" aria-hidden="true" />
              Portal Siswa &amp; Orang Tua
            </Link>
          </div>
        </div>

        <div className="relative border-t border-white/15 bg-slate-950/45 backdrop-blur-xs">
          <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-white/15 px-4 py-4 text-center sm:px-6">
            <div className="px-2">
              <div className="text-lg font-bold text-white tabular-nums sm:text-2xl">
                {schools.length}
              </div>
              <div className="text-[11px] text-white/75 sm:text-xs">Unit Sekolah</div>
            </div>
            <div className="px-2">
              <div className="text-lg font-bold text-white tabular-nums sm:text-2xl">
                {totalStudents.toLocaleString('id-ID')}
              </div>
              <div className="text-[11px] text-white/75 sm:text-xs">Siswa Aktif</div>
            </div>
            <div className="px-2">
              <div className="text-lg font-bold text-white sm:text-2xl">
                {uniqueLevels.length > 0 ? uniqueLevels.join(' · ') : '—'}
              </div>
              <div className="text-[11px] text-white/75 sm:text-xs">Jenjang Pendidikan</div>
            </div>
          </div>
        </div>
      </section>

      {settings.description.trim() && (
        <section id="profil" className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-14 sm:px-6 md:grid-cols-12 md:items-start">
            <div className="md:col-span-4">
              <p
                className="text-xs font-semibold tracking-[0.15em] uppercase"
                style={{ color: primaryColor }}
              >
                Profil Singkat
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Tentang {title}
              </h2>
            </div>
            <div className="md:col-span-8">
              <p className="text-base leading-relaxed text-slate-600">{settings.description}</p>
            </div>
          </div>
        </section>
      )}

      <main id="unit-sekolah" className="flex-1 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-col items-center justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div className="text-center sm:text-left">
              <p
                className="text-xs font-semibold tracking-[0.15em] uppercase"
                style={{ color: primaryColor }}
              >
                Satuan Pendidikan
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
                Unit Sekolah di Bawah Naungan Kami
              </h2>
            </div>

            {uniqueLevels.length > 1 && (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Filter jenjang"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedLevel === 'ALL'}
                  onClick={() => setSelectedLevel('ALL')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedLevel === 'ALL'
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Semua ({schools.length})
                </button>
                {uniqueLevels.map((level) => {
                  const count = schools.filter(
                    (s) => getInstitutionOption(s.institutionType).label === level,
                  ).length;
                  const active = selectedLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedLevel(level)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {level} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {filteredSchools.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
              Belum ada unit sekolah aktif yang ditampilkan.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSchools.map((school) => (
                <InstitutionSchoolCard
                  key={school.id}
                  school={school}
                  primaryColor={primaryColor}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {hasPartners && (
        <PartnerLogoMarquee
          id="mitra"
          partners={partners}
          title={settings.partnersTitle}
          surfaceClass="bg-white"
          accentColor={primaryColor}
        />
      )}

      <InstitutionMapSection schools={schools} primaryColor={primaryColor} />

      <InstitutionFooter
        title={title}
        tagline={tagline}
        primaryColor={primaryColor}
        settings={settings}
        schools={schools}
      />
    </div>
  );
}

export function Component() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['public', 'institution'],
    queryFn: getPublicInstitutionPortal,
  });

  if (isLoading) {
    return (
      <div className="min-h-svh bg-white">
        <div className="h-16 border-b bg-white" />
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
          <Skeleton className="h-80 w-full rounded-xl" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-white p-6 text-center text-sm text-slate-600">
        Halaman lembaga belum dapat dimuat saat ini.
      </div>
    );
  }

  return <InstitutionLandingView data={data} />;
}
