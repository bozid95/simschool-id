import { useMutation, useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { api } from '@/lib/api';
import {
  getInstitutionOption,
  INSTITUTION_TYPE_OPTIONS,
  type InstitutionType,
} from '@/lib/institution';
import { usePageSeo } from '@/lib/seo';

import {
  PasswordRulesBox,
  SetupHorizontalStepper,
  SetupSuccessCard,
  SetupSummaryStep,
} from './setup-wizard-parts';
import { evaluatePassword } from './setup-wizard-utils';

interface SetupStatus {
  needsSetup: boolean;
  appDomain: string;
}

interface SetupResult {
  schoolId: string;
  name: string;
  slug: string;
  adminEmail: string;
}

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Jakarta', label: 'WIB (Asia/Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA (Asia/Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT (Asia/Jayapura)' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Component() {
  usePageSeo({ title: 'Setup Awal — SIMSchool', noIndex: true });
  const [searchParams] = useSearchParams();
  const isDevPreview = import.meta.env.DEV && searchParams.get('preview') === '1';

  const statusQ = useQuery({
    queryKey: ['public', 'setup', 'status'],
    queryFn: () => api.get<SetupStatus>('/public/setup/status'),
    enabled: !isDevPreview,
    retry: false,
  });

  const previewStepParam = isDevPreview ? Number(searchParams.get('step')) : 1;
  const initialStep: 1 | 2 | 3 =
    previewStepParam === 2 || previewStepParam === 3 ? previewStepParam : 1;

  const [step, setStep] = useState<1 | 2 | 3>(initialStep);
  const [name, setName] = useState(isDevPreview && initialStep === 3 ? 'SMK Negeri 1 Nusantara' : '');
  const [institutionType, setInstitutionType] = useState<InstitutionType>('smk');
  const [npsn, setNpsn] = useState(isDevPreview && initialStep === 3 ? '20101234' : '');
  const [timezone, setTimezone] = useState('Asia/Jakarta');
  const [adminName, setAdminName] = useState('Administrator Sekolah');
  const [adminEmail, setAdminEmail] = useState(
    isDevPreview && initialStep === 3 ? 'admin@smkn1nusantara.sch.id' : '',
  );
  const [adminPassword, setAdminPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [touchedEmail, setTouchedEmail] = useState(false);
  const [telemetryOptIn, setTelemetryOptIn] = useState(true);
  const [done, setDone] = useState<SetupResult | null>(null);

  const setupMut = useMutation({
    mutationFn: () =>
      api.post<SetupResult>('/public/setup', {
        name: name.trim(),
        institutionType,
        ...(npsn.trim() ? { npsn: npsn.trim() } : {}),
        timezone,
        adminName: adminName.trim(),
        adminEmail: adminEmail.trim(),
        adminPassword,
        telemetryOptIn,
      }),
    onSuccess: (res) => {
      setDone(res);
    },
  });

  if (!isDevPreview && statusQ.isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <Loader2 className="size-7 animate-spin text-muted-foreground" aria-label="Memuat" />
      </main>
    );
  }

  if (!isDevPreview && !done && statusQ.data && !statusQ.data.needsSetup) {
    return <Navigate to="/login" replace />;
  }

  const step1Valid = name.trim().length >= 2;
  const emailValid = EMAIL_RE.test(adminEmail.trim());
  const passChecks = evaluatePassword(adminPassword, confirmPassword);
  const step2Valid = adminName.trim().length >= 2 && emailValid && passChecks.valid;

  const levelOpt = getInstitutionOption(institutionType);
  const isPesantren = institutionType === 'pesantren';
  const serverError = setupMut.error instanceof Error ? setupMut.error.message : null;
  const displayDomain =
    statusQ.data?.appDomain || (typeof window !== 'undefined' ? window.location.hostname : '');

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step1Valid) setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouchedEmail(true);
    if (step2Valid) {
      setupMut.reset();
      setStep(3);
    }
  };

  const jumpStep = (s: 1 | 2 | 3) => {
    setupMut.reset();
    setStep(s);
  };

  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-muted/25">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35 dark:bg-[radial-gradient(#334155_1px,transparent_1px)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <header className="relative z-10 flex items-center justify-between gap-4 border-b bg-background/80 px-6 py-4 backdrop-blur-sm sm:px-10">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <GraduationCap className="size-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-bold tracking-tight">SIMSchool</span>
        </div>
        {!done && (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            Langkah {step} / 3
          </span>
        )}
      </header>

      <section className="relative z-10 flex flex-1 items-center justify-center p-5 sm:p-10">
        <div className="flex w-full max-w-xl flex-col gap-5">
          {!done && (
            <SetupHorizontalStepper
              current={step}
              disabled={setupMut.isPending}
              onSelect={jumpStep}
            />
          )}

          <div className="flex flex-col rounded-2xl border border-border/75 bg-card p-6 shadow-sm sm:min-h-[540px] sm:p-7">
            {done ? (
              <SetupSuccessCard name={done.name} slug={done.slug} adminEmail={done.adminEmail} />
            ) : (
              <div className="flex flex-1 flex-col gap-5">
                <div className="flex items-center gap-3 border-b pb-4">
                  <div
                    key={`icon-${step}`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary animate-in zoom-in-75 fade-in duration-200"
                  >
                    {step === 1 ? (
                      <Building2 className="size-4" aria-hidden="true" />
                    ) : step === 2 ? (
                      <User className="size-4" aria-hidden="true" />
                    ) : (
                      <GraduationCap className="size-4" aria-hidden="true" />
                    )}
                  </div>
                  <h1
                    key={`title-${step}`}
                    className="text-xl font-bold tracking-tight animate-in fade-in slide-in-from-left-2 duration-200"
                  >
                    {step === 1
                      ? 'Identitas Sekolah'
                      : step === 2
                        ? 'Akun Administrator'
                        : 'Konfirmasi Pemasangan'}
                  </h1>
                </div>

                {serverError && (
                  <Alert variant="destructive">
                    <AlertCircle aria-hidden="true" />
                    <AlertDescription>{serverError}</AlertDescription>
                  </Alert>
                )}

                {step === 1 && (
                  <form
                    key="step-1"
                    onSubmit={handleStep1Submit}
                    className="flex flex-1 flex-col gap-5 animate-in fade-in slide-in-from-right-3 duration-200"
                  >
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="setup-name">
                        Nama Sekolah / Lembaga <span className="text-destructive">*</span>
                      </Label>
                      <div className="relative">
                        <Building2
                          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          id="setup-name"
                          autoFocus
                          className="h-10 pl-9"
                          placeholder="Contoh: SMK Negeri 1 Nusantara"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          maxLength={120}
                        />
                      </div>
                    </div>

                    <fieldset className="flex flex-col gap-2.5 rounded-xl bg-muted/30 p-3.5">
                      <legend className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Jenjang
                      </legend>
                      {(['Kemendikdasmen', 'Kemenag'] as const).map((ministry) => (
                        <div key={ministry} className="flex flex-col gap-1.5">
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {ministry}
                          </span>
                          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                            {INSTITUTION_TYPE_OPTIONS.filter((o) => o.ministry === ministry).map(
                              (opt) => {
                                const active = institutionType === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setInstitutionType(opt.id)}
                                    className={`flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-all ${
                                      active
                                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                                        : 'border-border/80 bg-background hover:border-primary/40 hover:bg-muted/50'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              },
                            )}
                          </div>
                        </div>
                      ))}
                    </fieldset>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="setup-npsn">
                          {isPesantren ? 'NSPP (opsional)' : 'NPSN (opsional)'}
                        </Label>
                        <div className="relative">
                          <Hash
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <Input
                            id="setup-npsn"
                            className="h-10 pl-9"
                            placeholder={isPesantren ? '510032010001' : '20101234'}
                            value={npsn}
                            onChange={(e) => setNpsn(e.target.value)}
                            maxLength={32}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="setup-tz">Zona Waktu</Label>
                        <Select value={timezone} onValueChange={setTimezone}>
                          <SelectTrigger id="setup-tz" className="h-10 w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIMEZONE_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="mt-auto flex justify-end border-t pt-4">
                      <Button type="submit" size="lg" disabled={!step1Valid}>
                        Lanjut
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </form>
                )}

                {step === 2 && (
                  <form
                    key="step-2"
                    onSubmit={handleStep2Submit}
                    className="flex flex-1 flex-col gap-4 animate-in fade-in slide-in-from-right-3 duration-200"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="setup-admin-name">
                          Nama Admin <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <User
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <Input
                            id="setup-admin-name"
                            autoFocus
                            className="h-10 pl-9"
                            value={adminName}
                            onChange={(e) => setAdminName(e.target.value)}
                            maxLength={120}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="setup-admin-email">
                          Email Admin <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <Mail
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <Input
                            id="setup-admin-email"
                            type="email"
                            className="h-10 pl-9"
                            placeholder="admin@sekolah.sch.id"
                            value={adminEmail}
                            onChange={(e) => setAdminEmail(e.target.value)}
                            onBlur={() => setTouchedEmail(true)}
                            maxLength={160}
                            aria-invalid={touchedEmail && !emailValid}
                          />
                        </div>
                        {touchedEmail && !emailValid && (
                          <p className="text-xs text-destructive">Format email tidak valid.</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="setup-pass">
                          Kata Sandi <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <Lock
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <Input
                            id="setup-pass"
                            type={showPass ? 'text' : 'password'}
                            placeholder="Huruf & angka"
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            className="h-10 pr-10 pl-9"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPass((v) => !v)}
                            aria-label={showPass ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
                          >
                            {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="setup-pass2">
                          Konfirmasi Sandi <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <Lock
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <Input
                            id="setup-pass2"
                            type={showPass ? 'text' : 'password'}
                            placeholder="Ulangi kata sandi"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="h-10 pl-9"
                          />
                        </div>
                      </div>
                    </div>

                    <PasswordRulesBox password={adminPassword} confirm={confirmPassword} />

                    <div className="mt-auto flex items-center justify-between border-t pt-4">
                      <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali
                      </Button>
                      <Button type="submit" size="lg" disabled={!step2Valid}>
                        Lanjut
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </form>
                )}

                {step === 3 && (
                  <div
                    key="step-3"
                    className="flex flex-1 flex-col animate-in fade-in slide-in-from-right-3 duration-200"
                  >
                    <SetupSummaryStep
                      name={name.trim()}
                      levelLabel={levelOpt.label}
                      levelDescription={levelOpt.description}
                      npsn={npsn.trim()}
                      isPesantren={isPesantren}
                      timezone={timezone}
                      displayDomain={displayDomain}
                      adminName={adminName.trim()}
                      adminEmail={adminEmail.trim()}
                      telemetryOptIn={telemetryOptIn}
                      onTelemetryChange={setTelemetryOptIn}
                      isPending={setupMut.isPending}
                      onEditStep={(s) => setStep(s)}
                      onInstall={() => setupMut.mutate()}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
