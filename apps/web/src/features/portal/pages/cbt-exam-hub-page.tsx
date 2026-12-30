import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock,
  KeyRound,
  LogOut,
  MonitorCheck,
  Play,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { StatCard } from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api';
import { formatDateTime, setAppTimeZone } from '@/lib/format';
import { applySchoolFavicon, usePageSeo } from '@/lib/seo';
import { applySchoolTheme } from '@/lib/theme';

import { getPortalMe, portalKeys, portalLogout } from '../api';
import { PortalError } from '../components/portal-query-state';
import { clearAllExamDrafts } from '../exam-answers';
import { getPortalExams, type PortalExam } from '../portal-modules-api';

function CbtExamCard({ exam }: { exam: PortalExam }) {
  const navigate = useNavigate();
  const a = exam.attempt;
  const isOpen = exam.phase === 'OPEN' && a?.status !== 'SUBMITTED';
  const isResume = a?.status === 'IN_PROGRESS';

  return (
    <Card
      className={
        isOpen
          ? 'overflow-hidden border-primary/40 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md'
          : 'overflow-hidden shadow-xs transition-all duration-200 hover:shadow-sm'
      }
    >
      <div
        className={
          isOpen
            ? 'h-1 w-full bg-primary'
            : a?.status === 'SUBMITTED'
              ? 'h-1 w-full bg-primary/45'
              : 'h-1 w-full bg-muted'
        }
      />
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="secondary">{exam.subject}</Badge>
          <div className="flex items-center gap-1.5">
            {isOpen && (
              <Badge
                variant="outline"
                className="gap-1.5 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              >
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                {isResume ? 'Berlangsung' : 'Aktif'}
              </Badge>
            )}
            {exam.requireToken && isOpen && !isResume && (
              <Badge variant="outline" className="gap-1">
                <KeyRound className="size-3" aria-hidden="true" />
                Token
              </Badge>
            )}
            {a?.status === 'SUBMITTED' && (
              <Badge variant="outline" className="gap-1 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Selesai
              </Badge>
            )}
          </div>
        </div>
        <CardTitle className="mt-1 text-base">{exam.title}</CardTitle>
        <CardDescription>
          {exam.questionCount} soal · {exam.durationMinutes} menit
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="grid gap-1 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <div className="flex items-center justify-between gap-2">
            <span>Mulai</span>
            <span className="font-medium text-foreground tabular-nums">
              {formatDateTime(exam.startsAt)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span>Selesai</span>
            <span className="font-medium text-foreground tabular-nums">
              {formatDateTime(exam.endsAt)}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t pt-3">
        {a?.status === 'SUBMITTED' ? (
          <div className="w-full text-sm">
            {a.score !== null ? (
              <span>
                Nilai <strong className="text-base tabular-nums">{a.score}</strong>
                {a.correctCount !== null && (
                  <span className="text-muted-foreground"> · {a.correctCount} benar</span>
                )}
              </span>
            ) : a.gradingPending ? (
              <span className="text-muted-foreground">Menunggu koreksi uraian</span>
            ) : (
              <span className="text-muted-foreground">Nilai diumumkan guru</span>
            )}
          </div>
        ) : isResume ? (
          <Button
            className="w-full"
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen?.().catch(() => undefined);
              }
              void navigate(`/ujian/${exam.id}`);
            }}
          >
            <Play className="size-4" aria-hidden="true" />
            Lanjutkan
          </Button>
        ) : exam.phase === 'OPEN' ? (
          <Button
            className="w-full"
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen?.().catch(() => undefined);
              }
              void navigate(`/ujian/${exam.id}`);
            }}
          >
            <Play className="size-4" aria-hidden="true" />
            Mulai Ujian
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">
            {exam.phase === 'CLOSED' ? 'Ditutup' : 'Belum dibuka'}
          </span>
        )}
      </CardFooter>
    </Card>
  );
}

