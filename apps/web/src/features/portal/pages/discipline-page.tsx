import { useQuery } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { formatDateTime } from '@/lib/format';

import { getPortalDiscipline } from '../portal-modules-api';
import { PortalError, PortalLoading } from '../components/portal-query-state';
import { PortalEmpty, PortalPageHeader } from '../components/portal-ui';
import { softCard } from '../styles';

const SEVERITY: Record<string, string> = { LIGHT: 'Ringan', MEDIUM: 'Sedang', HEAVY: 'Berat' };

export function Component() {
  const q = useQuery({ queryKey: ['portal', 'discipline'], queryFn: getPortalDiscipline });
  if (q.isLoading) return <PortalLoading />;
  if (q.error || !q.data) return <PortalError error={q.error} fallback="Gagal memuat data" />;
  const { points, threshold, records } = q.data;
  const Icon = points > 0 ? ShieldAlert : ShieldCheck;

  const statusBadge = threshold
    ? { label: threshold.label, cls: 'bg-rose-400/25 text-rose-100 ring-rose-300/40' }
    : points > 0
      ? { label: 'Perhatian', cls: 'bg-amber-400/25 text-amber-100 ring-amber-300/40' }
      : { label: 'Baik', cls: 'bg-emerald-400/25 text-emerald-100 ring-emerald-300/40' };

  return (
    <div className="flex flex-col gap-4">
      <PortalPageHeader
        title="Poin Pelanggaran"
        description="Catatan pelanggaran dan akumulasi poin tahun ajaran ini."
        backTo="/portal"
      />
      <section className="relative overflow-hidden rounded-2xl border border-primary/40 bg-linear-to-br from-primary via-primary to-primary/85 p-5 text-primary-foreground shadow-sm">
        <Icon
          className="pointer-events-none absolute -top-2 -right-3 size-24 text-white/10"
          aria-hidden="true"
        />
        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-white/85">
            <span className="flex size-7 items-center justify-center rounded-xl bg-white/20 ring-1 ring-white/25">
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            Total poin tahun ajaran ini
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${statusBadge.cls}`}
          >
            {statusBadge.label}
          </span>
        </div>
        <div className="relative mt-2.5 text-2xl font-bold tracking-tight text-white tabular-nums">
          {points} poin
        </div>
        <p className="relative mt-1.5 text-xs leading-relaxed text-white/90">
          {threshold
            ? `Tindak lanjut: ${threshold.label}`
            : points === 0
              ? 'Tidak ada catatan pelanggaran. Pertahankan!'
              : 'Belum mencapai ambang tindak lanjut.'}
        </p>
      </section>
      {records.length === 0 ? (
        <PortalEmpty
          icon={ShieldCheck}
          title="Belum ada catatan pelanggaran"
          description="Terus jaga sikap dan kedisiplinanmu."
        />
      ) : (
        <Card size="sm" className={`${softCard} gap-0 py-0`}>
          <ul className="divide-y divide-border/50">
            {records.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium">{r.ruleName}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateTime(r.occurredAt)} · {SEVERITY[r.severity]}
                    {r.location ? ` · ${r.location}` : ''}
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-rose-600 tabular-nums">
                  +{r.points}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
