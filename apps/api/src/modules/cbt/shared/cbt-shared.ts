import { randomInt } from 'node:crypto';
import type { Prisma } from '../../../generated/prisma/client.js';

export type LayoutItem = { questionId: string; optionOrder: number[] };

const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateExamToken(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += TOKEN_ALPHABET[randomInt(TOKEN_ALPHABET.length)];
  }
  return out;
}

export function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildLayout(
  questions: { questionId: string; optionCount: number; shuffle: 'exam' | 'always' | 'never' }[],
  shuffleQuestions: boolean,
  shuffleOptions: boolean,
): LayoutItem[] {
  const ordered = shuffleQuestions ? shuffled(questions) : questions;
  return ordered.map((q) => {
    const base = Array.from({ length: q.optionCount }, (_, i) => i);
    const mix = q.shuffle === 'always' || (q.shuffle === 'exam' && shuffleOptions);
    return { questionId: q.questionId, optionOrder: mix ? shuffled(base) : base };
  });
}

export function examPhase(
  e: { status: 'DRAFT' | 'PUBLISHED'; startsAt: Date; endsAt: Date },
  now = new Date(),
): 'DRAFT' | 'UPCOMING' | 'OPEN' | 'CLOSED' {
  if (e.status === 'DRAFT') return 'DRAFT';
  if (now < e.startsAt) return 'UPCOMING';
  if (now >= e.endsAt) return 'CLOSED';
  return 'OPEN';
}

export function phaseWhere(
  phase: 'DRAFT' | 'UPCOMING' | 'OPEN' | 'CLOSED',
  now = new Date(),
): Prisma.CbtExamWhereInput {
  if (phase === 'DRAFT') return { status: 'DRAFT' };
  if (phase === 'UPCOMING') return { status: 'PUBLISHED', startsAt: { gt: now } };
  if (phase === 'CLOSED') return { status: 'PUBLISHED', endsAt: { lte: now } };
  return { status: 'PUBLISHED', startsAt: { lte: now }, endsAt: { gt: now } };
}
