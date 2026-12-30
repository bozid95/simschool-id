import type { ExamAnswer, PortalExamQuestion } from './portal-modules-api';

export type AnswerStatus = 'empty' | 'partial' | 'complete';

export function isAnswered(v: ExamAnswer | undefined): boolean {
  if (v === undefined) return false;
  if (typeof v === 'string') return v.trim() !== '';
  if (Array.isArray(v)) return v.some((x) => x !== null);
  return true;
}

export function answerStatus(
  q: Pick<PortalExamQuestion, 'type' | 'statements' | 'premises'>,
  v: ExamAnswer | undefined,
): AnswerStatus {
  if (!isAnswered(v)) return 'empty';
  if (q.type === 'TRUE_FALSE') {
    const total = q.statements?.length ?? 0;
    const arr = Array.isArray(v) ? v : [];
    const filled = arr.filter((x) => typeof x === 'boolean').length;
    if (filled === 0) return 'empty';
    return total > 0 && filled < total ? 'partial' : 'complete';
  }
  if (q.type === 'MATCHING') {
    const total = q.premises?.length ?? 0;
    const arr = Array.isArray(v) ? v : [];
    const filled = arr.filter((x) => typeof x === 'number').length;
    if (filled === 0) return 'empty';
    return total > 0 && filled < total ? 'partial' : 'complete';
  }
  return 'complete';
}

export function countAnswerStatuses(
  questions: Pick<PortalExamQuestion, 'id' | 'type' | 'statements' | 'premises'>[],
  answers: Record<string, ExamAnswer>,
) {
  let complete = 0;
  let partial = 0;
  let empty = 0;
  for (const q of questions) {
    const st = answerStatus(q, answers[q.id]);
    if (st === 'complete') complete += 1;
    else if (st === 'partial') partial += 1;
    else empty += 1;
  }
  return { complete, partial, empty };
}

export type ExamLocalDraft = {
  startedAt: string;
  answers: Record<string, ExamAnswer>;
  flagged: string[];
  dirtyAnswers: Record<string, ExamAnswer | null>;
  dirtyFlagged: boolean;
  updatedAt: number;
};

const DRAFT_PREFIX = 'cbt_draft_';
const draftKey = (examId: string, studentId?: string) =>
  studentId ? `${DRAFT_PREFIX}${studentId}_${examId}` : `${DRAFT_PREFIX}${examId}`;

export function readExamDraft(
  examId: string,
  startedAt: string,
  studentId?: string,
): ExamLocalDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(examId, studentId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamLocalDraft;
    return parsed.startedAt === startedAt ? parsed : null;
  } catch {
    return null;
  }
}

export function writeExamDraft(examId: string, draft: ExamLocalDraft, studentId?: string) {
  try {
    localStorage.setItem(draftKey(examId, studentId), JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearExamDraft(examId: string, studentId?: string) {
  try {
    localStorage.removeItem(draftKey(examId, studentId));
    if (studentId) {
      localStorage.removeItem(draftKey(examId));
    }
  } catch {
    // Ignore
  }
}

export function clearAllExamDrafts(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(DRAFT_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore
  }
}

export function mergeDraftAnswers(
  server: Record<string, ExamAnswer>,
  draft: ExamLocalDraft | null,
): Record<string, ExamAnswer> {
  const merged = { ...server };
  for (const [k, v] of Object.entries(draft?.dirtyAnswers ?? {})) {
    if (v === null) delete merged[k];
    else merged[k] = v;
  }
  return merged;
}

export function resolveMediaUrl(
  idOrUrl: string,
  examId?: string,
  mediaUrlBuilder?: (mediaId: string) => string,
): string {
  if (
    idOrUrl.startsWith('/') ||
    idOrUrl.startsWith('http://') ||
    idOrUrl.startsWith('https://') ||
    idOrUrl.startsWith('blob:') ||
    idOrUrl.startsWith('data:')
  ) {
    return idOrUrl;
  }
  if (mediaUrlBuilder) return mediaUrlBuilder(idOrUrl);
  if (examId) return `/api/portal/exams/${examId}/media/${idOrUrl}`;
  return idOrUrl;
}

export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
