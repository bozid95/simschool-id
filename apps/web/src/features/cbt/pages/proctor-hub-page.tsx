import {
  CalendarClock,
  Copy,
  KeyRound,
  Link2,
  Radio,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { FilterBar, SearchFilter } from '@/components/filter-bar';
import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/query-error';
import { StatCard } from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/features/auth/use-me';
import { formatDateTime } from '@/lib/format';

import { ExamPhaseBadge } from '../components/exam-phase-badge';
import { useCbtClassrooms, useExams } from '../hooks';
import type { Exam } from '../types';

function ExamProctorItem({
  exam,
  classroomNames,
}: {
  exam: Exam;
  classroomNames: Map<string, string>;
}) {
  const classes = exam.classroomIds
    .map((id) => classroomNames.get(id))
    .filter((v): v is string => Boolean(v));
  const classLabel =
    classes.length > 0 ? classes.join(', ') : `${exam.classroomIds.length} kelas peserta`;

  const copyToken = async () => {
    if (!exam.examToken) return;
    try {
      await navigator.clipboard.writeText(exam.examToken);
      toast.success('Token disalin');
    } catch {
      toast.error('Gagal menyalin token');
    }
  };

  return (
    <Card
      className={
        exam.phase === 'OPEN'
          ? 'overflow-hidden border-emerald-500/40 shadow-sm transition-shadow hover:shadow-md'
          : 'overflow-hidden shadow-xs transition-shadow hover:shadow-sm'
      }
    >
      <div
        className={
          exam.phase === 'OPEN'
            ? 'h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500'
            : 'h-1 w-full bg-gradient-to-r from-blue-500/70 to-indigo-500/70'
        }
      />
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate text-base">{exam.title}</CardTitle>
            <CardDescription className="mt-0.5">{exam.subject}</CardDescription>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {exam.phase === 'OPEN' && (
              <Badge
                variant="outline"
                className="gap-1.5 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              >
                <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                Live
              </Badge>
            )}
            <ExamPhaseBadge phase={exam.phase} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 pt-1">
        <div className="grid gap-1.5 rounded-lg bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Users className="size-3.5 shrink-0 text-foreground/70" aria-hidden="true" />
            <span className="truncate font-medium text-foreground">{classLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="size-3.5 shrink-0 text-foreground/70" aria-hidden="true" />
            <span>
              {formatDateTime(exam.startsAt)} – {formatDateTime(exam.endsAt)} ·{' '}
              {exam.durationMinutes} mnt
            </span>
          </div>
          {exam.requireToken && !exam.examToken && (
            <div className="flex items-center gap-2">
              <KeyRound className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>Token ujian aktif</span>
            </div>
          )}
        </div>

        {exam.requireToken && exam.examToken && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-blue-500/25 bg-gradient-to-r from-blue-500/10 via-indigo-500/5 to-transparent px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400">
                <KeyRound className="size-4" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Token Ujian
                </div>
                <div className="font-mono text-lg font-bold tracking-[0.22em] text-foreground">
                  {exam.examToken}
                </div>
              </div>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={() => void copyToken()}>
              <Copy className="size-3.5" aria-hidden="true" />
              Salin
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <span className="text-xs text-muted-foreground tabular-nums">
            {exam.attemptCount} peserta mulai · {exam.questionCount} soal
          </span>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link to={`/cbt/exams/${exam.id}`}>Detail</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to={`/cbt/proctor/${exam.id}`}>
                <ShieldCheck className="size-4" aria-hidden="true" />
                Buka Ruang Pengawas
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function filterExams(list: Exam[], q: string) {
  if (!q) return list;
  return list.filter(
    (e) => e.title.toLowerCase().includes(q) || e.subject.toLowerCase().includes(q),
  );
}

export function Component() {
  const { data: me } = useMe();
  const canManage = !!me?.permissions.includes('cbt.exam.manage');
  const [search, setSearch] = useState('');
  const openExams = useExams({ page: 1, pageSize: 100, status: 'OPEN' });
  const upcomingExams = useExams({ page: 1, pageSize: 100, status: 'UPCOMING' });
  const classrooms = useCbtClassrooms(canManage);

  const classroomNames = useMemo(
    () => new Map((classrooms.data ?? []).map((c) => [c.id, c.name])),
    [classrooms.data],
  );

  const allOpen = useMemo(() => openExams.data?.data ?? [], [openExams.data]);
  const allUpcoming = useMemo(() => upcomingExams.data?.data ?? [], [upcomingExams.data]);

  const totalStarted = useMemo(
    () =>
      allOpen.reduce((acc, e) => acc + e.attemptCount, 0) +
      allUpcoming.reduce((acc, e) => acc + e.attemptCount, 0),
    [allOpen, allUpcoming],
  );

  const q = search.trim().toLowerCase();
  const openList = useMemo(() => filterExams(allOpen, q), [allOpen, q]);
  const upcomingList = useMemo(() => filterExams(allUpcoming, q), [allUpcoming, q]);

  const isLoading = openExams.isLoading || upcomingExams.isLoading;
  const isFetching = openExams.isFetching || upcomingExams.isFetching;
  const error = openExams.error ?? upcomingExams.error;

  const refreshAll = () => {
    void openExams.refetch();
    void upcomingExams.refetch();
  };

  if (error) return <QueryError error={error} onRetry={refreshAll} />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ruang pengawas"
        description="Pantau ujian yang sedang berlangsung atau terjadwal, kelola token, buka kunci login, dan tambah waktu siswa."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const url = `${window.location.origin}/ujian`;
                void navigator.clipboard
                  .writeText(url)
                  .then(() => toast.success('URL CBT (/ujian) untuk Exambrowser disalin'))
                  .catch(() => toast.error('Gagal menyalin URL'));
              }}
            >
              <Link2 className="size-4" aria-hidden="true" />
              Salin URL Exambrowser
            </Button>
            <Button variant="outline" size="sm" onClick={refreshAll} disabled={isFetching}>
              <RefreshCw
                className={`size-4 ${isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Muat ulang
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Sedang Berlangsung"
          value={allOpen.length}
          subtitle={allOpen.length > 0 ? 'Sesi ujian aktif sekarang' : 'Belum ada sesi live'}
          icon={Radio}
          color="emerald"
        />
        <StatCard
          title="Jadwal Akan Datang"
          value={allUpcoming.length}
          subtitle="Ujian terbit siap dimulai"
          icon={CalendarClock}
          color="blue"
        />
        <StatCard
          title="Total Peserta Mulai"
          value={totalStarted}
          subtitle="Siswa sudah masuk ujian"
          icon={Users}
          color="violet"
        />
      </div>

      <FilterBar>
        <SearchFilter
          id="proctor-hub-search"
          label="Cari ujian"
          value={search}
          onChange={setSearch}
          placeholder="Judul ujian atau mata pelajaran"
        />
      </FilterBar>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      ) : openList.length === 0 && upcomingList.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Radio className="size-8 text-muted-foreground" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium">Tidak ada ujian berlangsung atau terjadwal</p>
              <p className="text-sm text-muted-foreground">
                Ujian yang sudah diterbitkan dan aktif akan otomatis muncul di sini.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/cbt/exams">Buka Jadwal Ujian</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {openList.length > 0 && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold tracking-tight">
                  Sedang Berlangsung ({openList.length})
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {openList.map((exam) => (
                  <ExamProctorItem key={exam.id} exam={exam} classroomNames={classroomNames} />
                ))}
              </div>
            </section>
          )}

          {upcomingList.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold tracking-tight text-muted-foreground">
                Terjadwal ({upcomingList.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {upcomingList.map((exam) => (
                  <ExamProctorItem key={exam.id} exam={exam} classroomNames={classroomNames} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