export function Component() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const meQ = useQuery({ queryKey: portalKeys.me, queryFn: getPortalMe, retry: false });
  const examsQ = useQuery({
    queryKey: ['portal', 'exams'],
    queryFn: getPortalExams,
    enabled: Boolean(meQ.data && !meQ.data.mustChangePassword && meQ.data.modules.includes('cbt')),
  });

  const logoutMut = useMutation({
    mutationFn: portalLogout,
    onSuccess: () => {
      qc.removeQueries({ queryKey: ['portal'] });
      clearAllExamDrafts();
      void navigate('/ujian', { replace: true });
    },
    onError: (e) => {
      if (e instanceof ApiError && e.status === 401) {
        qc.removeQueries({ queryKey: ['portal'] });
        clearAllExamDrafts();
        void navigate('/ujian', { replace: true });
        return;
      }
      toast.error((e as Error).message);
    },
  });

  useEffect(() => {
    if (meQ.data) {
      applySchoolTheme(meQ.data.school.primaryColor, meQ.data.school.accentColor);
      applySchoolFavicon(meQ.data.school.logoUrl);
      setAppTimeZone(meQ.data.school.timezone);
    }
  }, [meQ.data]);

  usePageSeo({
    title: meQ.data ? `Ujian Online — ${meQ.data.school.name}` : 'Ujian Online',
    noIndex: true,
    themeColor: meQ.data?.school.primaryColor,
  });

  if (meQ.isLoading) {
    return (
      <div className="flex min-h-dvh flex-col gap-4 bg-muted/30 p-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }
  if (meQ.isError || !meQ.data) return <Navigate to="/ujian" replace />;
  if (meQ.data.mustChangePassword) return <Navigate to="/portal/change-password" replace />;

  const me = meQ.data;
  const exams = examsQ.data ?? [];
  const openExams = exams.filter((e) => e.phase === 'OPEN' && e.attempt?.status !== 'SUBMITTED');
  const upcomingExams = exams.filter(
    (e) => e.phase === 'UPCOMING' && e.attempt?.status !== 'SUBMITTED',
  );
  const doneExams = exams.filter((e) => e.attempt?.status === 'SUBMITTED' || e.phase === 'CLOSED');

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-primary/[0.04] via-background to-muted/30 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {me.school.logoUrl ? (
              <img
                src={me.school.logoUrl}
                alt={me.school.name}
                className="size-10 shrink-0 rounded-xl bg-background p-1 object-contain shadow-xs ring-1 ring-border"
              />
            ) : (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <MonitorCheck className="size-5" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight sm:text-base">
                Ujian Online (CBT)
              </div>
              <div className="truncate text-xs text-muted-foreground">{me.school.name}</div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-border/70 bg-card/80 py-1 pr-3 pl-1.5 text-xs shadow-2xs sm:flex">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                <UserRound className="size-3.5" aria-hidden="true" />
              </span>
              <span className="font-semibold text-foreground">{me.student.name}</span>
              <span className="text-muted-foreground">
                · {me.student.nis}
                {me.activeClass ? ` · ${me.activeClass.classroomName}` : ''}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={logoutMut.isPending}
              onClick={() => logoutMut.mutate()}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="flex w-full flex-1 flex-col gap-6 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Berlangsung"
            value={openExams.length}
            subtitle={openExams.length > 0 ? 'Siap dikerjakan' : 'Tidak ada ujian aktif'}
            icon={Play}
            color="emerald"
          />
          <StatCard
            title="Akan Datang"
            value={upcomingExams.length}
            subtitle="Jadwal berikutnya"
            icon={Clock}
            color="blue"
          />
          <StatCard
            title="Selesai"
            value={doneExams.length}
            subtitle="Riwayat ujian"
            icon={CheckCircle2}
            color="violet"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">Daftar Ujian</h1>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={examsQ.isFetching}
            onClick={() => void examsQ.refetch()}
          >
            <RefreshCw
              className={`size-4 ${examsQ.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Muat ulang
          </Button>
        </div>

        {!me.modules.includes('cbt') ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Modul Ujian Online belum aktif.
            </CardContent>
          </Card>
        ) : examsQ.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
          </div>
        ) : examsQ.error ? (
          <PortalError error={examsQ.error} fallback="Gagal memuat daftar ujian" />
        ) : exams.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
              <MonitorCheck className="size-7 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm font-medium">Belum ada ujian</p>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-6">
            {openExams.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Berlangsung ({openExams.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {openExams.map((e) => (
                    <CbtExamCard key={e.id} exam={e} />
                  ))}
                </div>
              </section>
            )}

            {upcomingExams.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Akan Datang ({upcomingExams.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {upcomingExams.map((e) => (
                    <CbtExamCard key={e.id} exam={e} />
                  ))}
                </div>
              </section>
            )}

            {doneExams.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Selesai ({doneExams.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {doneExams.map((e) => (
                    <CbtExamCard key={e.id} exam={e} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
