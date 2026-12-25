import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  Check,
  ClipboardCheck,
  Copy,
  FileQuestion,
  KeyRound,
  Monitor,
  Play,
  Plus,
  Radio,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/query-error';
import { StatCard } from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/features/auth/use-me';
import { formatDateTime } from '@/lib/format';

import { ExamDialog } from '../components/exam-dialog';
import { ExamPhaseBadge } from '../components/exam-phase-badge';
import { useCbtClassrooms, useCbtFolders, useExams } from '../hooks';
import type { Exam } from '../types';

function formatClassroomLabel(exam: Exam, classroomNames: Map<string, string>) {
  const names = exam.classroomIds
    .map((id) => classroomNames.get(id))
    .filter((v): v is string => Boolean(v));
  if (names.length > 0) return names.join(', ');
  return `${exam.classroomIds.length} kelas`;
}

function LiveExamCard({
  exam,
  classroomNames,
  copiedId,
  onCopyToken,
}: {
  exam: Exam;
  classroomNames: Map<string, string>;
  copiedId: string | null;
  onCopyToken: (examId: string, token: string) => void;
}) {
  const isCopied = copiedId === exam.id;

  return (
    <Card className="border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base">{exam.title}</CardTitle>
            <CardDescription>{exam.subject}</CardDescription>
          </div>
          <Badge
            variant="outline"
            className="gap-1.5 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          >
            <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
            Berlangsung
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="grid gap-1.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Users className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{formatClassroomLabel(exam, classroomNames)}</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
            <span>
              {formatDateTime(exam.startsAt)} – {formatDateTime(exam.endsAt)} ·{' '}
              {exam.durationMinutes} mnt
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/20 pt-3">
          {exam.requireToken && exam.examToken ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 border-emerald-500/30 bg-background font-mono"
              onClick={() => onCopyToken(exam.id, exam.examToken!)}
            >
              <KeyRound
                className="size-3.5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span className="font-semibold tracking-wider">{exam.examToken}</span>
              {isCopied ? (
                <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground tabular-nums">
              {exam.attemptCount} peserta mulai · {exam.questionCount} soal
            </span>
          )}
          <Button size="sm" asChild>
            <Link to={`/cbt/proctor/${exam.id}`}>
              <ShieldCheck className="size-4" aria-hidden="true" />
              Buka Ruang Pengawas
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function Component() {
  const { data: me } = useMe();
  const navigate = useNavigate();
  const perms = useMemo(() => new Set(me?.permissions ?? []), [me?.permissions]);
  const canManageExams = perms.has('cbt.exam.manage');
  const canManageQuestions = perms.has('cbt.question.manage');
  const canReadResults = perms.has('cbt.result.read');

  const examsQuery = useExams({ page: 1, pageSize: 50 });
  const foldersQuery = useCbtFolders(canManageQuestions);
  const classroomsQuery = useCbtClassrooms(canManageExams);

  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const cbtUrl = typeof window !== 'undefined' ? `${window.location.origin}/ujian` : '/ujian';

  const copyCbtUrl = async () => {
    try {
      await navigator.clipboard.writeText(cbtUrl);
      toast.success('URL Exambrowser disalin');
    } catch {
      toast.error('Gagal menyalin URL');
    }
  };

  const classroomNames = useMemo(
    () => new Map((classroomsQuery.data ?? []).map((c) => [c.id, c.name])),
    [classroomsQuery.data],
  );

  const { openExams, upcomingExams, draftExams, upcomingAndDraft, closedExams } = useMemo(() => {
    const list = examsQuery.data?.data ?? [];
    const open = list.filter((e) => e.phase === 'OPEN');
    const upcoming = list.filter((e) => e.phase === 'UPCOMING');
    const draft = list.filter((e) => e.phase === 'DRAFT');
    const closed = list
      .filter((e) => e.phase === 'CLOSED')
      .sort((a, b) => new Date(b.endsAt).getTime() - new Date(a.endsAt).getTime());

    const upcomingDraftSorted = [...upcoming, ...draft].sort((a, b) => {
      if (a.phase !== b.phase) return a.phase === 'UPCOMING' ? -1 : 1;
      return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
    });

    return {
      openExams: open,
      upcomingExams: upcoming,
      draftExams: draft,
      upcomingAndDraft: upcomingDraftSorted.slice(0, 5),
      closedExams: closed,
    };
  }, [examsQuery.data]);

  const { totalQuestions, folderCount } = useMemo(() => {
    const folders = foldersQuery.data?.folders ?? [];
    const unfiled = foldersQuery.data?.unfiledCount ?? 0;
    const ids = new Set(folders.map((f) => f.id));
    const rootSum = folders
      .filter((f) => !f.parentId || !ids.has(f.parentId))
      .reduce((acc, f) => acc + f.totalQuestionCount, 0);
    return {
      totalQuestions: rootSum + unfiled,
      folderCount: folders.length,
    };
  }, [foldersQuery.data]);

  const handleCopyToken = async (examId: string, token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      setCopiedId(examId);
      toast.success(`Token ${token} disalin`);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === examId ? null : cur));
      }, 2000);
    } catch {
      toast.error('Gagal menyalin token');
    }
  };

  if (examsQuery.error) {
    return <QueryError error={examsQuery.error} onRetry={() => void examsQuery.refetch()} />;
  }

  const isLoading = examsQuery.isLoading;
  const openParticipants = openExams.reduce((sum, e) => sum + e.attemptCount, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard Ujian Online"
        description="Ringkasan pelaksanaan ujian, jadwal terdekat, bank soal, dan hasil penilaian."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canManageQuestions && (
              <Button variant="outline" asChild>
                <Link to="/cbt/questions">
                  <FileQuestion className="size-4" aria-hidden="true" />
                  Buka Bank Soal
                </Link>
              </Button>
            )}
            {canManageExams && (
              <Button onClick={() => setCreating(true)}>
                <Plus className="size-4" aria-hidden="true" />
                Buat Ujian / Tugas
              </Button>
            )}
          </div>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[124px] w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
          <StatCard
            title="Sedang Berlangsung"
            value={openExams.length}
            subtitle={
              openExams.length > 0 ? `${openParticipants} peserta mulai` : 'Tidak ada ujian aktif'
            }
            icon={Radio}
            color="emerald"
            to="/cbt/proctor"
          />
          <StatCard
            title="Jadwal Akan Datang"
            value={upcomingExams.length}
            subtitle={
              draftExams.length > 0 ? `${draftExams.length} draf tersimpan` : 'Siap dilaksanakan'
            }
            icon={CalendarClock}
            color="blue"
            to="/cbt/exams"
          />
          <StatCard
            title="Bank Soal"
            value={canManageQuestions && foldersQuery.data ? totalQuestions : '—'}
            subtitle={
              canManageQuestions && foldersQuery.data
                ? `${folderCount} folder tersimpan`
                : 'Koleksi soal ujian'
            }
            icon={FileQuestion}
            color="violet"
            to={canManageQuestions ? '/cbt/questions' : undefined}
          />
          <StatCard
            title="Ujian Selesai"
            value={closedExams.length}
            subtitle="Koreksi & analisis nilai"
            icon={ClipboardCheck}
            color="amber"
            to={canReadResults ? '/cbt/grading' : undefined}
          />
        </div>
      )}

      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Monitor className="size-4" aria-hidden="true" />
            </div>
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="font-semibold text-foreground">
                Akses Ujian Exambrowser & Lab Komputer
              </div>
              <p className="text-muted-foreground">
                Gunakan URL ini sebagai alamat tetap pada <strong>Exambrowser</strong> atau komputer
                lab untuk ujian resmi. Untuk <strong>tugas harian</strong>, siswa cukup mengerjakan
                lewat <strong>Portal Siswa</strong>.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <code className="rounded-md border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground">
              {cbtUrl}
            </code>
            <Button type="button" variant="outline" size="sm" onClick={() => void copyCbtUrl()}>
              <Copy className="size-3.5" aria-hidden="true" />
              Salin URL
            </Button>
          </div>
        </CardContent>
      </Card>

      {!isLoading && openExams.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="size-2.5 animate-pulse rounded-full bg-emerald-500" />
              <h2 className="text-sm font-semibold tracking-tight">
                Sorotan Ujian Berlangsung ({openExams.length})
              </h2>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/cbt/proctor">
                Semua ruang pengawas
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {openExams.map((exam) => (
              <LiveExamCard
                key={exam.id}
                exam={exam}
                classroomNames={classroomNames}
                copiedId={copiedId}
                onCopyToken={(id, token) => void handleCopyToken(id, token)}
              />
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base">Jadwal Terdekat & Draf</CardTitle>
              <CardDescription>Ujian yang akan berlangsung atau belum diterbitkan</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/cbt/exams">
                Semua
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : upcomingAndDraft.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
                <p>Belum ada jadwal terdekat atau draf ujian.</p>
                {canManageExams && (
                  <Button variant="outline" size="sm" onClick={() => setCreating(true)}>
                    <Plus className="size-4" aria-hidden="true" />
                    Buat Ujian / Tugas
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y">
                {upcomingAndDraft.map((exam) => (
                  <div
                    key={exam.id}
                    className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/cbt/exams/${exam.id}`}
                          className="truncate font-medium hover:underline"
                        >
                          {exam.title}
                        </Link>
                        <ExamPhaseBadge phase={exam.phase} />
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {exam.subject} · {formatDateTime(exam.startsAt)} · {exam.durationMinutes}{' '}
                        mnt · {exam.questionCount} soal
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {exam.questionCount > 0 && (
                        <Button variant="outline" size="sm" asChild>
                          <Link to={`/cbt/exams/${exam.id}/preview`}>
                            <Play className="size-3.5" aria-hidden="true" />
                            Simulasi
                          </Link>
                        </Button>
                      )}
                      <Button variant="secondary" size="sm" asChild>
                        <Link to={`/cbt/exams/${exam.id}`}>Detail</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base">Ujian Selesai Terbaru</CardTitle>
              <CardDescription>Akses cepat hasil, nilai, dan koreksi uraian</CardDescription>
            </div>
            {canReadResults && (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/cbt/grading">
                  Semua
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : closedExams.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Belum ada ujian yang selesai.
              </div>
            ) : (
              <div className="divide-y">
                {closedExams.slice(0, 5).map((exam) => (
                  <div
                    key={exam.id}
                    className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/cbt/grading/${exam.id}`}
                        className="block truncate font-medium hover:underline"
                      >
                        {exam.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                        {exam.subject} · Selesai {formatDateTime(exam.endsAt)} · {exam.attemptCount}{' '}
                        peserta
                      </p>
                    </div>
                    <Button variant="outline" size="sm" className="shrink-0" asChild>
                      <Link to={`/cbt/grading/${exam.id}`}>
                        <BarChart3 className="size-3.5" aria-hidden="true" />
                        Hasil & Nilai
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ExamDialog
        exam={creating ? 'new' : null}
        onClose={() => setCreating(false)}
        onSaved={(e) => void navigate(`/cbt/exams/${e.id}`)}
      />
    </div>
  );
}
