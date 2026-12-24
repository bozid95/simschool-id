import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useConfirm } from '@/hooks/use-confirm';
import type { PpdbDashboardState } from './use-ppdb-dashboard-state';

export function PpdbStatusBanner({ dashboard }: { dashboard: PpdbDashboardState }) {
  const confirm = useConfirm();
  const { data, isLoading, canManagePeriod, updateStatusMut, openCreatePeriod } = dashboard;
  if (isLoading || !data) return null;

  const periods = data.periods;
  const openPeriods = periods.filter((p) => p.status === 'OPEN' && p.isPublicOpen);
  const isOpen = openPeriods.length > 0;
  const target = [...periods].sort((a, b) =>
    b.registrationStart.localeCompare(a.registrationStart),
  )[0];

  let action: React.ReactNode = null;
  if (canManagePeriod) {
    if (periods.length === 0) {
      action = (
        <Button type="button" onClick={openCreatePeriod}>
          Buat Gelombang
        </Button>
      );
    } else if (isOpen) {
      action = (
        <Button
          type="button"
          variant="outline"
          disabled={updateStatusMut.isPending}
          onClick={() =>
            void confirm({
              title: 'Tutup pendaftaran SPMB?',
              description: 'SPMB tidak akan tampil lagi di beranda website.',
              confirmLabel: 'Tutup Pendaftaran',
              destructive: true,
            }).then((ok) => {
              if (ok)
                openPeriods.forEach((p) => updateStatusMut.mutate({ id: p.id, status: 'CLOSED' }));
            })
          }
        >
          {updateStatusMut.isPending && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          Tutup Pendaftaran
        </Button>
      );
    } else if (target) {
      action = (
        <Button
          type="button"
          disabled={updateStatusMut.isPending}
          onClick={() => updateStatusMut.mutate({ id: target.id, status: 'OPEN' })}
        >
          {updateStatusMut.isPending && (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          )}
          Buka Gelombang
        </Button>
      );
    }
  }

  return (
    <Alert>
      <AlertTitle>
        {isOpen ? 'SPMB sedang DIBUKA dan tampil di website' : 'SPMB DITUTUP'}
      </AlertTitle>
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
        <span>
          {isOpen
            ? 'Tombol dan banner SPMB tampil di beranda website.'
            : 'Tidak tampil di beranda website (menu navigasi tidak berubah).'}
        </span>
        {action}
      </AlertDescription>
    </Alert>
  );
}
