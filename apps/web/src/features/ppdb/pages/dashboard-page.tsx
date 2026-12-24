import { CalendarDays, ClipboardList, GraduationCap, Plus, UserCheck } from 'lucide-react';

import { Link } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';

import { StatCard } from '@/components/stat-card';

import { Alert, AlertDescription } from '@/components/ui/alert';

import { Button } from '@/components/ui/button';

import { Badge } from '@/components/ui/badge';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Skeleton } from '@/components/ui/skeleton';

import { PpdbStatusBanner } from '../components/ppdb-status-banner';
import { MajorStatsCard } from '../components/major-stats-card';
import { PeriodFormDialog } from '../components/period-form-dialog';
import { TrackFormDialog } from '../components/track-form-dialog';
import { usePpdbDashboardState } from '../components/use-ppdb-dashboard-state';
import { PERIOD_STATUS_ACCENT, STATUS_SUMMARY_ITEMS } from '../ppdb-constants';
import { PPDB_PERIOD_STATUS_LABELS } from '../types';

export function Component() {
  const dashboard = usePpdbDashboardState();
  const {
    canManagePeriod,
    terms,
    t,
    canReadApplicants,
    data,
    isLoading,
    error,
    refetch,
    openCreatePeriod,
  } = dashboard;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="SPMB — Penerimaan Murid Baru"
        description={t(
          'Kelola gelombang pendaftaran, jalur & kuota, serta pantau progres seleksi calon siswa.',
        )}
        actions={
          canManagePeriod && (
            <Button asChild variant="outline">
              <Link to="/ppdb/periods">Kelola Gelombang</Link>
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Pendaftar"
          value={isLoading ? '...' : data ? data.totalApplicants.toLocaleString('id-ID') : '—'}
          subtitle={data ? `${data.openPeriods} gelombang sedang dibuka` : undefined}
          icon={ClipboardList}
          color="blue"
          to={canReadApplicants ? '/ppdb/applicants' : undefined}
        />
        <StatCard
          title="Menunggu Verifikasi"
          value={isLoading ? '...' : data ? data.submittedCount.toLocaleString('id-ID') : '—'}
          icon={CalendarDays}
          color="amber"
          to={canReadApplicants ? '/ppdb/applicants?status=SUBMITTED' : undefined}
        />
        <StatCard
          title="Terverifikasi & Diterima"
          value={isLoading ? '...' : data ? `${data.verifiedCount} / ${data.acceptedCount}` : '—'}
          subtitle="Terverifikasi / Lolos Seleksi"
          icon={UserCheck}
          color="violet"
          to={canReadApplicants ? '/ppdb/applicants?status=VERIFIED' : undefined}
        />
        <StatCard
          title="Sudah Daftar Ulang"
          value={isLoading ? '...' : data ? data.enrolledCount.toLocaleString('id-ID') : '—'}
          subtitle={t('Terkonversi jadi siswa aktif')}
          icon={GraduationCap}
          color="emerald"
          to={canReadApplicants ? '/ppdb/applicants?status=ENROLLED' : undefined}
        />
      </div>

      {!isLoading && data && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border bg-card px-4 py-2.5">
          <span className="text-xs font-medium text-muted-foreground">Status:</span>
          {STATUS_SUMMARY_ITEMS.map((item) => {
            const count = data.statusCounts?.[item.key] ?? 0;
            const inner = (
              <>
                <span
                  className={`size-2 shrink-0 rounded-full ${item.dotClass}`}
                  aria-hidden="true"
                />
                <span className="text-xs text-muted-foreground">{item.shortLabel}</span>
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    count > 0 ? 'text-foreground' : 'text-muted-foreground/50'
                  }`}
                >
                  {count.toLocaleString('id-ID')}
                </span>
              </>
            );

            if (canReadApplicants) {
              return (
                <Link
                  key={item.key}
                  to={`/ppdb/applicants?status=${item.key}`}
                  className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 transition-colors hover:bg-muted"
                >
                  {inner}
                </Link>
              );
            }

            return (
              <span key={item.key} className="inline-flex items-center gap-1.5 px-1.5 py-0.5">
                {inner}
              </span>
            );
          })}
        </div>
      )}

      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : data && data.periods.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <ClipboardList className="size-10 text-muted-foreground" />
            <div>
              <p className="font-medium">Belum ada gelombang SPMB</p>
              <p className="text-sm text-muted-foreground">
                Buat gelombang pendaftaran pertama untuk mulai menerima calon murid baru.
              </p>
            </div>
            {canManagePeriod && (
              <Button type="button" onClick={openCreatePeriod}>
                <Plus className="size-4" aria-hidden="true" />
                Buat Gelombang SPMB
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Gelombang Aktif</CardTitle>
            <Button asChild variant="outline" size="sm">
              <Link to="/ppdb/periods">Semua Gelombang</Link>
            </Button>
          </CardHeader>
          <CardContent className="divide-y">
            {data?.periods.filter((p) => p.status === 'OPEN' || p.status === 'DRAFT').length ===
            0 ? (
              <p className="text-sm text-muted-foreground">Tidak ada gelombang aktif.</p>
            ) : (
              data?.periods
                .filter((p) => p.status === 'OPEN' || p.status === 'DRAFT')
                .map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="font-medium">{p.name}</span>
                      <Badge variant="outline" className={PERIOD_STATUS_ACCENT[p.status].badge}>
                        {PPDB_PERIOD_STATUS_LABELS[p.status]}
                      </Badge>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {p.applicantCount.toLocaleString('id-ID')} pendaftar
                    </span>
                  </div>
                ))
            )}
          </CardContent>
        </Card>
      )}

      {!isLoading && data && terms.usesMajors && data.majorStats.length > 0 && (
        <MajorStatsCard dashboard={dashboard} />
      )}

      <PeriodFormDialog dashboard={dashboard} />

      <TrackFormDialog dashboard={dashboard} />
    </div>
  );
}
