import { useMutation, useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate } from 'react-router';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  { value: 'Asia/Jakarta', label: 'WIB — Waktu Indonesia Barat (Asia/Jakarta)' },
  { value: 'Asia/Makassar', label: 'WITA — Waktu Indonesia Tengah (Asia/Makassar)' },
  { value: 'Asia/Jayapura', label: 'WIT — Waktu Indonesia Timur (Asia/Jayapura)' },
];

export function Component() {
  usePageSeo({ title: 'Setup Awal — SIMSchool', noIndex: true });

  const statusQ = useQuery({
    queryKey: ['public', 'setup', 'status'],
    queryFn: () => api.get<SetupStatus>('/public/setup/status'),
    retry: false,
  });

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [institutionType, setInstitutionType] = useState<InstitutionType>('smk');
  const [npsn, setNpsn] = useState('');
  const [timezone, setTimezone] = useState('Asia/Jakarta');
  const [adminName, setAdminName] = useState('Administrator Sekolah');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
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
      }),
    onSuccess: (res) => {
      setDone(res);
    },
  });

  if (statusQ.isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
        <Loader2 className="size-7 animate-spin text-muted-foreground" aria-label="Memuat" />
      </main>
    );
  }

  if (!done && statusQ.data && !statusQ.data.needsSetup) {
    return <Navigate to="/login" replace />;
  }

  const goStep2 = () => {
    setLocalError(null);
    if (name.trim().length < 2) {
      setLocalError('Nama sekolah / lembaga wajib diisi.');
      return;
    }
    setStep(2);
  };

  const goStep3 = () => {
    setLocalError(null);
    if (!adminName.trim()) {
      setLocalError('Nama lengkap admin wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail.trim())) {
      setLocalError('Masukkan alamat email admin yang valid.');
      return;
    }
    if (adminPassword.length < 8) {
      setLocalError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (adminPassword !== confirmPassword) {
      setLocalError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setStep(3);
  };

  const levelOpt = getInstitutionOption(institutionType);
  const errorMsg = localError ?? (setupMut.error instanceof Error ? setupMut.error.message : null);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-primary/[0.05] via-background to-muted/40 p-4 py-10">
      <div className="flex w-full max-w-xl flex-col gap-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <GraduationCap className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Setup Awal SIMSchool</h1>
          <p className="text-sm text-muted-foreground">
            Siapkan sekolah pertama dan akun administrator langsung dari browser.
          </p>
        </div>

        {done ? (
          <Card className="overflow-hidden rounded-2xl border-border/70 shadow-lg">
            <div className="h-1.5 w-full bg-emerald-500" />
            <CardHeader className="items-center text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="size-8" aria-hidden="true" />
              </div>
              <CardTitle className="mt-2 text-xl">Pemasangan Berhasil!</CardTitle>
              <CardDescription>
                <strong>{done.name}</strong> siap digunakan. Halaman setup otomatis dikunci demi
                keamanan.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="rounded-xl border bg-muted/30 p-3.5 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Email Admin</span>
                  <span className="font-mono font-medium">{done.adminEmail}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted-foreground">Slug Website</span>
                  <span className="font-mono font-medium">/site/{done.slug}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Button asChild size="lg" className="w-full">
                  <Link to="/login">Masuk Dashboard Admin</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full">
                  <a href="/">Buka Website Sekolah</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="overflow-hidden rounded-2xl border-border/70 shadow-lg">
            <div className="h-1.5 w-full bg-primary" />
            <CardHeader className="pb-4">
              <div className="mb-3 flex items-center gap-2 text-xs font-medium">
                {[
                  { n: 1 as const, label: '1. Sekolah' },
                  { n: 2 as const, label: '2. Admin' },
                  { n: 3 as const, label: '3. Pasang' },
                ].map((item) => (
                  <span
                    key={item.n}
                    className={`rounded-full px-3 py-1 ${
                      step === item.n
                        ? 'bg-primary text-primary-foreground'
                        : step > item.n
                          ? 'bg-emerald-500/15 text-emerald-700'
                          : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {item.label}
                  </span>
                ))}
              </div>
              <CardTitle className="text-lg">
                {step === 1
                  ? 'Identitas Sekolah / Lembaga'
                  : step === 2
                    ? 'Akun Administrator Utama'
                    : 'Ringkasan Pemasangan'}
              </CardTitle>
              <CardDescription>
                {step === 1
                  ? 'Pengaturan ini dapat diubah kapan saja dari menu Pengaturan Sekolah.'
                  : step === 2
                    ? 'Gunakan email aktif dan kata sandi yang kuat.'
                    : 'Periksa kembali data sebelum memulai pemasangan otomatis.'}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              {errorMsg && (
                <Alert variant="destructive">
                  <AlertCircle aria-hidden="true" />
                  <AlertDescription>{errorMsg}</AlertDescription>
                </Alert>
              )}

              {step === 1 && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="setup-name">
                      Nama Sekolah / Lembaga <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="setup-name"
                      autoFocus
                      placeholder="Contoh: SMK Negeri 1 Nusantara"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={120}
                    />
                  </div>

                  <fieldset className="flex flex-col gap-2">
                    <legend className="text-sm font-medium">Jenjang Satuan Pendidikan</legend>
                    {(['Kemendikdasmen', 'Kemenag'] as const).map((ministry) => (
                      <div key={ministry} className="flex flex-col gap-1.5">
                        <span className="text-xs text-muted-foreground">
                          {ministry === 'Kemenag'
                            ? 'Madrasah & Pesantren (Kemenag)'
                            : 'Sekolah & Kesetaraan (Kemendikdasmen)'}
                        </span>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                          {INSTITUTION_TYPE_OPTIONS.filter((o) => o.ministry === ministry).map(
                            (opt) => {
                              const active = institutionType === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setInstitutionType(opt.id)}
                                  className={`flex min-h-10 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-colors ${
                                    active
                                      ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/20'
                                      : 'bg-card hover:border-primary/40 hover:bg-muted/40'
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
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="setup-npsn">NPSN (opsional)</Label>
                      <Input
                        id="setup-npsn"
                        placeholder="Contoh: 20101234"
                        value={npsn}
                        onChange={(e) => setNpsn(e.target.value)}
                        maxLength={32}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="setup-tz">Zona Waktu</Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger id="setup-tz" className="w-full">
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

                  <div className="flex justify-end pt-2">
                    <Button type="button" onClick={goStep2}>
                      Lanjut
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="setup-admin-name">
                      Nama Lengkap Admin <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="setup-admin-name"
                      autoFocus
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      maxLength={120}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="setup-admin-email">
                      Email Admin <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="setup-admin-email"
                      type="email"
                      placeholder="admin@namasekolah.sch.id"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      maxLength={160}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="setup-pass">
                        Kata Sandi <span className="text-destructive">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="setup-pass"
                          type={showPass ? 'text' : 'password'}
                          placeholder="Minimal 8 karakter"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="pr-10"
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
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="setup-pass2">
                        Konfirmasi Sandi <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="setup-pass2"
                        type={showPass ? 'text' : 'password'}
                        placeholder="Ulangi kata sandi"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button type="button" variant="outline" onClick={() => setStep(1)}>
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Kembali
                    </Button>
                    <Button type="button" onClick={goStep3}>
                      Lanjut
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="flex flex-col gap-4">
                  <div className="divide-y rounded-xl border bg-muted/25 px-4 text-sm">
                    <div className="flex justify-between py-2.5">
                      <span className="text-muted-foreground">Sekolah / Lembaga</span>
                      <span className="font-semibold">{name.trim()}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-muted-foreground">Jenjang</span>
                      <span className="font-medium">
                        {levelOpt.label} — {levelOpt.description}
                      </span>
                    </div>
                    {npsn.trim() && (
                      <div className="flex justify-between py-2.5">
                        <span className="text-muted-foreground">NPSN</span>
                        <span className="font-mono font-medium">{npsn.trim()}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-2.5">
                      <span className="text-muted-foreground">Zona Waktu</span>
                      <span className="font-medium">{timezone}</span>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <span className="text-muted-foreground">Admin</span>
                      <span className="font-medium">
                        {adminName.trim()} ({adminEmail.trim()})
                      </span>
                    </div>
                    {statusQ.data?.appDomain && (
                      <div className="flex justify-between py-2.5">
                        <span className="text-muted-foreground">Domain Server</span>
                        <span className="font-mono text-xs">{statusQ.data.appDomain}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-start gap-2 rounded-lg bg-primary/5 p-3 text-xs text-muted-foreground">
                    <ShieldCheck
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      Seluruh modul inti, website sekolah + data contoh awal sesuai jenjang, dan
                      peran akses akan otomatis disiapkan.
                    </span>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={setupMut.isPending}
                      onClick={() => setStep(2)}
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Kembali
                    </Button>
                    <Button
                      type="button"
                      size="lg"
                      disabled={setupMut.isPending}
                      onClick={() => setupMut.mutate()}
                    >
                      {setupMut.isPending ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Rocket className="size-4" aria-hidden="true" />
                      )}
                      {setupMut.isPending ? 'Memasang...' : 'Pasang SIMSchool Sekarang'}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
