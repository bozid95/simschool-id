import {
  AlertTriangle,
  Clock,
  Loader2,
  Lock,
  LockOpen,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { FilterBar, SearchFilter, SelectFilter } from '@/components/filter-bar';
import { RowActions, type RowMenuAction } from '@/components/row-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useConfirm } from '@/hooks/use-confirm';

import {
  useExamResults,
  useExtendAttempt,
  useForceSubmitAttempt,
  useRegenerateExamToken,
  useResetAttempt,
  useUnlockAttempt,
} from '../hooks';
import type { ExamDetail, ExamResultRow } from '../types';
import { type ProctorFilter, ProctorKpiStrip, ProctorTokenBanner } from './proctor-token-banner';

const PAGE_SIZE = 25;
const ONLINE_MS = 2 * 60_000;

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Semua' },
  { value: 'IN_PROGRESS', label: 'Mengerjakan' },
  { value: 'FLAGGED', label: 'Terkunci / Pelanggaran' },
  { value: 'SUBMITTED', label: 'Selesai' },
  { value: 'NOT_STARTED', label: 'Belum Mulai' },
];

const isOnline = (lastSeenAt?: string | null, now = Date.now()) =>
  !!lastSeenAt && now - new Date(lastSeenAt).getTime() < ONLINE_MS;

function formatRemaining(row: ExamResultRow, now: number) {
  if (row.status === 'SUBMITTED') return 'Selesai';
  if (row.status === 'NOT_STARTED' || !row.deadlineAt) return '—';
  const diffSec = Math.max(0, Math.floor((new Date(row.deadlineAt).getTime() - now) / 1000));
  if (diffSec === 0) return 'Habis';
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  return hrs > 0 ? `${hrs}j ${mins}m` : `${mins}m ${String(secs).padStart(2, '0')}d`;
}

