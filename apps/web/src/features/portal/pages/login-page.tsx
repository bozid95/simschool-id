import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  MonitorCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getPublicWebsiteHome } from '@/features/blog/api';
import { ApiError } from '@/lib/api';
import { applySchoolFavicon, usePageSeo } from '@/lib/seo';
import { DEMO_MODE } from '@/lib/site-host';
import { applySchoolTheme } from '@/lib/theme';

import { getPortalMe, portalKeys, portalLogin } from '../api';

export function Component() {
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const { examId } = useParams();
  const isCbtDirect = pathname === '/ujian' || pathname.startsWith('/ujian/');
  const nextParam = searchParams.get('next');
  const safeNext =
    nextParam && (nextParam.startsWith('/portal/') || nextParam.startsWith('/ujian/'))
      ? nextParam
      : null;
  const targetPath = examId
    ? `/ujian/${examId}`
    : isCbtDirect
      ? (safeNext ?? '/ujian/daftar')
      : (safeNext ?? '/portal');

  const schoolParam = searchParams.get('school') ?? '';
  const qc = useQueryClient();
  const navigate = useNavigate();

  const existingMe = useQuery({
    queryKey: portalKeys.me,
    queryFn: getPortalMe,
    enabled: isCbtDirect,
    retry: false,
  });

  const { data: siteHome } = useQuery({
    queryKey: ['public-website-home', schoolParam],
    queryFn: () => getPublicWebsiteHome(schoolParam),
    enabled: isCbtDirect || schoolParam !== '',
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const schoolName = siteHome?.school.name ?? 'Portal Siswa';
  const schoolLogo = siteHome?.school.logoUrl ?? null;

  useEffect(() => {
    if (siteHome) {
      applySchoolTheme(siteHome.school.primaryColor, siteHome.school.accentColor);
    }
    applySchoolFavicon(schoolLogo);
  }, [siteHome, schoolLogo]);

  usePageSeo({
    title: isCbtDirect
      ? siteHome
        ? `Ujian Online (CBT) — ${siteHome.school.name}`
        : 'Ujian Online (CBT)'
      : siteHome
        ? `Portal Siswa — ${siteHome.school.name}`
        : 'Portal Siswa',
    noIndex: true,
    themeColor: siteHome?.school.primaryColor,
  });

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [schoolSlug, setSchoolSlug] = useState('');
  const [needsSchoolSlug, setNeedsSchoolSlug] = useState(false);

  const loginMut = useMutation({
    mutationFn: () =>
      portalLogin({
        identifier,
        password,
        ...(schoolSlug.trim() || schoolParam
          ? { schoolSlug: schoolSlug.trim() || schoolParam }
          : {}),
      }),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ['portal'] });
      qc.removeQueries({ queryKey: ['portal'] });
    },
    onSuccess: (profile) => {
      qc.removeQueries({ queryKey: ['portal'] });
      qc.setQueryData(portalKeys.me, profile);
      void navigate(profile.mustChangePassword ? '/portal/change-password' : targetPath, {
        replace: true,
      });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === 'MULTIPLE_SCHOOLS_MATCH') {
        setNeedsSchoolSlug(true);
      }
    },
  });

  if (isCbtDirect && existingMe.data) {
    return (
      <Navigate
        to={existingMe.data.mustChangePassword ? '/portal/change-password' : targetPath}
        replace
      />
    );
  }

  const loginCard = (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col items-center gap-2 text-center">
        {schoolLogo ? (
          <img
            src={schoolLogo}
            alt={schoolName}
            className="size-16 rounded-2xl bg-background p-2 object-contain shadow-sm ring-1 ring-border"
          />
        ) : (
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            {isCbtDirect ? (
              <MonitorCheck className="size-6" aria-hidden="true" />
            ) : (
              <GraduationCap className="size-6" aria-hidden="true" />
            )}
          </div>
        )}
        {siteHome && (
          <div className="text-base font-semibold tracking-tight">{siteHome.school.name}</div>
        )}
      </div>
      <Card
        className={
          isCbtDirect
            ? 'overflow-hidden rounded-2xl border-border/70 bg-card/95 shadow-xl shadow-slate-950/[0.06] backdrop-blur-sm'
            : undefined
        }
      >
        {isCbtDirect && <div className="h-1 w-full bg-primary" />}
        <CardHeader>
          <CardTitle className="text-xl">
            {isCbtDirect ? 'Masuk Ruang Ujian' : 'Portal Siswa'}
          </CardTitle>
          <CardDescription>
            {isCbtDirect
              ? 'Gunakan NIS atau NISN dari kartu peserta.'
              : 'Masuk dengan NISN atau NIS untuk memantau tagihan SPP dan kehadiran sekolah.'}
          </CardDescription>
          {DEMO_MODE && (
            <div className="mt-2 rounded-lg border border-amber-300/80 bg-amber-50 p-2.5 text-xs text-amber-950">
              <div className="font-semibold">Akun Portal Siswa Demo</div>
              <div className="mt-0.5 font-mono text-[11px] text-amber-900">
                NIS: 260001 · Sandi: Demo12345!{isCbtDirect ? ' · Token: ENG26K' : ''}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIdentifier('260001');
                  setPassword('Demo12345!');
                }}
                className="mt-2 h-8 w-full border-amber-400/80 bg-white text-amber-950 hover:bg-amber-100"
              >
                Isi Otomatis Akun Siswa Demo
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              loginMut.mutate();
            }}
          >
            {loginMut.error && (
              <Alert variant="destructive">
                <AlertCircle aria-hidden="true" />
                <AlertDescription>{loginMut.error.message}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="portal-idf">NISN atau NIS</Label>
              <Input
                id="portal-idf"
                autoFocus
                required
                autoComplete="username"
                inputMode="numeric"
                placeholder="Contoh: 0091234567"
                className="h-11"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="portal-pass">Kata sandi</Label>
              <div className="relative">
                <Input
                  id="portal-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="h-11 pr-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {needsSchoolSlug && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="portal-slug">Kode Sekolah</Label>
                <Input
                  id="portal-slug"
                  required
                  placeholder="contoh: sman-1-nusantara"
                  className="h-11"
                  value={schoolSlug}
                  onChange={(e) => setSchoolSlug(e.target.value)}
                />
              </div>
            )}

            <Button type="submit" className="mt-1 h-11 w-full" disabled={loginMut.isPending}>
              {loginMut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              {loginMut.isPending ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        {isCbtDirect ? (
          <>
            Buka Portal Siswa?{' '}
            <Link to="/portal/login" className="font-medium text-primary hover:underline">
              Masuk Portal
            </Link>
          </>
        ) : (
          <>
            Guru atau staf sekolah?{' '}
            <Link
              to={schoolParam ? `/login?school=${encodeURIComponent(schoolParam)}` : '/login'}
              className="font-medium text-primary hover:underline"
            >
              Masuk ke Portal Admin
            </Link>
          </>
        )}
      </p>
    </div>
  );

  if (isCbtDirect) {
    return (
      <main className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
        <section className="cbt-flow-bg relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
          <div
            aria-hidden="true"
            className="cbt-grid-pattern pointer-events-none absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="cbt-flow-orb pointer-events-none absolute -top-32 -left-24 size-[30rem] rounded-full bg-primary/50 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="cbt-flow-orb pointer-events-none absolute -right-28 -bottom-28 size-[26rem] rounded-full bg-[var(--sidebar-primary)]/25 blur-[120px] [animation-delay:-7s]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {schoolLogo ? (
                <img
                  src={schoolLogo}
                  alt={schoolName}
                  className="size-11 rounded-2xl bg-white p-1.5 object-contain shadow-xl shadow-black/25 ring-1 ring-white/25"
                />
              ) : (
                <div className="flex size-11 items-center justify-center rounded-2xl bg-white/12 shadow-xl shadow-black/20 ring-1 ring-white/20 backdrop-blur-md">
                  <MonitorCheck className="size-6 text-white" aria-hidden="true" />
                </div>
              )}
              <div>
                <div className="text-[11px] font-semibold tracking-[0.2em] text-white/65 uppercase">
                  Computer-Based Test
                </div>
                <div className="text-base font-semibold tracking-tight text-white">
                  {siteHome ? siteHome.school.name : 'Ujian Online Sekolah'}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md">
              <span className="size-1.5 animate-pulse rounded-full bg-[var(--sidebar-primary)]" />
              Exambrowser Ready
            </span>
          </div>

          <div className="relative z-10 max-w-lg space-y-6">
            <div className="space-y-3">
              <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-white">
                Ruang Ujian <span className="block text-white/75">Berbasis Komputer</span>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-white/65">
                Lingkungan ujian fokus, stabil, dan tersimpan otomatis untuk kelancaran pelaksanaan
                asesmen sekolah.
              </p>
            </div>

            <ul className="grid grid-cols-2 gap-2.5">
              {[
                { label: '6 Tipe Soal AKM & ANBK', delay: '0s' },
                { label: 'Gambar & Audio Listening', delay: '1.2s' },
                { label: 'Simpan Otomatis & Offline', delay: '2.4s' },
                { label: 'Token & Kunci 1 Perangkat', delay: '3.6s' },
                { label: 'Auto Layar Penuh Exambro', delay: '4.8s' },
                { label: 'Acak Soal & Tanda Ragu', delay: '6s' },
              ].map((item) => (
                <li
                  key={item.label}
                  style={{ animationDelay: item.delay }}
                  className="cbt-check-item inline-flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white/90 backdrop-blur-md"
                >
                  <span
                    style={{ animationDelay: item.delay }}
                    className="cbt-check-badge flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[var(--sidebar-primary)] text-[var(--sidebar-primary-foreground)]"
                  >
                    <Check className="size-2.5 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/55">
            <span>Siapkan kartu peserta & token dari pengawas ruangan.</span>
          </div>
        </section>

        <section className="relative flex items-center justify-center bg-background bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,color-mix(in_srgb,var(--primary)_8%,transparent),transparent)] p-6 sm:p-10">
          {loginCard}
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 p-4">{loginCard}</main>
  );
}
