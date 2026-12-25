import { ZoomIn } from 'lucide-react';
import { useState } from 'react';

import { Textarea } from '@/components/ui/textarea';
import { cn } from 'cn';

import { resolveMediaUrl } from '../exam-answers';
import type { ExamAnswer, PortalExamQuestion } from '../portal-modules-api';
import { ImageLightbox } from './exam-question-media';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export type FontScale = 'sm' | 'md' | 'lg';

const FONT_CLASS: Record<FontScale, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

type Props = {
  question: PortalExamQuestion;
  value: ExamAnswer | undefined;
  onChange: (value: ExamAnswer | null) => void;
  fontScale?: FontScale;
  examId?: string;
  mediaUrlBuilder?: (mediaId: string) => string;
  disabled?: boolean;
};

const choice = (active: boolean, fontClass: string) =>
  cn(
    'flex min-h-12 w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors hover:bg-muted/50 disabled:pointer-events-none disabled:opacity-60',
    fontClass,
    active && 'border-primary bg-primary/5 ring-1 ring-primary',
  );

const bullet = (active: boolean, square = false) =>
  cn(
    'flex size-7 shrink-0 items-center justify-center text-xs font-semibold',
    square ? 'rounded-md' : 'rounded-full',
    active ? 'bg-primary text-primary-foreground' : 'bg-muted',
  );

function Choices({
  question: q,
  value,
  onChange,
  fontScale = 'sm',
  examId,
  mediaUrlBuilder,
  disabled,
}: Props) {
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  const multi = q.type === 'MULTIPLE';
  const picked = multi ? ((value as number[] | undefined) ?? []) : [value as number | undefined];
  const fontClass = FONT_CLASS[fontScale];

  const pick = (i: number) => {
    if (disabled) return;
    if (!multi) return onChange(i);
    const list = picked as number[];
    const next = list.includes(i) ? list.filter((v) => v !== i) : [...list, i];
    onChange(next.length ? next : null);
  };

  return (
    <>
      <ul
        className="flex flex-col gap-2.5"
        role={multi ? 'group' : 'radiogroup'}
        aria-label={`Pilihan soal ${q.number}`}
      >
        {multi && (
          <li className="text-xs text-muted-foreground">Pilih semua jawaban yang benar.</li>
        )}
        {(q.options ?? []).map((o, i) => {
          const active = picked.includes(i);
          const rawImg = q.media?.optionImages[i];
          const imgSrc = rawImg ? resolveMediaUrl(rawImg, examId, mediaUrlBuilder) : null;
          return (
            <li key={i} className="relative">
              <button
                type="button"
                role={multi ? 'checkbox' : 'radio'}
                aria-checked={active}
                disabled={disabled}
                onClick={() => pick(i)}
                className={choice(active, fontClass)}
              >
                <span className={bullet(active, multi)}>{LETTERS[i]}</span>
                <span className="flex flex-1 flex-col gap-2 pt-0.5">
                  <span className="whitespace-pre-line">{o}</span>
                  {imgSrc && (
                    <span className="relative inline-block w-fit">
                      <img
                        src={imgSrc}
                        alt={`Gambar pilihan ${LETTERS[i]}`}
                        className="max-h-40 rounded-lg border bg-background object-contain"
                      />
                    </span>
                  )}
                </span>
              </button>
              {imgSrc && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomSrc(imgSrc);
                  }}
                  aria-label={`Perbesar gambar pilihan ${LETTERS[i]}`}
                  className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border bg-background/90 px-2 py-0.5 text-xs text-muted-foreground shadow-xs hover:text-foreground"
                >
                  <ZoomIn className="size-3" aria-hidden="true" />
                  Zoom
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <ImageLightbox src={zoomSrc} alt="Gambar pilihan" onClose={() => setZoomSrc(null)} />
    </>
  );
}

function TrueFalse({ question: q, value, onChange, fontScale = 'sm', disabled }: Props) {
  const statements = q.statements ?? [];
  const current = (value as (boolean | null)[] | undefined) ?? statements.map(() => null);
  const fontClass = FONT_CLASS[fontScale];

  const set = (i: number, v: boolean) => {
    if (disabled) return;
    const next = statements.map((_, j) => (j === i ? v : (current[j] ?? null)));
    onChange(next);
  };

  return (
    <ul className="flex flex-col gap-2.5">
      {statements.map((s, i) => (
        <li
          key={i}
          className="flex flex-col gap-2.5 rounded-xl border p-3.5 sm:flex-row sm:items-center"
        >
          <span className={cn('flex-1 whitespace-pre-line', fontClass)}>{s}</span>
          <div className="flex shrink-0 gap-2" role="radiogroup" aria-label={`Pernyataan ${i + 1}`}>
            {[true, false].map((v) => (
              <button
                key={String(v)}
                type="button"
                role="radio"
                aria-checked={current[i] === v}
                disabled={disabled}
                onClick={() => set(i, v)}
                className={cn(
                  'min-h-10 min-w-20 rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-muted/50 disabled:opacity-60',
                  current[i] === v &&
                    'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
                )}
              >
                {v ? 'Benar' : 'Salah'}
              </button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Matching({ question: q, value, onChange, fontScale = 'sm', disabled }: Props) {
  const premises = q.premises ?? [];
  const responses = q.responses ?? [];
  const current = (value as (number | null)[] | undefined) ?? premises.map(() => null);
  const fontClass = FONT_CLASS[fontScale];

  const set = (i: number, raw: string) => {
    if (disabled) return;
    const v = raw === '' ? null : Number(raw);
    const next = premises.map((_, j) => (j === i ? v : (current[j] ?? null)));
    onChange(next.some((x) => x !== null) ? next : null);
  };

  return (
    <ul className="flex flex-col gap-2.5">
      {premises.map((p, i) => (
        <li
          key={i}
          className="flex flex-col gap-2.5 rounded-xl border p-3.5 sm:flex-row sm:items-center"
        >
          <label htmlFor={`match-${q.id}-${i}`} className={cn('flex-1 whitespace-pre-line', fontClass)}>
            {p}
          </label>
          <select
            id={`match-${q.id}-${i}`}
            disabled={disabled}
            value={current[i] ?? ''}
            onChange={(e) => set(i, e.target.value)}
            className={cn(
              'min-h-10 rounded-lg border bg-background px-2.5 sm:w-60',
              fontClass === 'lg' ? 'text-base' : 'text-sm',
            )}
          >
            <option value="">Pilih pasangan...</option>
            {responses.map((r, ri) => (
              <option key={ri} value={ri}>
                {r}
              </option>
            ))}
          </select>
        </li>
      ))}
    </ul>
  );
}

export function QuestionInput(props: Props) {
  const { question: q, value, onChange, fontScale = 'sm', disabled } = props;
  if (q.type === 'SINGLE' || q.type === 'MULTIPLE') return <Choices {...props} />;
  if (q.type === 'TRUE_FALSE') return <TrueFalse {...props} />;
  if (q.type === 'MATCHING') return <Matching {...props} />;
  const essay = q.type === 'ESSAY';
  return (
    <Textarea
      aria-label={`Jawaban soal ${q.number}`}
      rows={essay ? 8 : 2}
      maxLength={essay ? 5000 : 200}
      disabled={disabled}
      value={typeof value === 'string' ? value : ''}
      placeholder={essay ? 'Tulis jawabanmu di sini...' : 'Tulis jawaban singkat...'}
      className={FONT_CLASS[fontScale]}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
