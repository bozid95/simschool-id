import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  Lock,
  MinusCircle,
  Monitor,
  RotateCcw,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ExamRunnerShell } from '@/features/portal/components/exam-runner-shell';
import type { ExamAnswer, PortalExamQuestion } from '@/features/portal/portal-modules-api';

import { mediaUrl } from '../api';
import { QuestionKeyView } from '../components/question-key-view';
import { useExam } from '../hooks';
import { LETTERS, TYPE_LABELS } from '../question-types';
import type { QuestionBody } from '../types';

type GradeOutcome = {
  status: 'correct' | 'partial' | 'wrong' | 'essay';
  earned: number;
  max: number;
};

function normalizeShort(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

function gradeQuestion(
  q: QuestionBody,
  answer: ExamAnswer | undefined,
  partialCredit: boolean,
): GradeOutcome {
  const max = q.points || 1;
  if (q.type === 'ESSAY') {
    return { status: 'essay', earned: 0, max };
  }
  if (answer === undefined || answer === null) {
    return { status: 'wrong', earned: 0, max };
  }
  const k = q.answerKey;
  if (q.type === 'SINGLE') {
    const ok = typeof answer === 'number' && answer === k.correct[0];
    return { status: ok ? 'correct' : 'wrong', earned: ok ? max : 0, max };
  }
  if (q.type === 'MULTIPLE') {
    const picked = Array.isArray(answer) ? (answer as number[]).slice().sort((a, b) => a - b) : [];
    const expected = k.correct.slice().sort((a, b) => a - b);
    const exact = picked.length === expected.length && picked.every((v, i) => v === expected[i]);
    if (exact) return { status: 'correct', earned: max, max };
    if (partialCredit && expected.length > 0) {
      const right = picked.filter((p) => expected.includes(p)).length;
      const frac = Math.max(0, (right - (picked.length - right)) / expected.length);
      if (frac > 0) return { status: 'partial', earned: Math.round(max * frac * 100) / 100, max };
    }
    return { status: 'wrong', earned: 0, max };
  }
  if (q.type === 'TRUE_FALSE') {
    const arr = Array.isArray(answer) ? (answer as (boolean | null)[]) : [];
    const right = k.truth.filter((v, i) => arr[i] === v).length;
    if (k.truth.length > 0 && right === k.truth.length) {
      return { status: 'correct', earned: max, max };
    }
    if (partialCredit && k.truth.length > 0 && right > 0) {
      return {
        status: 'partial',
        earned: Math.round(max * (right / k.truth.length) * 100) / 100,
        max,
      };
    }
    return { status: 'wrong', earned: 0, max };
  }
  if (q.type === 'MATCHING') {
    const arr = Array.isArray(answer) ? (answer as (number | null)[]) : [];
    const right = k.pairs.filter((v, i) => typeof arr[i] === 'number' && arr[i] === v).length;
    if (k.pairs.length > 0 && right === k.pairs.length) {
      return { status: 'correct', earned: max, max };
    }
    if (partialCredit && k.pairs.length > 0 && right > 0) {
      return {
        status: 'partial',
        earned: Math.round(max * (right / k.pairs.length) * 100) / 100,
        max,
      };
    }
    return { status: 'wrong', earned: 0, max };
  }
  if (q.type === 'SHORT') {
    const ok =
      typeof answer === 'string' &&
      k.accepted.some((a) => normalizeShort(a) === normalizeShort(answer));
    return { status: ok ? 'correct' : 'wrong', earned: ok ? max : 0, max };
  }
  return { status: 'wrong', earned: 0, max };
}

function formatChosenAnswer(q: QuestionBody, answer: ExamAnswer | undefined): string {
  if (answer === undefined || answer === null) return 'Tidak dijawab';
  const c = q.content;
  if (q.type === 'SINGLE' && typeof answer === 'number') {
    return `${LETTERS[answer] ?? '?'}. ${c.options[answer] ?? ''}`;
  }
  if (q.type === 'MULTIPLE' && Array.isArray(answer)) {
    const list = answer as number[];
    return list.length
      ? list.map((i) => `${LETTERS[i] ?? '?'}. ${c.options[i] ?? ''}`).join(' | ')
      : 'Tidak dijawab';
  }
  if (q.type === 'TRUE_FALSE' && Array.isArray(answer)) {
    return c.statements
      .map((s, i) => {
        const v = (answer as (boolean | null)[])[i];
        return `${s}: ${v === true ? 'Benar' : v === false ? 'Salah' : '-'}`;
      })
      .join(' | ');
  }
  if (q.type === 'MATCHING' && Array.isArray(answer)) {
    return c.premises
      .map((p, i) => {
        const idx = (answer as (number | null)[])[i];
        return `${p} → ${typeof idx === 'number' ? (c.responses[idx] ?? '-') : '-'}`;
      })
      .join(' | ');
  }
  if (typeof answer === 'string') return answer.trim() || 'Tidak dijawab';
  return 'Tidak dijawab';
}

function toPortalQuestion(
  q: QuestionBody,
  index: number,
  audioPlays: Record<string, number>,
): PortalExamQuestion {
  const m = q.content.media;
  const hasMedia = m.images.length > 0 || Boolean(m.audio) || m.optionImages.some(Boolean);
  return {
    id: q.id,
    number: index + 1,
    prompt: q.prompt,
    type: q.type,
    points: q.points,
    options: q.content.options,
    statements: q.content.statements,
    premises: q.content.premises,
    responses: q.content.responses,
    media: hasMedia
      ? {
          images: m.images.map((id) => mediaUrl(id)),
          audio: m.audio
            ? {
                id: m.audio,
                url: mediaUrl(m.audio),
                maxPlays: m.audioMaxPlays,
                played: audioPlays[m.audio] ?? 0,
              }
            : null,
          optionImages: m.optionImages.map((id) => (id ? mediaUrl(id) : null)),
        }
      : undefined,
  };
}

export function Component() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const examQ = useExam(examId);

  const [answers, setAnswers] = useState<Record<string, ExamAnswer>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [audioPlays, setAudioPlays] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [elapsedSec, setElapsedSec] = useState(0);

  const durationMs = (examQ.data?.durationMinutes ?? 60) * 60_000;
  const remainingMs = Math.max(0, durationMs - elapsedSec * 1000);

  useEffect(() => {
    if (!examQ.data || finished) return;
    const id = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [examQ.data, finished]);

  const handleReset = useCallback(() => {
    setAnswers({});
    setFlagged([]);
    setAudioPlays({});
    setElapsedSec(0);
    setFinished(false);
  }, []);

  const handleClose = useCallback(() => {
    void navigate(examId ? `/cbt/exams/${examId}` : '/cbt/exams');
  }, [navigate, examId]);

  const handleAnswerChange = useCallback((questionId: string, value: ExamAnswer | null) => {
    setAnswers((prev) => {
      const next = { ...prev };
      if (value === null) delete next[questionId];
      else next[questionId] = value;
      return next;
    });
  }, []);

  const handleToggleFlag = useCallback((questionId: string) => {
    setFlagged((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId],
    );
  }, []);

  const handleAudioConsume = useCallback(async (mediaId: string) => {
    let nextVal = 1;
    setAudioPlays((prev) => {
      nextVal = (prev[mediaId] ?? 0) + 1;
      return { ...prev, [mediaId]: nextVal };
    });
    return nextVal;
  }, []);

  const handleAudioReset = useCallback((mediaId: string) => {
    setAudioPlays((prev) => ({ ...prev, [mediaId]: 0 }));
  }, []);

  const portalQuestions = useMemo(() => {
    if (!examQ.data) return [];
    return examQ.data.questions.map((q, i) => toPortalQuestion(q, i, audioPlays));
  }, [examQ.data, audioPlays]);

  if (examQ.isLoading) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-4 p-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (examQ.isError || !examQ.data) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-sm text-destructive">
          {examQ.error instanceof Error ? examQ.error.message : 'Gagal memuat data ujian.'}
        </p>
        <Button variant="outline" onClick={handleClose}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali
        </Button>
      </div>
    );
  }

  const exam = examQ.data;

  if (finished) {
    const outcomes = exam.questions.map((q) => ({
      question: q,
      answer: answers[q.id],
      outcome: gradeQuestion(q, answers[q.id], exam.partialCredit),
    }));
    const objectiveItems = outcomes.filter((o) => o.outcome.status !== 'essay');
    const essayCount = outcomes.length - objectiveItems.length;
    const totalMax = objectiveItems.reduce((acc, o) => acc + o.outcome.max, 0);
    const totalEarned = objectiveItems.reduce((acc, o) => acc + o.outcome.earned, 0);
    const score = totalMax > 0 ? Math.round((totalEarned / totalMax) * 10000) / 100 : 0;
    const correctCount = outcomes.filter((o) => o.outcome.status === 'correct').length;

    return (
      <div className="min-h-dvh bg-muted/30">
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-amber-950">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-medium">
              Hasil Simulasi / Preview — Data ini tidak disimpan ke nilai siswa
            </span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={handleReset}>
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Ulangi Simulasi
              </Button>
              <Button size="sm" variant="ghost" onClick={handleClose}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Kembali ke Ujian
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-6">
          <Card className="flex flex-col items-center gap-3 rounded-2xl p-6 text-center">
            <Badge variant="secondary">{exam.subject}</Badge>
            <h1 className="text-xl font-semibold">{exam.title}</h1>
            <div className="my-1 rounded-2xl bg-muted/50 px-8 py-4">
              <div className="text-4xl font-bold tabular-nums">{score}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                Skor soal objektif ({correctCount} benar penuh dari {objectiveItems.length} soal
                objektif)
              </div>
              {essayCount > 0 && (
                <div className="mt-1 text-xs text-amber-700">
                  + {essayCount} soal uraian (dikoreksi manual oleh guru)
                </div>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Button onClick={handleReset}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Ulangi Simulasi
              </Button>
              <Button variant="outline" onClick={handleClose}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Kembali ke Detail Ujian
              </Button>
            </div>
          </Card>

          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-muted-foreground">
              Pembahasan & Perbandingan Kunci ({outcomes.length} Soal)
            </h2>
            {outcomes.map(({ question: q, answer, outcome }, idx) => (
              <Card key={q.id} className="flex flex-col gap-3 rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">Soal {idx + 1}</span>
                    <Badge variant="outline">{TYPE_LABELS[q.type]}</Badge>
                    <Badge variant="secondary">
                      {outcome.status === 'essay'
                        ? `Maks. ${outcome.max} poin`
                        : `${outcome.earned} / ${outcome.max} poin`}
                    </Badge>
                  </div>
                  {outcome.status === 'correct' ? (
                    <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                      <CheckCircle2 className="mr-1 size-3.5" aria-hidden="true" />
                      Benar
                    </Badge>
                  ) : outcome.status === 'partial' ? (
                    <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100">
                      <MinusCircle className="mr-1 size-3.5" aria-hidden="true" />
                      Sebagian Benar
                    </Badge>
                  ) : outcome.status === 'essay' ? (
                    <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-100">
                      <HelpCircle className="mr-1 size-3.5" aria-hidden="true" />
                      Dikoreksi Guru
                    </Badge>
                  ) : (
                    <Badge className="bg-rose-100 text-rose-800 hover:bg-rose-100">
                      <XCircle className="mr-1 size-3.5" aria-hidden="true" />
                      Salah
                    </Badge>
                  )}
                </div>

                <p className="text-sm whitespace-pre-line">{q.prompt}</p>

                <div className="rounded-xl bg-muted/40 p-3 text-sm">
                  <div className="text-xs font-medium text-muted-foreground">Jawaban Simulasi:</div>
                  <div className="mt-0.5 whitespace-pre-line">{formatChosenAnswer(q, answer)}</div>
                </div>

                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3">
                  <div className="text-xs font-medium text-emerald-800">Kunci Jawaban:</div>
                  <QuestionKeyView q={q} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button size="sm" variant="outline" onClick={handleClose}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke Detail Ujian
          </Button>
          <div>
            <h1 className="text-base font-semibold leading-tight">Simulasi Layar Ujian Siswa</h1>
            <p className="text-xs text-muted-foreground">
              {exam.title} · {exam.subject}
            </p>
          </div>
        </div>
        <div className="inline-flex items-center rounded-lg border bg-muted/40 p-1">
          <Button
            type="button"
            size="sm"
            variant={device === 'desktop' ? 'default' : 'ghost'}
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => setDevice('desktop')}
          >
            <Monitor className="size-3.5" aria-hidden="true" />
            Monitor Komputer
          </Button>
          <Button
            type="button"
            size="sm"
            variant={device === 'mobile' ? 'default' : 'ghost'}
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => setDevice('mobile')}
          >
            <Smartphone className="size-3.5" aria-hidden="true" />
            Layar HP
          </Button>
        </div>
      </div>

      {device === 'desktop' ? (
        <div className="flex flex-col items-center">
          <div className="w-full overflow-hidden rounded-2xl border-[10px] border-zinc-800 bg-zinc-900 shadow-2xl ring-1 ring-zinc-700/60">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-700/80 bg-zinc-800 px-3.5 py-2 text-xs text-zinc-300">
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-rose-500/80" />
                <span className="size-2.5 rounded-full bg-amber-400/80" />
                <span className="size-2.5 rounded-full bg-emerald-500/80" />
              </div>
              <div className="flex max-w-md flex-1 items-center justify-center gap-1.5 rounded-md bg-zinc-900/90 px-3 py-1 text-[11px] text-zinc-400">
                <Lock className="size-3 shrink-0 text-emerald-400" aria-hidden="true" />
                <span className="truncate">
                  portal/exams/{exam.id.slice(0, 8)} — Exam Browser Lab Sekolah
                </span>
              </div>
              <div className="hidden items-center gap-1.5 text-[11px] text-emerald-400 sm:flex">
                <span className="size-2 rounded-full bg-emerald-400" />
                PC Lab
              </div>
            </div>
            <div className="h-[72vh] min-h-[540px] overflow-y-auto bg-background">
              <ExamRunnerShell
                mode="preview"
                title={exam.title}
                subject={exam.subject}
                participantLabel="Mode Simulasi Guru"
                questions={portalQuestions}
                answers={answers}
                flagged={flagged}
                remainingMs={remainingMs}
                onAnswerChange={handleAnswerChange}
                onToggleFlag={handleToggleFlag}
                onSubmitClick={() => setFinished(true)}
                submitLabel="Selesai Simulasi"
                mediaUrlBuilder={mediaUrl}
                onAudioConsume={handleAudioConsume}
                onAudioReset={handleAudioReset}
                onResetSimulation={handleReset}
                onClosePreview={handleClose}
              />
            </div>
          </div>
          <div className="h-6 w-20 bg-gradient-to-b from-zinc-700 to-zinc-800" aria-hidden="true" />
          <div className="h-2.5 w-44 rounded-full bg-zinc-800 shadow-md" aria-hidden="true" />
        </div>
      ) : (
        <div className="flex justify-center py-2">
          <div className="w-[390px] max-w-full overflow-hidden rounded-[2.25rem] border-[10px] border-zinc-800 bg-zinc-900 shadow-2xl ring-1 ring-zinc-700/60">
            <div className="flex justify-center bg-zinc-800 py-2">
              <div className="h-1.5 w-16 rounded-full bg-zinc-600" />
            </div>
            <div className="h-[72vh] min-h-[540px] overflow-y-auto bg-background">
              <ExamRunnerShell
                mode="preview"
                forceMobile
                title={exam.title}
                subject={exam.subject}
                participantLabel="Mode Simulasi Guru"
                questions={portalQuestions}
                answers={answers}
                flagged={flagged}
                remainingMs={remainingMs}
                onAnswerChange={handleAnswerChange}
                onToggleFlag={handleToggleFlag}
                onSubmitClick={() => setFinished(true)}
                submitLabel="Selesai Simulasi"
                mediaUrlBuilder={mediaUrl}
                onAudioConsume={handleAudioConsume}
                onAudioReset={handleAudioReset}
                onResetSimulation={handleReset}
                onClosePreview={handleClose}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
