import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudOff,
  Flag,
  Grid2x2,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TYPE_LABELS } from '@/features/cbt/question-types';
import { cn } from 'cn';

import { answerStatus, countAnswerStatuses } from '../exam-answers';
import type { ExamAnswer, PortalExamQuestion } from '../portal-modules-api';
import { type FontScale, QuestionInput } from './exam-question-input';
import { QuestionMedia } from './exam-question-media';

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline' | 'error';

export type ExamRunnerShellProps = {
  mode: 'live' | 'preview';
  examId?: string;
  title: string;
  subject?: string;
  participantLabel: string;
  questions: PortalExamQuestion[];
  answers: Record<string, ExamAnswer>;
  flagged: string[];
  remainingMs: number | null;
  syncStatus?: SyncStatus;
  onRetrySync?: () => void;
  onAnswerChange: (questionId: string, value: ExamAnswer | null) => void;
  onToggleFlag: (questionId: string) => void;
  onSubmitClick: () => void;
  submitting?: boolean;
  submitLabel?: string;
  mediaUrlBuilder?: (mediaId: string) => string;
  onAudioConsume?: (mediaId: string) => Promise<number>;
  onAudioReset?: (mediaId: string) => void;
  onResetSimulation?: () => void;
  onClosePreview?: () => void;
  violationCount?: number;
  maxViolations?: number;
  locked?: boolean;
  onReloadStatus?: () => void;
  extraBanner?: ReactNode;
  forceMobile?: boolean;
};

const SCALES: FontScale[] = ['sm', 'md', 'lg'];
const PROMPT_FONT: Record<FontScale, string> = {
  sm: 'text-sm leading-relaxed',
  md: 'text-base leading-relaxed',
  lg: 'text-lg leading-relaxed',
};

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function SyncBadge({ status, onRetry }: { status: SyncStatus; onRetry?: () => void }) {
  if (status === 'error') {
    return (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
      >
        <AlertTriangle className="size-3.5" aria-hidden="true" />
        <span>Gagal · Coba lagi</span>
      </button>
    );
  }
  const map = {
    saving: [
      'bg-amber-50 text-amber-700',
      'Menyimpan...',
      <Loader2 key="i" className="size-3 animate-spin" aria-hidden="true" />,
    ],
    offline: [
      'bg-orange-50 text-orange-700',
      'Offline · tersimpan di perangkat',
      <CloudOff key="i" className="size-3.5" aria-hidden="true" />,
    ],
    saved: [
      'bg-emerald-50 text-emerald-700',
      'Tersimpan',
      <CheckCircle2 key="i" className="size-3.5" aria-hidden="true" />,
    ],
    idle: [
      'bg-emerald-50 text-emerald-700',
      'Tersimpan',
      <CheckCircle2 key="i" className="size-3.5" aria-hidden="true" />,
    ],
  } as const;
  const [tone, label, icon] = map[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        tone,
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </span>
  );
}

