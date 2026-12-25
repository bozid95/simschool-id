import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { QuestionInput } from '@/features/portal/components/exam-question-input';
import { QuestionMedia } from '@/features/portal/components/exam-question-media';
import type { ExamAnswer, PortalExamQuestion } from '@/features/portal/portal-modules-api';

import { mediaUrl } from '../api';
import { TYPE_LABELS } from '../question-types';
import type { Question } from '../types';
import { QuestionKeyView } from './question-key-view';

function normalizeShort(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

function checkSingleQuestion(
  q: Question,
  answer: ExamAnswer | undefined,
): 'correct' | 'wrong' | 'essay' {
  if (q.type === 'ESSAY') return 'essay';
  if (answer === undefined || answer === null) return 'wrong';
  const k = q.answerKey;
  switch (q.type) {
    case 'SINGLE':
      return typeof answer === 'number' && answer === k.correct[0] ? 'correct' : 'wrong';
    case 'MULTIPLE': {
      if (!Array.isArray(answer)) return 'wrong';
      const picked = (answer as number[]).slice().sort((a, b) => a - b);
      const expected = k.correct.slice().sort((a, b) => a - b);
      return picked.length === expected.length && picked.every((v, i) => v === expected[i])
        ? 'correct'
        : 'wrong';
    }
    case 'TRUE_FALSE':
      return Array.isArray(answer) &&
        k.truth.length === answer.length &&
        k.truth.every((v, i) => answer[i] === v)
        ? 'correct'
        : 'wrong';
    case 'MATCHING':
      return Array.isArray(answer) &&
        k.pairs.length === answer.length &&
        k.pairs.every((v, i) => typeof answer[i] === 'number' && answer[i] === v)
        ? 'correct'
        : 'wrong';
    case 'SHORT':
      return typeof answer === 'string' &&
        k.accepted.some((a) => normalizeShort(a) === normalizeShort(answer))
        ? 'correct'
        : 'wrong';
  }
}

function QuestionPreviewBody({ question }: { question: Question }) {
  const [answer, setAnswer] = useState<ExamAnswer | undefined>(undefined);
  const [checked, setChecked] = useState(false);
  const [audioPlayed, setAudioPlayed] = useState(0);

  const portalQuestion = useMemo<PortalExamQuestion>(() => {
    const m = question.content.media;
    const hasMedia = m.images.length > 0 || Boolean(m.audio) || m.optionImages.some(Boolean);
    return {
      id: question.id,
      number: 1,
      prompt: question.prompt,
      type: question.type,
      points: question.points,
      options: question.content.options,
      statements: question.content.statements,
      premises: question.content.premises,
      responses: question.content.responses,
      media: hasMedia
        ? {
            images: m.images.map((id) => mediaUrl(id)),
            audio: m.audio
              ? {
                  id: m.audio,
                  url: mediaUrl(m.audio),
                  maxPlays: m.audioMaxPlays,
                  played: audioPlayed,
                }
              : null,
            optionImages: m.optionImages.map((id) => (id ? mediaUrl(id) : null)),
          }
        : undefined,
    };
  }, [question, audioPlayed]);

  const outcome = checked ? checkSingleQuestion(question, answer) : null;

  const reset = () => {
    setAnswer(undefined);
    setChecked(false);
    setAudioPlayed(0);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Pratinjau Soal</DialogTitle>
        <DialogDescription asChild>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <Badge variant="outline">{TYPE_LABELS[question.type]}</Badge>
            <Badge variant="secondary">{question.subject}</Badge>
            <Badge variant="secondary">{question.points} poin</Badge>
          </div>
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <p className="text-sm leading-relaxed whitespace-pre-line">{question.prompt}</p>
        <QuestionMedia
          key={`pm-${question.id}`}
          media={portalQuestion.media}
          mediaUrlBuilder={mediaUrl}
          previewMode
          onPlayConsume={async () => {
            const next = audioPlayed + 1;
            setAudioPlayed(next);
            return next;
          }}
          onPlayReset={() => setAudioPlayed(0)}
        />
        <QuestionInput
          key={`pi-${question.id}`}
          question={portalQuestion}
          value={answer}
          onChange={(v) => {
            setAnswer(v ?? undefined);
            setChecked(false);
          }}
          mediaUrlBuilder={mediaUrl}
        />

        {outcome && (
          <div className="flex flex-col gap-2 rounded-xl border p-3.5">
            {outcome === 'correct' ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Jawaban benar!
              </div>
            ) : outcome === 'essay' ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                <HelpCircle className="size-4" aria-hidden="true" />
                Soal uraian — dikoreksi manual oleh guru.
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-700">
                <XCircle className="size-4" aria-hidden="true" />
                Jawaban belum tepat.
              </div>
            )}
            <div className="border-t pt-2">
              <div className="text-xs font-medium text-muted-foreground">Kunci Jawaban:</div>
              <QuestionKeyView q={question} />
            </div>
          </div>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={reset}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset
        </Button>
        <Button type="button" onClick={() => setChecked(true)}>
          Cek Jawaban
        </Button>
      </DialogFooter>
    </>
  );
}

export function QuestionPreviewDialog({
  question,
  onClose,
}: {
  question: Question | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={Boolean(question)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        {question && <QuestionPreviewBody key={question.id} question={question} />}
      </DialogContent>
    </Dialog>
  );
}