function ExtendTimeDialog({
  target,
  examId,
  onClose,
}: {
  target: ExamResultRow | null;
  examId: string;
  onClose: () => void;
}) {
  const extend = useExtendAttempt();
  const [minutes, setMinutes] = useState('15');
  const submit = () => {
    if (!target) return;
    const mins = Number(minutes);
    if (!Number.isInteger(mins) || mins < 1 || mins > 180) {
      toast.error('Tambahan waktu harus antara 1 sampai 180 menit');
      return;
    }
    extend.mutate(
      { examId, studentId: target.student.id, minutes: mins },
      {
        onSuccess: (res) => {
          toast.success(
            `Waktu ${target.student.name} +${mins} mnt (total +${res.extraMinutes} mnt)`,
          );
          onClose();
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };
  return (
    <Dialog open={target !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah waktu ujian</DialogTitle>
          <DialogDescription>
            Perpanjang batas waktu untuk {target?.student.name} ({target?.student.nis}).
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {[10, 15, 30].map((m) => (
              <Button
                key={m}
                type="button"
                size="sm"
                variant={minutes === String(m) ? 'default' : 'outline'}
                onClick={() => setMinutes(String(m))}
              >
                +{m} menit
              </Button>
            ))}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="proctor-extend-mins">Menit tambahan (1–180)</Label>
            <Input
              id="proctor-extend-mins"
              type="number"
              inputMode="numeric"
              min={1}
              max={180}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={extend.isPending}>
            Batal
          </Button>
          <Button type="button" onClick={submit} disabled={extend.isPending}>
            {extend.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ExamProctorCard({ exam, canManage }: { exam: ExamDetail; canManage: boolean }) {
  const isLive = exam.phase === 'OPEN';
  const { data, isLoading, isFetching, error, refetch } = useExamResults(
    exam.id,
    true,
    isLive,
    15_000,
  );
  const confirm = useConfirm();
  const regenerateToken = useRegenerateExamToken();
  const unlock = useUnlockAttempt();
  const forceSubmit = useForceSubmitAttempt();
  const reset = useResetAttempt();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ProctorFilter>('ALL');
  const [page, setPage] = useState(1);
  const [extending, setExtending] = useState<ExamResultRow | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => setNow(Date.now()), 5_000);
    return () => window.clearInterval(id);
  }, [isLive]);

  const token = data?.exam.examToken ?? exam.examToken;
  const rows = useMemo(() => data?.rows ?? [], [data?.rows]);

  const stats = useMemo(() => {
    let inProgress = 0;
    let submitted = 0;
    let notStarted = 0;
    let flagged = 0;
    let online = 0;
    for (const r of rows) {
      if (r.status === 'IN_PROGRESS') {
        inProgress++;
        if (isOnline(r.lastSeenAt, now)) online++;
      } else if (r.status === 'SUBMITTED') {
        submitted++;
      } else {
        notStarted++;
      }
      if (r.locked || (r.violationCount ?? 0) > 0) flagged++;
    }
    return { total: rows.length, inProgress, submitted, notStarted, flagged, online };
  }, [rows, now]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const okStatus =
        filter === 'ALL'
          ? true
          : filter === 'FLAGGED'
            ? Boolean(r.locked) || (r.violationCount ?? 0) > 0
            : r.status === filter;
      const okSearch =
        !q ||
        r.student.name.toLowerCase().includes(q) ||
        r.student.nis.toLowerCase().includes(q) ||
        (r.classroom ?? '').toLowerCase().includes(q);
      return okStatus && okSearch;
    });
  }, [rows, filter, search]);

  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCopyToken = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      toast.success('Token disalin ke clipboard');
    } catch {
      toast.error('Gagal menyalin token');
    }
  };
  const handleRegenerateToken = async () => {
    const ok = await confirm({
      title: 'Buat token ujian baru?',
      description:
        'Token lama tidak berlaku untuk siswa yang baru masuk. Siswa yang sudah mulai tetap lanjut.',
      confirmLabel: 'Buat Token Baru',
    });
    if (!ok) return;
    regenerateToken.mutate(exam.id, {
      onSuccess: (res) => toast.success(`Token baru: ${res.examToken}`),
      onError: (e) => toast.error(e.message),
    });
  };

  const columns = useMemo<DataTableColumn<ExamResultRow>[]>(
    () => [
      {
        id: 'student',
        header: 'Siswa',
        mobile: 'title',
        hideable: false,
        sortValue: (r) => r.student.name,
        cell: (r) => (
          <div>
            <div className="font-medium">{r.student.name}</div>
            <div className="text-xs text-muted-foreground">
              {r.student.nis}
              {r.classroom ? ` · ${r.classroom}` : ''}
            </div>
          </div>
        ),
      },
      {
        id: 'online',
        header: 'Status',
        cell: (r) => {
          if (r.status === 'SUBMITTED') return <Badge variant="default">Selesai</Badge>;
          if (r.status === 'NOT_STARTED') return <Badge variant="outline">Belum mulai</Badge>;
          const online = isOnline(r.lastSeenAt, now);
          return (
            <div className="flex items-center gap-2">
              <span
                className={`size-2.5 shrink-0 rounded-full ${online ? 'bg-emerald-500' : 'bg-muted-foreground/40'}`}
                title={online ? 'Online (< 2 menit)' : 'Offline (> 2 menit)'}
              />
              <span className="text-sm">{online ? 'Online' : 'Offline'}</span>
            </div>
          );
        },
      },
      {
        id: 'progress',
        header: 'Progres',
        align: 'right',
        className: 'tabular-nums',
        cell: (r) =>
          r.status === 'NOT_STARTED'
            ? '—'
            : `${r.answeredCount ?? 0}/${r.totalQuestions ?? exam.questions.length}`,
      },
      {
        id: 'violations',
        header: 'Pelanggaran',
        cell: (r) => {
          const count = r.violationCount ?? 0;
          if (!r.locked && count === 0)
            return <span className="text-xs text-muted-foreground">Aman</span>;
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {r.locked && (
                <Badge variant="destructive" className="gap-1">
                  <Lock className="size-3" aria-hidden="true" />
                  Terkunci
                </Badge>
              )}
              {count > 0 && (
                <Badge variant="destructive" className="gap-1">
                  <AlertTriangle className="size-3" aria-hidden="true" />
                  {count}x
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        id: 'remaining',
        header: 'Sisa Waktu',
        align: 'right',
        className: 'tabular-nums',
        cell: (r) => (
          <div className="flex flex-col items-end">
            <span className="text-sm">{formatRemaining(r, now)}</span>
            {(r.extraMinutes ?? 0) > 0 && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400">
                +{r.extraMinutes} mnt
              </span>
            )}
          </div>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        align: 'right',
        hideable: false,
        mobile: 'actions',
        cell: (r) => {
          if (!canManage || r.status === 'NOT_STARTED') return null;
          const items: RowMenuAction[] = [];
          if (r.status === 'IN_PROGRESS' || r.locked) {
            items.push({
              label: r.locked ? 'Buka Kunci & Reset Sesi' : 'Unlock Login / Reset Sesi',
              icon: LockOpen,
              onSelect: () =>
                unlock.mutate(
                  { examId: exam.id, studentId: r.student.id },
                  {
                    onSuccess: () =>
                      toast.success(`Sesi ${r.student.name} dibuka; siswa bisa login kembali`),
                    onError: (e) => toast.error(e.message),
                  },
                ),
            });
          }
          if (r.status === 'IN_PROGRESS') {
            items.push({ label: 'Tambah Waktu', icon: Clock, onSelect: () => setExtending(r) });
            items.push({
              label: 'Paksa Selesai',
              icon: SendHorizontal,
              destructive: true,
              confirm: {
                title: `Paksa selesai untuk ${r.student.name}?`,
                description:
                  'Jawaban siswa yang sudah tersimpan akan langsung dikumpulkan dan dinilai.',
                confirmLabel: 'Paksa Selesai',
                destructive: true,
              },
              onSelect: () =>
                forceSubmit.mutate(
                  { examId: exam.id, studentId: r.student.id },
                  {
                    onSuccess: () => toast.success(`Ujian ${r.student.name} diselesaikan`),
                    onError: (e) => toast.error(e.message),
                  },
                ),
            });
          }
          items.push({
            label: 'Ulang Ujian',
            icon: RotateCcw,
            destructive: true,
            confirm: {
              title: `Izinkan ${r.student.name} mengulang?`,
              description: 'Jawaban dan nilai sebelumnya dihapus (tercatat di log audit).',
              confirmLabel: 'Ulang Ujian',
              destructive: true,
            },
            onSelect: () =>
              reset.mutate(
                { examId: exam.id, studentId: r.student.id },
                {
                  onSuccess: () => toast.success(`${r.student.name} dapat mengerjakan ulang`),
                  onError: (e) => toast.error(e.message),
                },
              ),
          });
          return <RowActions label={r.student.name} items={items} />;
        },
      },
    ],
    [canManage, exam.id, exam.questions.length, forceSubmit, now, reset, unlock],
  );

  return (
    <div className="flex flex-col gap-4">
      {exam.requireToken && (
        <ProctorTokenBanner
          token={token}
          canManage={canManage}
          isRegenerating={regenerateToken.isPending}
          onCopy={() => void handleCopyToken()}
          onRegenerate={() => void handleRegenerateToken()}
        />
      )}

      <ProctorKpiStrip
        stats={stats}
        activeFilter={filter}
        onSelectFilter={(next) => {
          setFilter(next);
          setPage(1);
        }}
      />

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">Pantauan Peserta</CardTitle>
              {isLive && (
                <Badge
                  variant="outline"
                  className="gap-1.5 border-emerald-500/40 text-emerald-700 dark:text-emerald-400"
                >
                  <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                  Live · 15 dtk
                </Badge>
              )}
            </div>
            <CardDescription>
              {stats.inProgress} mengerjakan ({stats.online} online) · {stats.submitted}/
              {stats.total} selesai
              {stats.flagged > 0 ? ` · ${stats.flagged} pelanggaran/terkunci` : ''}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>
            <RefreshCw
              className={`size-4 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Segarkan
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable
            data={pageRows}
            columns={columns}
            getRowId={(r) => r.student.id}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            emptyMessage="Belum ada peserta terdaftar di kelas ujian ini."
            hasActiveFilters={search !== '' || filter !== 'ALL'}
            onResetFilters={() => {
              setSearch('');
              setFilter('ALL');
              setPage(1);
            }}
            toolbar={
              <FilterBar>
                <SearchFilter
                  id="proctor-search"
                  label="Cari peserta"
                  value={search}
                  onChange={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  placeholder="Nama, NIS, atau kelas"
                />
                <SelectFilter
                  id="proctor-filter"
                  label="Filter status"
                  value={filter}
                  onChange={(v) => {
                    setFilter(v as ProctorFilter);
                    setPage(1);
                  }}
                  options={FILTER_OPTIONS}
                />
              </FilterBar>
            }
            pagination={{
              page,
              pageSize: PAGE_SIZE,
              total: filtered.length,
              onPageChange: setPage,
            }}
          />
        </CardContent>
      </Card>

      <ExtendTimeDialog target={extending} examId={exam.id} onClose={() => setExtending(null)} />
    </div>
  );
}
