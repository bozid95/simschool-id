import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Globe,
  Loader2,
  Pencil,
  Rocket,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { evaluatePassword } from './setup-wizard-utils';

interface SetupStepItem {
  id: 1 | 2 | 3;
  title: string;
}

const SETUP_STEPS: SetupStepItem[] = [
  { id: 1, title: 'Sekolah' },
  { id: 2, title: 'Akun Admin' },
  { id: 3, title: 'Konfirmasi' },
];

export function SetupHorizontalStepper({
  current,
  onSelect,
  disabled,
}: {
  current: 1 | 2 | 3;
  onSelect: (step: 1 | 2 | 3) => void;
  disabled?: boolean;
}) {
  return (
    <nav aria-label="Tahapan setup" className="w-full">
      <ol className="flex items-center gap-2">
        {SETUP_STEPS.map((item, idx) => {
          const isCompleted = current > item.id;
          const isActive = current === item.id;
          const isLast = idx === SETUP_STEPS.length - 1;
          const canJump = isCompleted && !disabled;

          return (
            <li key={item.id} className={`flex items-center ${isLast ? 'shrink-0' : 'flex-1'}`}>
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onSelect(item.id)}
                className={`group flex items-center gap-2 rounded-full py-1 pr-2.5 pl-1 transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : canJump
                      ? 'cursor-pointer text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400'
                      : 'cursor-default text-muted-foreground'
                }`}
              >
                <span
                  className={`flex size-6 items-center justify-center rounded-full text-[11px] font-bold transition-all duration-300 ${
                    isCompleted
                      ? 'scale-100 bg-emerald-500 text-white'
                      : isActive
                        ? 'scale-105 bg-primary text-primary-foreground shadow-xs ring-4 ring-primary/15'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="size-3.5 stroke-[2.75] animate-in zoom-in-50 duration-200" />
                  ) : (
                    item.id
                  )}
                </span>
                <span className="text-xs font-semibold whitespace-nowrap">{item.title}</span>
              </button>
              {!isLast && (
                <div className="mx-1.5 h-0.5 flex-1 overflow-hidden rounded-full bg-border">
                  <div
                    className={`h-full rounded-full bg-emerald-500 transition-all duration-500 ease-out ${
                      isCompleted ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PasswordRulesBox({ password, confirm }: { password: string; confirm: string }) {
  const checks = evaluatePassword(password, confirm);
  const strengthLabel =
    checks.score === 0 ? '' : checks.score === 1 ? 'Lemah' : checks.score === 2 ? 'Cukup' : 'Kuat';
  const strengthColor =
    checks.score === 1 ? 'bg-destructive' : checks.score === 2 ? 'bg-amber-500' : 'bg-emerald-500';

  const rules = [
    { ok: checks.minLen, text: 'Min. 8 karakter' },
    { ok: checks.hasLetter, text: 'Ada huruf' },
    { ok: checks.hasNumber, text: 'Ada angka' },
    { ok: checks.matches, text: 'Konfirmasi cocok' },
  ];

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-muted/40 p-3.5">
      <div className="flex items-center gap-2.5">
        <div className="grid flex-1 grid-cols-3 gap-1.5">
          {[1, 2, 3].map((bar) => (
            <div
              key={bar}
              className={`h-1.5 rounded-full transition-colors ${
                checks.score >= bar ? strengthColor : 'bg-border'
              }`}
            />
          ))}
        </div>
        {strengthLabel && (
          <span
            className={`text-[11px] font-semibold ${
              checks.score === 1
                ? 'text-destructive'
                : checks.score === 2
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {strengthLabel}
          </span>
        )}
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.text}
            className={`flex items-center gap-1.5 text-xs transition-colors ${
              rule.ok
                ? 'font-medium text-emerald-700 dark:text-emerald-400'
                : 'text-muted-foreground'
            }`}
          >
            {rule.ok ? (
              <CheckCircle2
                className="size-3.5 shrink-0 text-emerald-600 animate-in zoom-in-50 duration-200"
                aria-hidden="true"
              />
            ) : (
              <Circle className="size-3.5 shrink-0 text-muted-foreground/45" aria-hidden="true" />
            )}
            <span>{rule.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SetupSummaryStep({
  name,
  levelLabel,
  levelDescription,
  npsn,
  isPesantren,
  timezone,
  displayDomain,
  adminName,
  adminEmail,
  telemetryOptIn,
  onTelemetryChange,
  isPending,
  onEditStep,
  onInstall,
}: {
  name: string;
  levelLabel: string;
  levelDescription: string;
  npsn: string;
  isPesantren: boolean;
  timezone: string;
  displayDomain: string;
  adminName: string;
  adminEmail: string;
  telemetryOptIn: boolean;
  onTelemetryChange: (checked: boolean) => void;
  isPending: boolean;
  onEditStep: (step: 1 | 2) => void;
  onInstall: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col gap-5">
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Sekolah
          </h3>
          <button
            type="button"
            disabled={isPending}
            onClick={() => onEditStep(1)}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Pencil className="size-3" aria-hidden="true" />
            Ubah
          </button>
        </div>
        <dl className="divide-y rounded-xl bg-muted/35 px-4 text-sm">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Nama</dt>
            <dd className="text-right font-semibold">{name}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Jenjang</dt>
            <dd className="text-right font-medium">
              {levelLabel} · {levelDescription}
            </dd>
          </div>
          {npsn && (
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{isPesantren ? 'NSPP' : 'NPSN'}</dt>
              <dd className="font-mono font-medium">{npsn}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Zona Waktu</dt>
            <dd className="font-medium">{timezone}</dd>
          </div>
          {displayDomain && (
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Domain</dt>
              <dd className="truncate font-mono text-xs">{displayDomain}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Administrator
          </h3>
          <button
            type="button"
            disabled={isPending}
            onClick={() => onEditStep(2)}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <Pencil className="size-3" aria-hidden="true" />
            Ubah
          </button>
        </div>
        <dl className="divide-y rounded-xl bg-muted/35 px-4 text-sm">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Nama</dt>
            <dd className="font-medium">{adminName}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="truncate font-mono text-xs font-medium">{adminEmail}</dd>
          </div>
        </dl>
      </section>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/80 bg-muted/25 p-3.5 transition-colors hover:bg-muted/40">
        <input
          type="checkbox"
          checked={telemetryOptIn}
          disabled={isPending}
          onChange={(e) => onTelemetryChange(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 rounded border-border accent-primary"
        />
        <span className="flex flex-col gap-1 text-xs leading-relaxed">
          <span className="font-semibold text-foreground">
            Tampilkan sekolah di Peta Pengguna SIMSchool{' '}
            <span className="font-mono font-normal text-muted-foreground">
              (simschool.web.id/peta)
            </span>
          </span>
          <span className="text-muted-foreground">
            Hanya mengirim informasi publik non-sensitif (nama sekolah, jenjang, versi aplikasi,
            kota/provinsi, dan alamat website). <strong className="text-foreground">Tidak ada</strong>{' '}
            data siswa, guru, keuangan, atau data pribadi (PII) yang dikirim. Pilihan ini dapat
            diubah kapan saja.
          </span>
        </span>
      </label>

      <div className="mt-auto flex items-center justify-between border-t pt-4">
        <Button type="button" variant="ghost" disabled={isPending} onClick={() => onEditStep(2)}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali
        </Button>
        <Button type="button" size="lg" disabled={isPending} onClick={onInstall}>
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Rocket className="size-4" aria-hidden="true" />
          )}
          {isPending ? 'Memasang...' : 'Pasang Sekarang'}
        </Button>
      </div>
    </div>
  );
}

export function SetupSuccessCard({
  name,
  slug,
  adminEmail,
}: {
  name: string;
  slug: string;
  adminEmail: string;
}) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col gap-2">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600">
          <Sparkles className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Pemasangan Selesai</h2>
        <p className="text-sm text-muted-foreground">
          <strong>{name}</strong> siap digunakan.
        </p>
      </div>

      <dl className="divide-y rounded-xl bg-muted/35 px-4 text-sm">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-muted-foreground">Email Admin</dt>
          <dd className="truncate font-mono text-xs font-medium">{adminEmail}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-muted-foreground">Website</dt>
          <dd className="font-mono text-xs font-medium">/site/{slug}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2.5 rounded-xl border border-primary/15 bg-primary/[0.04] p-4 text-xs">
        <p className="font-semibold text-foreground">Petunjuk Selanjutnya</p>
        <ul className="flex flex-col gap-2 text-muted-foreground">
          <li className="flex items-start gap-2">
            <Globe className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <strong className="text-foreground">Domain &amp; SSL:</strong> Jika ingin memakai
              domain sekolah sendiri, tambahkan domain + aktifkan{' '}
              <strong className="text-foreground">HTTPS (Let&apos;s Encrypt)</strong> di panel
              hosting/Dokploy, lalu samakan di menu{' '}
              <strong className="text-foreground">Pengaturan → Domain</strong>.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Settings2 className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <strong className="text-foreground">Lengkapi Sekolah:</strong> Masuk ke Dashboard
              Admin untuk unggah logo, pilih tema website, dan mulai kelola data siswa.
            </span>
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button asChild size="lg" className="w-full">
          <Link to="/login">Masuk Dashboard</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="w-full">
          <a href="/">Buka Website</a>
        </Button>
      </div>
    </div>
  );
}
