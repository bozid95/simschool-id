import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudOff,
  Flag,
  Grid2x2,
  Loader2,
  Lock,
  RefreshCw,
  Send,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from 'cn';

import { answerStatus, countAnswerStatuses } from '../exam-answers';
import type { ExamAnswer, PortalExamQuestion } from '../portal-modules-api';

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline' | 'error';

export function SyncBadge({ status, onRetry }: { status: SyncStatus; onRetry?: () => void }) {
  if (status === 'error') {
    return (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
      >
        <AlertTriangle className="size-3.5" aria-hidden="true" />
        <span>Gagal · Coba lagi</span>
      </button>
    );
  }
  const map = {
    saving: [
      'border-amber-200 bg-amber-50 text-amber-700',
      'Menyimpan...',
      <Loader2 key="i" className="size-3 animate-spin" aria-hidden="true" />,
    ],
    offline: [
      'border-orange-200 bg-orange-50 text-orange-700',
      'Offline · tersimpan lokal',
      <CloudOff key="i" className="size-3.5" aria-hidden="true" />,
    ],
    saved: [
      'border-emerald-200 bg-emerald-50 text-emerald-700',
      'Tersimpan',
      <CheckCircle2 key="i" className="size-3.5" aria-hidden="true" />,
    ],
    idle: [
      'border-emerald-200 bg-emerald-50 text-emerald-700',
      'Tersimpan',
      <CheckCircle2 key="i" className="size-3.5" aria-hidden="true" />,
    ],
  } as const;
  const [tone, label, icon] = map[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        tone,
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </span>
  );
}

export function QuestionMap({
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
  const doneCount = complete + partial;
  const pct = questions.length > 0 ? Math.round((doneCount / questions.length) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Navigasi Soal</h2>
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {doneCount}/{questions.length} ({pct}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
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
              aria-label={`Soal ${q.number}${isFlagged ? ', ragu-ragu' : ''}${st === 'complete' ? ', terjawab' : st === 'partial' ? ', sebagian' : ', kosong'}`}
              aria-current={i === currentIndex ? 'step' : undefined}
              className={cn(
                'relative flex h-10 cursor-pointer items-center justify-center rounded-xl border text-sm font-semibold tabular-nums transition-all',
                isFlagged
                  ? 'border-amber-400 bg-amber-100 text-amber-900 shadow-2xs'
                  : st === 'complete'
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    : st === 'partial'
                      ? 'border-sky-400/70 bg-sky-500/15 text-sky-800 dark:text-sky-300'
                      : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:bg-muted/60',
                i === currentIndex && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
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
          <i className="size-2.5 rounded-full bg-emerald-500" />
          Terjawab <b className="ml-auto tabular-nums">{complete}</b>
        </span>
        <span className="flex items-center gap-1.5">
          <i className="size-2.5 rounded-full bg-amber-500" />
          Ragu <b className="ml-auto tabular-nums">{flaggedSet.size}</b>
        </span>
        {partial > 0 && (
          <span className="flex items-center gap-1.5">
            <i className="size-2.5 rounded-full bg-sky-500" />
            Sebagian <b className="ml-auto tabular-nums">{partial}</b>
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <i className="size-2.5 rounded-full border border-muted-foreground/40 bg-background" />
          Kosong <b className="ml-auto tabular-nums">{empty}</b>
        </span>
      </div>

      <Button className="w-full shadow-xs" size="lg" disabled={submitting} onClick={onSubmitClick}>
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

export function ExamLockedOverlay({ onReloadStatus }: { onReloadStatus?: () => void }) {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-4 backdrop-blur-sm"
    >
      <Card className="flex max-w-sm flex-col items-center gap-4 rounded-2xl p-6 text-center shadow-xl">
        <div className="flex size-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <Lock className="size-6" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-semibold">Ujian Terkunci</h2>
          <p className="text-sm text-muted-foreground">
            Hubungi pengawas untuk membuka kunci ujian.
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
  );
}

export function ExamMobileBar({
  forceMobile,
  safeIndex,
  total,
  questionNumber,
  isFlagged,
  submitting,
  onPrev,
  onNext,
  onToggleFlag,
  onOpenMap,
  onSubmit,
}: {
  forceMobile: boolean;
  safeIndex: number;
  total: number;
  questionNumber: number;
  isFlagged: boolean;
  submitting?: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleFlag: () => void;
  onOpenMap: () => void;
  onSubmit: () => void;
}) {
  return (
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
          onClick={onPrev}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Prev
        </Button>
        <Button
          type="button"
          size="sm"
          variant={isFlagged ? 'default' : 'outline'}
          onClick={onToggleFlag}
          className={cn(isFlagged && 'bg-amber-500 text-white hover:bg-amber-600')}
        >
          <Flag className="size-3.5" aria-hidden="true" />
          Ragu
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onOpenMap}
          className="tabular-nums"
        >
          <Grid2x2 className="size-3.5" aria-hidden="true" />
          {questionNumber}/{total}
        </Button>
        {safeIndex < total - 1 ? (
          <Button type="button" size="sm" onClick={onNext}>
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="button" size="sm" disabled={submitting} onClick={onSubmit}>
            Selesai
          </Button>
        )}
      </div>
    </nav>
  );
}
