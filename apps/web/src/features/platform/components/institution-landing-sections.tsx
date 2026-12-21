import {
  ArrowRight,
  Building2,
  ClipboardList,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  School,
  Users,
} from 'lucide-react';
import { lazy, Suspense } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getInstitutionOption } from '@/lib/institution';

import {
  schoolPpdbHref,
  schoolWebsiteHref,
  type InstitutionPortalSettings,
  type PublicInstitutionSchoolItem,
} from '../institution-api';
import type { MappedInstitutionSchool } from './institution-map';

const InstitutionMap = lazy(() => import('./institution-map'));

export function InstitutionSchoolCard({
  school,
  primaryColor,
}: {
  school: PublicInstitutionSchoolItem;
  primaryColor: string;
}) {
  const opt = getInstitutionOption(school.institutionType);
  const webLink = schoolWebsiteHref(school);
  const ppdbLink = schoolPpdbHref(school);
  const accent = school.primaryColor || primaryColor;

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs transition-all hover:border-slate-300 hover:shadow-md">
      <div className="h-1 w-full" style={{ backgroundColor: accent }} />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-start gap-3.5">
          <div
            className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 text-white"
            style={{ backgroundColor: school.logoUrl ? '#ffffff' : accent }}
          >
            {school.logoUrl ? (
              <img
                src={school.logoUrl}
                alt={school.name}
                className="size-full object-contain p-1"
              />
            ) : (
              <School className="size-5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div
              className="text-[11px] font-bold tracking-wider uppercase"
              style={{ color: accent }}
            >
              {opt.label}
            </div>
            <h3 className="mt-0.5 text-lg leading-snug font-bold text-slate-900">{school.name}</h3>
            <p className="text-xs text-slate-500">{opt.description}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          {school.address && (
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="line-clamp-2 leading-relaxed">{school.address}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Users className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="tabular-nums">
              {school.activeStudents > 0
                ? `${school.activeStudents.toLocaleString('id-ID')} peserta didik aktif`
                : 'Unit pendidikan aktif'}
            </span>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          {webLink ? (
            webLink.external ? (
              <Button
                asChild
                size="sm"
                className="flex-1 rounded-lg text-white"
                style={{ backgroundColor: accent }}
              >
                <a href={webLink.href} target="_blank" rel="noopener noreferrer">
                  Kunjungi Website
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </Button>
            ) : (
              <Button
                asChild
                size="sm"
                className="flex-1 rounded-lg text-white"
                style={{ backgroundColor: accent }}
              >
                <Link to={webLink.href}>
                  Kunjungi Website
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            )
          ) : null}

          {ppdbLink ? (
            ppdbLink.external ? (
              <Button asChild size="sm" variant="outline" className="rounded-lg">
                <a href={ppdbLink.href} target="_blank" rel="noopener noreferrer">
                  <ClipboardList className="size-3.5" aria-hidden="true" />
                  SPMB
                </a>
              </Button>
            ) : (
              <Button asChild size="sm" variant="outline" className="rounded-lg">
                <Link to={ppdbLink.href}>
                  <ClipboardList className="size-3.5" aria-hidden="true" />
                  SPMB
                </Link>
              </Button>
            )
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function InstitutionMapSection({
  schools,
  primaryColor,
}: {
  schools: PublicInstitutionSchoolItem[];
  primaryColor: string;
}) {
  const mapped = schools.filter(
    (s): s is MappedInstitutionSchool => s.latitude !== null && s.longitude !== null,
  );
  if (mapped.length === 0) return null;

  return (
    <section id="lokasi" className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 text-center">
          <p
            className="text-xs font-semibold tracking-[0.15em] uppercase"
            style={{ color: primaryColor }}
          >
            Peta Lokasi
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            Sebaran Lokasi Unit Sekolah
          </h2>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-slate-600">
            Klik penanda pada peta untuk melihat alamat dan tautan langsung ke website tiap unit
            sekolah.
          </p>
        </div>

        <Suspense fallback={<Skeleton className="h-[380px] w-full rounded-xl sm:h-[440px]" />}>
          <InstitutionMap schools={mapped} primaryColor={primaryColor} />
        </Suspense>
      </div>
    </section>
  );
}

export function InstitutionFooter({
  title,
  tagline,
  primaryColor,
  settings,
  schools,
}: {
  title: string;
  tagline: string;
  primaryColor: string;
  settings: InstitutionPortalSettings;
  schools: PublicInstitutionSchoolItem[];
}) {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={title}
                  className="size-8 rounded-lg bg-white object-contain p-0.5"
                />
              ) : (
                <span
                  className="flex size-8 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Building2 className="size-4" aria-hidden="true" />
                </span>
              )}
              <span className="text-base font-bold text-white">{title}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{tagline}</p>
            <div className="space-y-1.5 pt-1 text-xs text-slate-400">
              {settings.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <span>{settings.address}</span>
                </div>
              )}
              {settings.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <a href={`tel:${settings.phone}`} className="hover:text-white">
                    {settings.phone}
                  </a>
                </div>
              )}
              {settings.email && (
                <div className="flex items-center gap-2">
                  <Mail className="size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Unit Sekolah
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              {schools.map((school) => {
                const link = schoolWebsiteHref(school);
                return (
                  <li key={school.id}>
                    {link ? (
                      link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-white"
                        >
                          {school.name}
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link to={link.href} className="hover:text-white">
                          {school.name}
                        </Link>
                      )
                    ) : (
                      <span>{school.name}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Akses Cepat
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/portal/login" className="hover:text-white">
                  Portal Siswa &amp; Orang Tua
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white">
                  Login Staf &amp; Guru
                </Link>
              </li>
              <li>
                <Link to="/platform" className="hover:text-white">
                  Panel Pengelola
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>
            © {new Date().getFullYear()} {title}. Seluruh hak cipta dilindungi.
          </span>
          <span>Didukung oleh SIMSchool</span>
        </div>
      </div>
    </footer>
  );
}
