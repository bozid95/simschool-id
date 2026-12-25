import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDateTime } from '@/lib/format';
import { DEMO_MODE } from '@/lib/site-host';

import { type PortalAttempt, type PortalExam, startExam } from '../portal-modules-api';

export function PreExamView({
  exam,
  listPath,
  onStarted,
}: {
  exam: PortalExam;
  listPath: string;
  onStarted: (a: PortalAttempt) => void;
}) {
  const [token, setToken] = useState('');
  const isResume = exam.attempt?.status === 'IN_PROGRESS';
  const needsToken = Boolean(exam.requireToken) && !isResume;
  const start = useMutation({
    mutationFn: () => startExam(exam.id, needsToken ? token.trim() : undefined),
    onSuccess: (attempt) => {
      onStarted(attempt);
    },
    onError: (e) => toast.error(e.message),
  });

  const handleStart = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    }
    start.mutate();
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-primary/[0.05] via-background to-muted/40 p-4">
      <div className="flex w-full max-w-md flex-col gap-4">
        <Link
          to={listPath}
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Daftar ujian
        </Link>
        <Card className="overflow-hidden rounded-2xl border-border/60 shadow-xl shadow-slate-950/5">
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500" />
          <CardHeader>
            <Badge variant="secondary" className="w-fit">
              {exam.subject}
            </Badge>
            <CardTitle className="mt-1 text-xl">{exam.title}</CardTitle>
            <CardDescription className="grid grid-cols-2 gap-2 pt-2">
              <span className="rounded-lg bg-muted/60 px-3 py-2">
                <span className="block text-[11px]">Jumlah Soal</span>
                <b className="text-sm font-semibold text-foreground tabular-nums">
                  {exam.questionCount} soal
                </b>
              </span>
              <span className="rounded-lg bg-muted/60 px-3 py-2">
                <span className="block text-[11px]">Durasi</span>
                <b className="text-sm font-semibold text-foreground tabular-nums">
                  {exam.durationMinutes} menit
                </b>
              </span>
              <span className="col-span-2 grid gap-1 rounded-lg bg-muted/40 px-3 py-2 text-xs">
                <span className="flex items-center justify-between gap-2">
                  <span>Waktu Mulai</span>
                  <b className="font-medium text-foreground tabular-nums">
                    {formatDateTime(exam.startsAt)}
                  </b>
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span>Waktu Selesai</span>
                  <b className="font-medium text-foreground tabular-nums">
                    {formatDateTime(exam.endsAt)}
                  </b>
                </span>
              </span>
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <ul className="list-disc space-y-1 rounded-xl border bg-muted/30 py-3 pr-3 pl-7 text-xs text-muted-foreground">
              <li>Waktu berjalan sejak tombol mulai ditekan.</li>
              <li>Jangan pindah tab atau menutup halaman ujian.</li>
              <li>Jawaban tersimpan otomatis.</li>
            </ul>

            {needsToken && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="exam-token" className="inline-flex items-center gap-1.5">
                  <KeyRound className="size-3.5 text-primary" aria-hidden="true" />
                  Token Ujian
                </Label>
                <Input
                  id="exam-token"
                  value={token}
                  onChange={(e) => setToken(e.target.value.toUpperCase())}
                  placeholder="••••••"
                  autoComplete="off"
                  className="h-12 text-center font-mono text-lg font-bold tracking-[0.3em] uppercase"
                />
                {DEMO_MODE && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setToken('ENG26K')}
                    className="h-8 w-full border-amber-400/80 bg-amber-50 text-xs text-amber-950 hover:bg-amber-100"
                  >
                    Isi Otomatis Token Demo (ENG26K)
                  </Button>
                )}
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-2">
            <Button
              size="lg"
              disabled={(needsToken && !token.trim()) || start.isPending}
              onClick={handleStart}
              className="w-full"
            >
              {start.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {isResume ? 'Lanjutkan Ujian' : 'Mulai Ujian'}
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link to={listPath}>Kembali</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export function ResultView({ attempt, listPath }: { attempt: PortalAttempt; listPath: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-emerald-500/[0.05] via-background to-muted/40 p-4">
      <Card className="w-full max-w-md overflow-hidden rounded-2xl border-border/60 text-center shadow-xl shadow-slate-950/5">
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
        <CardHeader className="items-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </div>
          <CardTitle className="mt-2 text-xl">{attempt.title}</CardTitle>
          <CardDescription>Jawaban sudah dikumpulkan.</CardDescription>
        </CardHeader>
        <CardContent>
          {attempt.gradingPending && (
            <p className="text-sm text-muted-foreground">Menunggu koreksi soal uraian.</p>
          )}
          {attempt.score === null && !attempt.gradingPending && (
            <p className="text-sm text-muted-foreground">Nilai akan diumumkan oleh guru.</p>
          )}
          {attempt.score !== null && (
            <div className="rounded-2xl border bg-muted/40 px-6 py-5">
              <div className="text-4xl font-bold tracking-tight tabular-nums">{attempt.score}</div>
              <div className="mt-1 text-sm text-muted-foreground">
                {attempt.correctCount} dari {attempt.questionCount} benar
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link to={listPath}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Daftar Ujian
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
