import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PeriodFormDialog } from '../components/period-form-dialog';
import { PeriodsSection } from '../components/periods-section';
import { PpdbStatusBanner } from '../components/ppdb-status-banner';
import { TrackFormDialog } from '../components/track-form-dialog';
import { usePpdbDashboardState } from '../components/use-ppdb-dashboard-state';

export function Component() {
  const dashboard = usePpdbDashboardState();
  const { canManagePeriod, isLoading, error, refetch, openCreatePeriod, data } = dashboard;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Gelombang & Jalur SPMB"
        description="Kelola gelombang pendaftaran, jalur & kuota, serta buka atau tutup pendaftaran."
        actions={
          canManagePeriod && (
            <Button type="button" onClick={openCreatePeriod}>
              <Plus className="size-4" aria-hidden="true" />
              Buat Gelombang
            </Button>
          )
        }
      />

      <PpdbStatusBanner dashboard={dashboard} />

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{error.message}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
              Coba Lagi
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-52 w-full" />
          <Skeleton className="h-52 w-full" />
        </div>
      ) : data ? (
        <PeriodsSection dashboard={dashboard} />
      ) : null}

      <PeriodFormDialog dashboard={dashboard} />
      <TrackFormDialog dashboard={dashboard} />
    </div>
  );
}