function QuestionMap({
  questions,
  answers,
  flaggedSet,
  currentIndex,
  onSelect,
  onSubmitClick,
  submitting,
  submitLabel,
}: {
  questions: PortalExamQuestion[];
  answers: Record<string, ExamAnswer>;
  flaggedSet: Set<string>;
  currentIndex: number;
  onSelect: (idx: number) => void;
  onSubmitClick: () => void;
  submitting?: boolean;
  submitLabel: string;
}) {
  const { complete, partial, empty } = countAnswerStatuses(questions, answers);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Peta Nomor Soal</h2>
        <span className="text-xs text-muted-foreground tabular-nums">
          {complete + partial}/{questions.length}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, i) => {
          const st = answerStatus(q, answers[q.id]);
          const isFlagged = flaggedSet.has(q.id);
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Soal ${q.number}${isFlagged ? ', ragu-ragu' : ''}${st === 'complete' ? ', terjawab' : st === 'partial' ? ', terjawab sebagian' : ', belum dijawab'}`}
              aria-current={i === currentIndex ? 'step' : undefined}
              className={cn(
                'relative flex h-10 items-center justify-center rounded-lg border text-sm font-medium tabular-nums transition-colors',
                isFlagged
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : st === 'complete'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : st === 'partial'
                      ? 'border-sky-300 bg-sky-50 text-sky-800'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted/50',
                i === currentIndex && 'ring-2 ring-primary ring-offset-1',
              )}
            >
              {q.number}
              {isFlagged && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 size-2.5 rounded-full bg-amber-500 ring-2 ring-background"
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-muted/40 p-3 text-xs">
        <span className="flex items-center gap-1.5">
          <i className="size-2.5 rounded-xs border border-emerald-400 bg-emerald-100" />
          Terjawab: <b className="tabular-nums">{complete}</b>
        </span>
        <span className="flex items-center gap-1.5">
          <i className="size-2.5 rounded-xs border border-amber-400 bg-amber-200" />
          Ragu: <b className="tabular-nums">{flaggedSet.size}</b>
        </span>
        {partial > 0 && (
          <span className="flex items-center gap-1.5">
            <i className="size-2.5 rounded-xs border border-sky-400 bg-sky-100" />
            Sebagian: <b className="tabular-nums">{partial}</b>
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <i className="size-2.5 rounded-xs border border-border bg-background" />
          Kosong: <b className="tabular-nums">{empty}</b>
        </span>
      </div>
      <Button className="w-full" disabled={submitting} onClick={onSubmitClick}>
        {submitting ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="size-4" aria-hidden="true" />
        )}
        {submitLabel}
      </Button>
    </div>
  );
}

export function ExamRunnerShell({
  mode,
  examId,
  title,
  subject,
  participantLabel,
  questions,
  answers,
  flagged,
  remainingMs,
  syncStatus = 'idle',
  onRetrySync,
  onAnswerChange,
  onToggleFlag,
  onSubmitClick,
  submitting,
  submitLabel,
  mediaUrlBuilder,
  onAudioConsume,
  onAudioReset,
  onResetSimulation,
  onClosePreview,
  violationCount = 0,
  maxViolations = 0,
  locked = false,
  onReloadStatus,
  extraBanner,
  forceMobile = false,
}: ExamRunnerShellProps) {
  const [index, setIndex] = useState(0);
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [mapOpen, setMapOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));

  const safeIndex = Math.min(index, Math.max(0, questions.length - 1));
  const question = questions[safeIndex];
  const flaggedSet = new Set(flagged);
  const isFlagged = question ? flaggedSet.has(question.id) : false;
  const resolvedSubmit =
    submitLabel ?? (mode === 'preview' ? 'Selesai Simulasi' : 'Kumpulkan Ujian');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [safeIndex]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    if (!question || locked || mapOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable))
        return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        onToggleFlag(question.id);
      } else if (question.type === 'SINGLE') {
        const idx = 'abcde'.indexOf(e.key.toLowerCase());
        if (idx >= 0 && idx < (question.options?.length ?? 0)) {
          e.preventDefault();
          onAnswerChange(question.id, idx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, questions.length, locked, mapOpen, onAnswerChange, onToggleFlag]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Ignore fullscreen policy restrictions
    }
  };

  const stepFont = (dir: -1 | 1) => {
    const cur = SCALES.indexOf(fontScale);
    setFontScale(SCALES[Math.min(SCALES.length - 1, Math.max(0, cur + dir))]);
  };

  const blockCopy =
    mode === 'live'
      ? {
          onCopy: (e: React.ClipboardEvent) => e.preventDefault(),
          onCut: (e: React.ClipboardEvent) => e.preventDefault(),
          onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
        }
      : {};

  const timerTone =
    remainingMs === null
      ? 'bg-primary/10 text-primary'
      : remainingMs < 5 * 60_000
        ? 'bg-rose-100 text-rose-700 animate-pulse'
        : remainingMs < 10 * 60_000
          ? 'bg-amber-100 text-amber-800'
          : 'bg-primary/10 text-primary';

  return (
    <div
      className={cn(
        'flex flex-col bg-muted/30 text-foreground',
        forceMobile ? 'min-h-full' : 'min-h-dvh',
      )}
    >
      {mode === 'preview' && (
        <div
          className={cn(
            'border-b border-amber-300 bg-amber-50 text-amber-950',
            forceMobile ? 'px-3 py-1.5' : 'px-4 py-2',
          )}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="font-medium">
              {forceMobile
                ? 'Simulasi HP · Tidak tersimpan'
                : 'Mode Simulasi / Preview — Jawaban tidak disimpan ke data siswa'}
            </span>
            <div className="flex items-center gap-1.5">
              {onResetSimulation && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className={cn(forceMobile && 'h-7 px-2 text-xs')}
                  onClick={onResetSimulation}
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  {forceMobile ? 'Reset' : 'Reset Simulasi'}
                </Button>
              )}
              {onClosePreview && !forceMobile && (
                <Button type="button" size="sm" variant="ghost" onClick={onClosePreview}>
                  <X className="size-3.5" aria-hidden="true" />
                  Tutup Preview
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div
          className={cn(
            'mx-auto flex max-w-6xl items-center justify-between gap-2',
            forceMobile ? 'px-3 py-2' : 'gap-3 px-4 py-2.5 lg:px-6',
          )}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1
                className={cn(
                  'truncate font-semibold',
                  forceMobile ? 'text-sm' : 'text-sm sm:text-base',
                )}
              >
                {title}
              </h1>
              {subject && !forceMobile && (
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  {subject}
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              <span className="truncate">{participantLabel}</span>
              {mode === 'live' && violationCount > 0 && (
                <span className="font-medium text-rose-600">
                  · Peringatan {violationCount}
                  {maxViolations > 0 ? `/${maxViolations}` : ''}
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {!forceMobile && (
              <div className="hidden items-center rounded-lg border bg-background p-0.5 sm:flex">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  disabled={fontScale === 'sm'}
                  onClick={() => stepFont(-1)}
                  aria-label="Perkecil huruf"
                >
                  A-
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  disabled={fontScale === 'lg'}
                  onClick={() => stepFont(1)}
                  aria-label="Perbesar huruf"
                >
                  A+
                </Button>
              </div>
            )}
            {mode === 'live' && <SyncBadge status={syncStatus} onRetry={onRetrySync} />}
            {remainingMs !== null && (
              <div
                className={cn(
                  'inline-flex items-center gap-1 rounded-full font-semibold tabular-nums',
                  forceMobile ? 'px-2.5 py-1 text-xs' : 'gap-1.5 px-3 py-1.5 text-sm',
                  timerTone,
                )}
                role="timer"
                aria-live="off"
              >
                <Clock className={forceMobile ? 'size-3.5' : 'size-4'} aria-hidden="true" />
                {formatRemaining(remainingMs)}
              </div>
            )}
            {!forceMobile && (
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                className="hidden sm:inline-flex"
              >
                {isFullscreen ? (
                  <Minimize2 className="size-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="size-4" aria-hidden="true" />
                )}
              </Button>
            )}
          </div>
        </div>
      </header>

      {extraBanner}

      <main
        className={cn(
          'mx-auto w-full max-w-6xl flex-1',
          forceMobile
            ? 'p-3 pb-4'
            : 'p-4 pb-24 lg:grid lg:grid-cols-[1fr_300px] lg:items-start lg:gap-6 lg:p-6',
        )}
      >
        {question ? (
          <Card
            className={cn(
              'flex flex-col rounded-2xl',
              forceMobile ? 'gap-4 p-4' : 'gap-5 p-5 sm:p-6',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">
                  Soal {question.number} dari {questions.length}
                </span>
                <Badge variant="outline">{TYPE_LABELS[question.type]}</Badge>
                {question.points !== undefined && (
                  <Badge variant="secondary">{question.points} poin</Badge>
                )}
              </div>
              {isFlagged && (
                <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-100">
                  <Flag className="mr-1 size-3" aria-hidden="true" />
                  Ragu-ragu
                </Badge>
              )}
            </div>

            <div
              {...blockCopy}
              className={cn('flex flex-col gap-4', mode === 'live' && 'select-none')}
            >
              <p className={cn('whitespace-pre-line', PROMPT_FONT[fontScale])}>{question.prompt}</p>
              <QuestionMedia
                key={`m-${question.id}`}
                examId={examId}
                media={question.media}
                mediaUrlBuilder={mediaUrlBuilder}
                onPlayConsume={onAudioConsume}
                onPlayReset={onAudioReset}
                previewMode={mode === 'preview'}
              />
            </div>

            <div
              onContextMenu={
                mode === 'live' && question.type !== 'SHORT' && question.type !== 'ESSAY'
                  ? (e) => e.preventDefault()
                  : undefined
              }
            >
              <QuestionInput
                key={question.id}
                question={question}
                value={answers[question.id]}
                onChange={(v) => onAnswerChange(question.id, v)}
                fontScale={fontScale}
                examId={examId}
                mediaUrlBuilder={mediaUrlBuilder}
                disabled={locked}
              />
            </div>

            <div
              className={cn(
                'hidden items-center justify-between gap-3 border-t pt-4',
                !forceMobile && 'lg:flex',
              )}
            >
              <Button
                type="button"
                variant="outline"
                disabled={safeIndex === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Sebelumnya
              </Button>
              <Button
                type="button"
                variant={isFlagged ? 'default' : 'outline'}
                onClick={() => onToggleFlag(question.id)}
                className={cn(isFlagged && 'bg-amber-500 text-white hover:bg-amber-600')}
              >
                <Flag className="size-4" aria-hidden="true" />
                {isFlagged ? 'Ditandai Ragu-ragu' : 'Ragu-ragu'}
              </Button>
              {safeIndex < questions.length - 1 ? (
                <Button
                  type="button"
                  onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Selanjutnya
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button type="button" disabled={submitting} onClick={onSubmitClick}>
                  {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                  {resolvedSubmit}
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Belum ada soal pada ujian ini.
          </Card>
        )}

        <aside className={cn('hidden', !forceMobile && 'lg:sticky lg:top-20 lg:block')}>
          <Card className="rounded-2xl p-5">
            <QuestionMap
              questions={questions}
              answers={answers}
              flaggedSet={flaggedSet}
              currentIndex={safeIndex}
              onSelect={setIndex}
              onSubmitClick={onSubmitClick}
              submitting={submitting}
              submitLabel={resolvedSubmit}
            />
          </Card>
        </aside>
      </main>

      {question && (
        <nav
          aria-label="Navigasi soal mobile"
          className={cn(
            'z-30 border-t bg-background/95 px-2.5 py-2 backdrop-blur',
            forceMobile
              ? 'sticky bottom-0'
              : 'fixed inset-x-0 bottom-0 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden',
          )}
        >
          <div className="mx-auto grid max-w-xl grid-cols-4 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeIndex === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Prev
            </Button>
            <Button
              type="button"
              size="sm"
              variant={isFlagged ? 'default' : 'outline'}
              onClick={() => onToggleFlag(question.id)}
              className={cn(isFlagged && 'bg-amber-500 text-white hover:bg-amber-600')}
            >
              <Flag className="size-3.5" aria-hidden="true" />
              Ragu
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setMapOpen(true)}
              className="tabular-nums"
            >
              <Grid2x2 className="size-3.5" aria-hidden="true" />
              {question.number}/{questions.length}
            </Button>
            {safeIndex < questions.length - 1 ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              >
                Next
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button type="button" size="sm" disabled={submitting} onClick={onSubmitClick}>
                Selesai
              </Button>
            )}
          </div>
        </nav>
      )}

      <Dialog open={mapOpen} onOpenChange={setMapOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Navigasi Soal</DialogTitle>
          </DialogHeader>
          <QuestionMap
            questions={questions}
            answers={answers}
            flaggedSet={flaggedSet}
            currentIndex={safeIndex}
            onSelect={(idx) => {
              setIndex(idx);
              setMapOpen(false);
            }}
            onSubmitClick={() => {
              setMapOpen(false);
              onSubmitClick();
            }}
            submitting={submitting}
            submitLabel={resolvedSubmit}
          />
        </DialogContent>
      </Dialog>

      {locked && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4 backdrop-blur-sm"
        >
          <Card className="flex max-w-md flex-col items-center gap-4 rounded-2xl p-6 text-center shadow-lg">
            <div className="flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <Lock className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold">Ujian Terkunci</h2>
              <p className="text-sm text-muted-foreground">
                Ujian terkunci. Hubungi pengawas untuk membuka kunci.
              </p>
            </div>
            {onReloadStatus && (
              <Button type="button" onClick={onReloadStatus}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Muat Ulang Status
              </Button>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
