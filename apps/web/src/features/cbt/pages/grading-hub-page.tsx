import { BarChart3, ClipboardCheck, PenLine, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { FilterBar, SearchFilter, SelectFilter } from '@/components/filter-bar';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMe } from '@/features/auth/use-me';
import { formatDateTime } from '@/lib/format';

import { ExamPhaseBadge } from '../components/exam-phase-badge';
import { useExams } from '../hooks';
import type { Exam } from '../types';

const PHASE_OPTIONS = [
  { value: 'ALL', label: 'Semua (Berlangsung & Selesai)' },
  { value: 'OPEN', label: 'Berlangsung' },
  { value: 'CLOSED', label: 'Selesai' },
];

export function Component() {
  const navigate = useNavigate();
  const { data: me } = useMe();
  const canGrade = !!me?.permissions.includes('cbt.result.grade');
  const [search, setSearch] = useState('');
  const [phase, setPhase] = useState('ALL');
  const openExams = useExams({ page: 1, pageSize: 100, status: 'OPEN' });
  const closedExams = useExams({ page: 1, pageSize: 100, status: 'CLOSED' });

  const rows = useMemo(() => {
    const combined: Exam[] = [
      ...(phase === 'ALL' || phase === 'OPEN' ? (openExams.data?.data ?? []) : []),
      ...(phase === 'ALL' || phase === 'CLOSED' ? (closedExams.data?.data ?? []) : []),
    ];
    const q = search.trim().toLowerCase();
    return combined.filter(
      (e) =>
        e.status === 'PUBLISHED' &&
        (!q || e.title.toLowerCase().includes(q) || e.subject.toLowerCase().includes(q)),
    );
  }, [openExams.data, closedExams.data, phase, search]);

  const isLoading = openExams.isLoading || closedExams.isLoading;
  const isFetching = openExams.isFetching || closedExams.isFetching;
  const error = openExams.error ?? closedExams.error;

  const refreshAll = () => {
    void openExams.refetch();
    void closedExams.refetch();
  };

  const columns = useMemo<DataTableColumn<Exam>[]>(
    () => [
      {
        id: 'title',
        header: 'Ujian',
        mobile: 'title',
        hideable: false,
        sortValue: (e) => e.title,
        cell: (e) => (
          <div>
            <Link to={`/cbt/grading/${e.id}`} className="font-medium hover:underline">
              {e.title}
            </Link>
            <div className="text-xs text-muted-foreground">
              {e.subject} · {formatDateTime(e.startsAt)}
            </div>
          </div>
        ),
      },
      {
        id: 'phase',
        header: 'Status',
        cell: (e) => <ExamPhaseBadge phase={e.phase} />,
      },
      {
        id: 'attempts',
        header: 'Peserta',
        align: 'right',
        className: 'tabular-nums',
        sortValue: (e) => e.attemptCount,
        cell: (e) => `${e.attemptCount} siswa`,
      },
      {
        id: 'actions',
        header: 'Aksi',
        align: 'right',
        hideable: false,
        mobile: 'actions',
        cell: (e) => (
          <div className="flex flex-wrap justify-end gap-2">
            {canGrade && (
              <Button variant="outline" size="sm" asChild>
                <Link to={`/cbt/grading/${e.id}/essay`}>
                  <PenLine className="size-4" aria-hidden="true" />
                  Koreksi Uraian
                </Link>
              </Button>
            )}
            <Button variant="secondary" size="sm" asChild>
              <Link to={`/cbt/grading/${e.id}`}>
                <BarChart3 className="size-4" aria-hidden="true" />
                Lihat Hasil & Analisis
              </Link>
            </Button>
          </div>
        ),
      },
    ],
    [canGrade],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Koreksi & nilai"
        description="Koreksi jawaban uraian, pantau nilai peserta, dan lihat analisis butir soal untuk ujian yang telah terbit."
        actions={
          <Button variant="outline" size="sm" onClick={refreshAll} disabled={isFetching}>
            <RefreshCw
              className={`size-4 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Muat ulang
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6 max-md:pt-0">
          <DataTable
            data={rows}
            columns={columns}
            getRowId={(e) => e.id}
            onRowClick={(e) => void navigate(`/cbt/grading/${e.id}`)}
            isLoading={isLoading}
            error={error}
            onRetry={refreshAll}
            onRefresh={refreshAll}
            isRefreshing={isFetching && !isLoading}
            hasActiveFilters={search !== '' || phase !== 'ALL'}
            onResetFilters={() => {
              setSearch('');
              setPhase('ALL');
            }}
            emptyMessage="Belum ada ujian yang berlangsung atau selesai untuk dikoreksi."
            emptyAction={
              <Button variant="outline" size="sm" asChild>
                <Link to="/cbt/exams">
                  <ClipboardCheck className="size-4" aria-hidden="true" />
                  Lihat Jadwal Ujian
                </Link>
              </Button>
            }
            toolbar={
              <FilterBar>
                <SearchFilter
                  id="grading-hub-search"
                  label="Cari ujian"
                  value={search}
                  onChange={setSearch}
                  placeholder="Judul atau mata pelajaran"
                />
                <SelectFilter
                  id="grading-hub-phase"
                  label="Status"
                  value={phase}
                  onChange={setPhase}
                  options={PHASE_OPTIONS}
                />
              </FilterBar>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
