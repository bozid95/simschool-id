import { FileSpreadsheet, KeyRound, Play, Plus, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { FilterBar, SearchFilter } from '@/components/filter-bar';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMe } from '@/features/auth/use-me';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useUrlNumber, useUrlSearch, useUrlState } from '@/hooks/use-url-state';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';

import { ExamDialog } from '../components/exam-dialog';
import { ExamPhaseBadge } from '../components/exam-phase-badge';
import { useExams } from '../hooks';
import type { Exam } from '../types';

const STATUSES = ['ALL', 'DRAFT', 'UPCOMING', 'OPEN', 'CLOSED'] as const;

const STATUS_PILLS: { value: (typeof STATUSES)[number]; label: string; live?: boolean }[] = [
  { value: 'ALL', label: 'Semua' },
  { value: 'OPEN', label: 'Berlangsung', live: true },
  { value: 'UPCOMING', label: 'Terjadwal' },
  { value: 'DRAFT', label: 'Draf' },
  { value: 'CLOSED', label: 'Selesai' },
];

export function Component() {
  const { data: me } = useMe();
  const canManage = !!me?.permissions.includes('cbt.exam.manage');
  const navigate = useNavigate();
  const [search, setSearch] = useUrlSearch();
  const [status, setStatus] = useUrlState('status', 'ALL', STATUSES);
  const [page, setPage] = useUrlNumber('page', 1);
  const [pageSize, setPageSize] = useUrlNumber('size', 20);
  const debounced = useDebouncedValue(search.trim(), 300);
  const { data, isLoading, isFetching, error, refetch } = useExams({
    page,
    pageSize,
    search: debounced || undefined,
    status,
  });
  const [creating, setCreating] = useState(false);
  const columns = useMemo<DataTableColumn<Exam>[]>(
    () => [
      {
        id: 'title',
        header: 'Ujian',
        mobile: 'title',
        hideable: false,
        cell: (e) => (
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Link to={`/cbt/exams/${e.id}`} className="font-medium hover:underline">
                {e.title}
              </Link>
              {e.requireToken && (
                <Badge variant="secondary" className="gap-1 px-1.5 py-0 text-[11px] font-normal">
                  <KeyRound className="size-3" aria-hidden="true" />
                  Token
                </Badge>
              )}
            </div>
            <div className="text-xs text-muted-foreground">{e.subject}</div>
          </div>
        ),
      },
      {
        id: 'time',
        header: 'Jadwal',
        cell: (e) => (
          <span className="text-sm">
            {formatDateTime(e.startsAt)} · {e.durationMinutes} menit
          </span>
        ),
      },
      {
        id: 'questions',
        header: 'Soal',
        align: 'right',
        className: 'tabular-nums',
        cell: (e) => e.questionCount,
      },
      {
        id: 'attempts',
        header: 'Peserta',
        align: 'right',
        className: 'tabular-nums',
        cell: (e) => e.attemptCount,
      },
      { id: 'phase', header: 'Status', cell: (e) => <ExamPhaseBadge phase={e.phase} /> },
      {
        id: 'quick-actions',
        header: 'Aksi Cepat',
        align: 'right',
        hideable: false,
        mobile: 'actions',
        cell: (e) => {
          if (e.phase === 'OPEN') {
            return (
              <div onClick={(ev) => ev.stopPropagation()}>
                <Button size="sm" variant="default" asChild>
                  <Link to={`/cbt/proctor/${e.id}`}>
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    Pengawas
                  </Link>
                </Button>
              </div>
            );
          }
          if ((e.phase === 'DRAFT' || e.phase === 'UPCOMING') && e.questionCount > 0) {
            return (
              <div onClick={(ev) => ev.stopPropagation()}>
                <Button size="sm" variant="outline" asChild>
                  <Link to={`/cbt/exams/${e.id}/preview`}>
                    <Play className="size-3.5" aria-hidden="true" />
                    Simulasi
                  </Link>
                </Button>
              </div>
            );
          }
          if (e.phase === 'CLOSED') {
            return (
              <div onClick={(ev) => ev.stopPropagation()}>
                <Button size="sm" variant="outline" asChild>
                  <Link to={`/cbt/grading/${e.id}`}>
                    <FileSpreadsheet className="size-3.5" aria-hidden="true" />
                    Hasil
                  </Link>
                </Button>
              </div>
            );
          }
          return null;
        },
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Jadwal Ujian & Tugas"
        description="Kelola jadwal ujian, simulasi tampilan siswa, ruang pengawas, dan hasil."
        actions={
          canManage ? (
            <Button onClick={() => setCreating(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Buat ujian
            </Button>
          ) : undefined
        }
      />

      <div
        role="tablist"
        aria-label="Filter status ujian"
        className="flex flex-wrap items-center gap-1.5"
      >
        {STATUS_PILLS.map((pill) => {
          const active = status === pill.value;
          return (
            <button
              key={pill.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setStatus(pill.value);
                setPage(1);
              }}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                active
                  ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                  : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground',
              )}
            >
              {pill.live && (
                <span
                  className={cn(
                    'size-2 rounded-full',
                    active ? 'bg-emerald-300' : 'animate-pulse bg-emerald-500',
                  )}
                />
              )}
              {pill.label}
            </button>
          );
        })}
      </div>

      <Card>
        <CardContent className="pt-6 max-md:pt-0">
          <DataTable
            data={data?.data ?? []}
            columns={columns}
            getRowId={(e) => e.id}
            onRowClick={(e) => void navigate(`/cbt/exams/${e.id}`)}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            onRefresh={() => void refetch()}
            isRefreshing={isFetching && !isLoading}
            hasActiveFilters={!!debounced || status !== 'ALL'}
            onResetFilters={() => {
              setSearch('');
              setStatus('ALL');
              setPage(1);
            }}
            emptyMessage="Belum ada ujian."
            emptyAction={
              canManage ? (
                <Button size="sm" onClick={() => setCreating(true)}>
                  <Plus className="size-4" aria-hidden="true" />
                  Buat ujian
                </Button>
              ) : undefined
            }
            toolbar={
              <FilterBar>
                <SearchFilter
                  id="exam-search"
                  label="Cari"
                  value={search}
                  onChange={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  placeholder="Judul atau mapel"
                />
              </FilterBar>
            }
            pagination={{
              page: data?.meta.page ?? page,
              pageSize: data?.meta.pageSize ?? pageSize,
              total: data?.meta.total ?? 0,
              onPageChange: setPage,
              onPageSizeChange: setPageSize,
            }}
          />
        </CardContent>
      </Card>
      <ExamDialog
        exam={creating ? 'new' : null}
        onClose={() => setCreating(false)}
        onSaved={(e) => void navigate(`/cbt/exams/${e.id}`)}
      />
    </div>
  );
}
