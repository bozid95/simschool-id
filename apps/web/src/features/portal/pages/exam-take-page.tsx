import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, KeyRound, Loader2, ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime, setAppTimeZone } from '@/lib/format';
import { applySchoolTheme } from '@/lib/theme';

import { getPortalMe, portalKeys } from '../api';
import { ExamRunnerShell, type SyncStatus } from '../components/exam-runner-shell';
import { PortalError, PortalLoading } from '../components/portal-query-state';
import {
  clearExamDraft,
  countAnswerStatuses,
  type ExamLocalDraft,
  isAnswered,
  mergeDraftAnswers,
  readExamDraft,
  writeExamDraft,
} from '../exam-answers';
import {
  type ExamAnswer,
  getAttempt,
  getPortalExams,
  type PortalAttempt,
  type PortalExam,
  recordExamViolation,
  saveExamAnswers,
  startExam,
  submitExam,
} from '../portal-modules-api';
import { pageTitle, softCard } from '../styles';

function PreExamView({ exam, onStarted }: { exam: PortalExam; onStarted: (a: PortalAttempt) => void }) {
  const [token, setToken] = useState('');
  const [useFullscreen, setUseFullscreen] = useState(true);
  const start = useMutation({
    mutationFn: () => startExam(exam.id, exam.requireToken ? token.trim() : undefined),
    onSuccess: (attempt) => {
      if (useFullscreen) document.documentElement.requestFullscreen?.().catch(() => undefined);
      onStarted(attempt);
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/30 p-4">
      <div className="flex w-full max-w-lg flex-col gap-4">
        <Link to="/portal/exams" className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />Kembali ke daftar ujian
        </Link>
        <Card className={`${softCard} flex flex-col gap-5 p-6`}>
          <div>
            <div className="text-xs font-medium text-primary">{exam.subject}</div>
            <h1 className="mt-1 text-xl font-semibold tracking-tight">{exam.title}</h1>
            <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted-foreground">
              <span>{exam.questionCount} soal · {exam.durationMinutes} menit ·</span>
              <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden="true" />Ditutup {formatDateTime(exam.endsAt)}</span>
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
            <div className="flex items-center gap-2 font-semibold"><ShieldAlert className="size-4 text-amber-700" aria-hidden="true" />Peraturan Ujian</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
              <li>Waktu ujian terus berjalan sejak kamu menekan tombol mulai.</li>
              <li>Jangan berpindah tab, menutup, atau meninggalkan halaman ujian selama berlangsung.</li>
              <li>Jawaban tersimpan otomatis termasuk saat koneksi sempat terputus.</li>
              <li>Pastikan koneksi aktif saat mengumpulkan jawaban di akhir ujian.</li>
            </ul>
          </div>
          {exam.requireToken && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="exam-token" className="inline-flex items-center gap-1.5"><KeyRound className="size-3.5" aria-hidden="true" />Token Ujian</Label>
              <Input id="exam-token" value={token} onChange={(e) => setToken(e.target.value.toUpperCase())} placeholder="Masukkan token dari pengawas" autoComplete="off" className="font-mono tracking-widest uppercase" />
            </div>
          )}
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" checked={useFullscreen} onChange={(e) => setUseFullscreen(e.target.checked)} className="size-4 rounded border" />
            Masuk mode layar penuh (fullscreen) saat mulai ujian
          </label>
          <Button size="lg" disabled={(Boolean(exam.requireToken) && !token.trim()) || start.isPending} onClick={() => start.mutate()} className="w-full">
            {start.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {exam.attempt?.status === 'IN_PROGRESS' ? 'Lanjutkan Ujian' : 'Mulai Ujian'}
          </Button>
        </Card>
      </div>
    </div>
  );
}

function ResultView({ attempt }: { attempt: PortalAttempt }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/30 p-4">
      <Card className={`${softCard} flex w-full max-w-md flex-col items-center gap-4 px-6 py-10 text-center`}>
        <CheckCircle2 className="size-14 text-emerald-600" aria-hidden="true" />
        <div className="space-y-1">
          <h1 className={pageTitle}>{attempt.title}</h1>
          <p className="text-sm text-muted-foreground">Jawabanmu sudah dikumpulkan.</p>
        </div>
        {attempt.gradingPending && <p className="text-sm text-muted-foreground">Nilai keluar setelah soal uraian dikoreksi guru.</p>}
        {attempt.score !== null && (
          <div className="rounded-2xl bg-muted/50 px-6 py-4">
            <div className="text-4xl font-semibold tabular-nums">{attempt.score}</div>
            <div className="mt-1 text-sm text-muted-foreground">{attempt.correctCount} dari {attempt.questionCount} soal benar</div>
          </div>
        )}
        <Button asChild variant="outline" className="mt-2 w-full">
          <Link to="/portal/exams"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke Daftar Ujian</Link>
        </Button>
      </Card>
    </div>
  );
}

function LiveRunner({
  attempt,
  examId,
  initialDraft,
  onReloadStatus,
}: {
  attempt: PortalAttempt;
  examId: string;
  initialDraft: ExamLocalDraft | null;
  onReloadStatus: () => void;
}) {
  const qc = useQueryClient();
  const [answers, setAnswers] = useState<Record<string, ExamAnswer>>(() =>
    mergeDraftAnswers(attempt.answers, initialDraft),
  );
  const [flagged, setFlagged] = useState<string[]>(() =>
    initialDraft?.dirtyFlagged ? initialDraft.flagged : (attempt.flagged ?? []),
  );
  const [now, setNow] = useState(() => Date.now());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'saved',
  );
  const [liveViolation, setLiveViolation] = useState<{ count: number; locked: boolean } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [autoSubmitFailed, setAutoSubmitFailed] = useState(false);

  const locked = Boolean(attempt.locked) || Boolean(liveViolation?.locked);
  const violationCount = Math.max(attempt.violationCount ?? 0, liveViolation?.count ?? 0);
  const [offset] = useState(() => new Date(attempt.serverNow).getTime() - Date.now());
  const deadline = new Date(attempt.deadlineAt).getTime();
  const remaining = deadline - (now + offset);

  const answersRef = useRef(answers);
  const flaggedRef = useRef(flagged);
  const lockedRef = useRef(locked);
  const pendingAnswers = useRef<Record<string, ExamAnswer | null>>({ ...(initialDraft?.dirtyAnswers ?? {}) });
  const pendingFlagged = useRef(Boolean(initialDraft?.dirtyFlagged));
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishedRef = useRef(false);
  const timeUpRef = useRef(false);
  const autoSubmitRetryRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
    flaggedRef.current = flagged;
    lockedRef.current = locked;
  }, [answers, flagged, locked]);

  const persistDraft = useCallback(() => {
    writeExamDraft(examId, {
      startedAt: attempt.startedAt,
      answers: answersRef.current,
      flagged: flaggedRef.current,
      dirtyAnswers: pendingAnswers.current,
      dirtyFlagged: pendingFlagged.current,
      updatedAt: Date.now(),
    });
  }, [examId, attempt.startedAt]);

  const flush = useCallback(async () => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
    const batch = pendingAnswers.current;
    const sendFlagged = pendingFlagged.current;
    const hasAnswers = Object.keys(batch).length > 0;
    if (!hasAnswers && !sendFlagged) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      throw new Error('Tidak ada koneksi internet. Jawaban tersimpan di perangkat.');
    }
    pendingAnswers.current = {};
    pendingFlagged.current = false;
    setSyncStatus('saving');
    try {
      await saveExamAnswers(examId, {
        ...(hasAnswers ? { answers: batch } : {}),
        ...(sendFlagged ? { flagged: flaggedRef.current } : {}),
      });
      persistDraft();
      setSyncStatus('saved');
    } catch (e) {
      pendingAnswers.current = { ...batch, ...pendingAnswers.current };
      if (sendFlagged) pendingFlagged.current = true;
      persistDraft();
      setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
      throw e;
    }
  }, [examId, persistDraft]);

  const submit = useMutation({
    mutationFn: async () => {
      await flush();
      return submitExam(examId);
    },
    onSuccess: (res) => {
      finishedRef.current = true;
      autoSubmitRetryRef.current = false;
      setAutoSubmitFailed(false);
      setConfirmOpen(false);
      clearExamDraft(examId);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
      qc.setQueryData(['portal', 'attempt', examId], res);
      void qc.invalidateQueries({ queryKey: ['portal', 'exams'] });
    },
    onError: (e) => {
      if (timeUpRef.current) {
        autoSubmitRetryRef.current = true;
        setAutoSubmitFailed(true);
      }
      toast.error(e.message || 'Gagal mengumpulkan jawaban. Periksa koneksi internet.');
    },
  });

  const submitMutateRef = useRef(submit.mutate);
  useEffect(() => {
    submitMutateRef.current = submit.mutate;
  }, [submit.mutate]);

  useEffect(() => {
    if ((Object.keys(pendingAnswers.current).length > 0 || pendingFlagged.current) && navigator.onLine) {
      flush().catch(() => undefined);
    }
    const onOffline = () => setSyncStatus('offline');
    const onOnline = () => {
      flush()
        .then(() => {
          if (autoSubmitRetryRef.current && !finishedRef.current) submitMutateRef.current();
        })
        .catch(() => undefined);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [flush]);

  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (!finishedRef.current && !timeUpRef.current && deadline - (t + offset) <= 0) {
        timeUpRef.current = true;
        toast.info('Waktu habis. Jawaban dikumpulkan otomatis.');
        submitMutateRef.current();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadline, offset]);

  useEffect(() => {
    let graceTimer: ReturnType<typeof setTimeout> | null = null;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (finishedRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    const startGrace = (detail: string) => {
      if (finishedRef.current || lockedRef.current || graceTimer) return;
      graceTimer = setTimeout(() => {
        graceTimer = null;
        if (finishedRef.current || lockedRef.current) return;
        recordExamViolation(examId, 'TAB_SWITCH', detail)
          .then((res) => {
            setLiveViolation({ count: res.violationCount, locked: res.locked });
            if (res.locked) toast.error('Ujian terkunci karena melebihi batas pelanggaran.');
            else {
              const lim = res.maxViolations > 0 ? `/${res.maxViolations}` : '';
              toast.warning(`Peringatan: Terdeteksi meninggalkan halaman ujian (${res.violationCount}${lim}).`);
            }
          })
          .catch(() => undefined);
      }, 2500);
    };
    const cancelGrace = () => {
      if (graceTimer) {
        clearTimeout(graceTimer);
        graceTimer = null;
      }
    };
    const onVisibility = () => (document.hidden ? startGrace('Berpindah tab browser') : cancelGrace());
    const onBlur = () => startGrace('Jendela ujian kehilangan fokus');

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', cancelGrace);
    return () => {
      cancelGrace();
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', cancelGrace);
    };
  }, [examId]);

  const scheduleFlush = useCallback(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('saving');
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      flush().catch(() => undefined);
    }, 800);
  }, [flush]);

  const handleAnswerChange = useCallback(
    (questionId: string, value: ExamAnswer | null) => {
      const next = { ...answersRef.current };
      if (value === null) delete next[questionId];
      else next[questionId] = value;
      answersRef.current = next;
      setAnswers(next);
      pendingAnswers.current = { ...pendingAnswers.current, [questionId]: isAnswered(value ?? undefined) ? value : null };
      persistDraft();
      scheduleFlush();
    },
    [persistDraft, scheduleFlush],
  );

  const handleToggleFlag = useCallback(
    (questionId: string) => {
      const cur = flaggedRef.current;
      const next = cur.includes(questionId) ? cur.filter((id) => id !== questionId) : [...cur, questionId];
      flaggedRef.current = next;
      setFlagged(next);
      pendingFlagged.current = true;
      persistDraft();
      scheduleFlush();
    },
    [persistDraft, scheduleFlush],
  );

  const participantLabel = attempt.student
    ? [attempt.student.name, attempt.student.nis, attempt.student.classroom].filter(Boolean).join(' · ')
    : attempt.subject;
  const counts = countAnswerStatuses(attempt.questions, answers);
  const summaryStats = [
    { label: 'Terjawab penuh', value: counts.complete, cls: 'border-emerald-200 bg-emerald-50/70 text-emerald-900' },
    { label: 'Ditandai ragu', value: flagged.length, cls: 'border-amber-200 bg-amber-50/70 text-amber-950' },
    ...(counts.partial > 0 ? [{ label: 'Terjawab sebagian', value: counts.partial, cls: 'border-sky-200 bg-sky-50/70 text-sky-950' }] : []),
    { label: 'Belum dijawab', value: counts.empty, cls: 'bg-muted/40 text-foreground' },
  ];

  return (
    <>
      <ExamRunnerShell
        mode="live"
        examId={examId}
        title={attempt.title}
        subject={attempt.subject}
        participantLabel={participantLabel}
        questions={attempt.questions}
        answers={answers}
        flagged={flagged}
        remainingMs={remaining}
        syncStatus={syncStatus}
        onRetrySync={() => void flush().catch((e: Error) => toast.error(e.message))}
        onAnswerChange={handleAnswerChange}
        onToggleFlag={handleToggleFlag}
        onSubmitClick={() => setConfirmOpen(true)}
        submitting={submit.isPending}
        violationCount={violationCount}
        maxViolations={attempt.maxViolations}
        locked={locked}
        onReloadStatus={() => {
          setLiveViolation(null);
          onReloadStatus();
        }}
        extraBanner={
          autoSubmitFailed ? (
            <div className="border-b border-rose-200 bg-rose-50 px-4 py-2.5 text-rose-900">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-2 font-medium">
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  Waktu ujian habis, namun pengiriman gagal karena koneksi. Coba lagi saat online.
                </span>
                <Button size="sm" variant="destructive" disabled={submit.isPending} onClick={() => submit.mutate()}>
                  {submit.isPending && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                  Coba Kumpulkan Lagi
                </Button>
              </div>
            </div>
          ) : undefined
        }
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Kumpulkan Ujian?</DialogTitle>
            <DialogDescription>Periksa ringkasan jawabanmu sebelum mengumpulkan. Jawaban tidak dapat diubah setelah dikumpulkan.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2.5 text-sm">
            {summaryStats.map((s) => (
              <div key={s.label} className={`rounded-xl border p-3 ${s.cls}`}>
                <div className="text-xs opacity-80">{s.label}</div>
                <div className="text-xl font-semibold tabular-nums">{s.value}</div>
              </div>
            ))}
          </div>
          {syncStatus === 'offline' && (
            <p className="rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-800">
              Kamu sedang offline. Sambungkan ke internet terlebih dahulu agar semua jawaban tersimpan sebelum dikumpulkan.
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={submit.isPending} onClick={() => setConfirmOpen(false)}>Kembali Mengerjakan</Button>
            <Button type="button" disabled={submit.isPending} onClick={() => submit.mutate()}>
              {submit.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Ya, Kumpulkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ExamTakeContent({ examId }: { examId: string }) {
  const qc = useQueryClient();
  const attemptQ = useQuery({
    queryKey: ['portal', 'attempt', examId],
    queryFn: () => getAttempt(examId),
    refetchOnWindowFocus: false,
    retry: false,
  });
  const examsQ = useQuery({
    queryKey: ['portal', 'exams'],
    queryFn: getPortalExams,
    enabled: attemptQ.isError,
    staleTime: 30_000,
  });

  if (attemptQ.isLoading) return <div className="mx-auto max-w-2xl p-6"><PortalLoading /></div>;
  if (attemptQ.data) {
    if (attemptQ.data.submittedAt) return <ResultView attempt={attemptQ.data} />;
    return (
      <LiveRunner
        key={attemptQ.data.startedAt}
        attempt={attemptQ.data}
        examId={examId}
        initialDraft={readExamDraft(examId, attemptQ.data.startedAt)}
        onReloadStatus={() => void attemptQ.refetch()}
      />
    );
  }
  if (examsQ.isLoading) return <div className="mx-auto max-w-2xl p-6"><PortalLoading /></div>;

  const summary = examsQ.data?.find((e) => e.id === examId);
  if (summary && summary.phase === 'OPEN' && summary.attempt?.status !== 'SUBMITTED') {
    return (
      <PreExamView
        exam={summary}
        onStarted={(attempt) => {
          qc.setQueryData(['portal', 'attempt', examId], attempt);
          void qc.invalidateQueries({ queryKey: ['portal', 'exams'] });
        }}
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 p-6">
      <PortalError error={attemptQ.error} fallback="Ujian tidak ditemukan atau belum dibuka." />
      <Button asChild variant="outline">
        <Link to="/portal/exams"><ArrowLeft className="size-4" aria-hidden="true" />Kembali ke Daftar Ujian</Link>
      </Button>
    </div>
  );
}

export function Component() {
  const { examId = '' } = useParams();
  const { pathname } = useLocation();
  const meQ = useQuery({ queryKey: portalKeys.me, queryFn: getPortalMe, retry: false });

  useEffect(() => {
    if (meQ.data) {
      applySchoolTheme(meQ.data.school.primaryColor, meQ.data.school.accentColor);
      setAppTimeZone(meQ.data.school.timezone);
    }
  }, [meQ.data]);

  if (meQ.isLoading) {
    return (
      <div className="flex min-h-dvh flex-col gap-4 bg-muted/30 p-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }
  if (meQ.isError || !meQ.data) return <Navigate to="/portal/login" replace state={{ from: pathname }} />;
  if (meQ.data.mustChangePassword) return <Navigate to="/portal/change-password" replace />;
  if (meQ.data.alumni) return <Navigate to="/portal/alumni" replace />;
  if (!meQ.data.modules.includes('cbt')) return <Navigate to="/portal" replace />;
  return <ExamTakeContent examId={examId} />;
}
