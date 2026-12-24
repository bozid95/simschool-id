import { useState } from 'react';
import type { PpdbPeriodItem } from '../types';
import { PeriodCard } from './period-card';
import { SpmbPresetDialog } from './spmb-preset-dialog';
import type { PpdbDashboardState } from './use-ppdb-dashboard-state';

export function PeriodsSection({ dashboard }: { dashboard: PpdbDashboardState }) {
  const [presetTarget, setPresetTarget] = useState<PpdbPeriodItem | null>(null);
  const periods = dashboard.data?.periods ?? [];
  const active = periods.filter((p) => p.status === 'OPEN' || p.status === 'DRAFT');
  const history = periods.filter((p) => p.status !== 'OPEN' && p.status !== 'DRAFT');

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight">Gelombang Pendaftaran</h2>
        <p className="text-xs text-muted-foreground">
          {dashboard.data?.totalPeriods ?? 0} gelombang terdaftar ·{' '}
          {dashboard.data?.openPeriods ?? 0} sedang dibuka
        </p>
      </div>

      {active.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {active.map((period) => (
            <PeriodCard
              key={period.id}
              period={period}
              dashboard={dashboard}
              onPreset={setPresetTarget}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-md border border-dashed px-3 py-4 text-sm text-muted-foreground">
          Tidak ada gelombang aktif. Buka salah satu gelombang di riwayat atau buat gelombang baru.
        </p>
      )}

      {history.length > 0 && (
        <details className="rounded-lg border px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">
            Riwayat Gelombang ({history.length})
          </summary>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {history.map((period) => (
              <PeriodCard
                key={period.id}
                period={period}
                dashboard={dashboard}
                onPreset={setPresetTarget}
              />
            ))}
          </div>
        </details>
      )}
      <SpmbPresetDialog period={presetTarget} onClose={() => setPresetTarget(null)} />
    </div>
  );
}
