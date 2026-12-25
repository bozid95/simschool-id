import type { ReportCard } from '@/features/academic/types';
import { api } from '@/lib/api';

export type PortalDiscipline = {
  points: number;
  threshold: { points: number; label: string } | null;
  records: {
    id: string;
    ruleName: string;
    severity: 'LIGHT' | 'MEDIUM' | 'HEAVY';
    points: number;
    occurredAt: string;
    location: string | null;
  }[];
};

export const getPortalDiscipline = () => api.get<PortalDiscipline>('/portal/discipline');

export type PortalLoan = {
  id: string;
  number: string;
  book: { id: string; code: string; title: string };
  borrowedAt: string;
  dueDate: string;
  returnedAt: string | null;
  status: 'BORROWED' | 'RETURNED' | 'LOST';
  isOverdue: boolean;
  lateDays: number;
  fine: string;
};

export const getPortalLibrary = () =>
  api.get<{ active: PortalLoan[]; history: PortalLoan[] }>('/portal/library');

export type PortalElection = {
  id: string;
  title: string;
  description: string | null;
  startsAt: string;
  endsAt: string;
  phase: 'UPCOMING' | 'OPEN' | 'CLOSED';
  votedAt: string | null;
  candidates: {
    id: string;
    number: number;
    name: string;
    vision: string | null;
    mission: string | null;
    votes: number | null;
  }[];
};

export const getPortalVoting = () => api.get<PortalElection[]>('/portal/voting');

export const castVote = (electionId: string, candidateId: string) =>
  api.post<{ ok: true }>(`/portal/voting/${electionId}/vote`, { candidateId });

export type PortalReportCardItem = {
  termId: string;
  term: string;
  academicYear: string;
  classroom: string;
  publishedAt: string | null;
};

export const getPortalReportCards = () => api.get<PortalReportCardItem[]>('/portal/report-cards');

export const getPortalReportCard = (termId: string) =>
  api.get<ReportCard>(`/portal/report-cards/${termId}`);

export type PortalExam = {
  id: string;
  title: string;
  subject: string;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  questionCount: number;
  requireToken?: boolean;
  phase: 'UPCOMING' | 'OPEN' | 'CLOSED';
  attempt: {
    status: 'IN_PROGRESS' | 'SUBMITTED';
    deadlineAt: string;
    submittedAt: string | null;
    score: number | null;
    correctCount: number | null;
    gradingPending: boolean;
  } | null;
};

export type PortalExamSummary = PortalExam;

export type PortalAttempt = {
  examId: string;
  title: string;
  subject: string;
  student?: { name: string; nis: string; classroom: string | null } | null;
  startedAt: string;
  deadlineAt: string;
  serverNow: string;
  submittedAt: string | null;
  questionCount: number;
  score: number | null;
  correctCount: number | null;
  gradingPending: boolean;
  flagged?: string[];
  singleDevice?: boolean;
  maxViolations?: number;
  violationCount?: number;
  locked?: boolean;
  extraMinutes?: number;
  answers: Record<string, ExamAnswer>;
  questions: PortalExamQuestion[];
};

export type ExamAnswer = number | string | number[] | (boolean | null)[] | (number | null)[];

export type PortalExamQuestion = {
  id: string;
  number: number;
  prompt: string;
  type: 'SINGLE' | 'MULTIPLE' | 'TRUE_FALSE' | 'MATCHING' | 'SHORT' | 'ESSAY';
  points?: number;
  options?: string[];
  statements?: string[];
  premises?: string[];
  responses?: string[];
  media?: {
    images: string[];
    audio: { id: string; url: string; maxPlays: number; played: number } | null;
    optionImages: (string | null)[];
  };
};

export type ViolationResult = {
  violationCount: number;
  maxViolations: number;
  locked: boolean;
};

export const playExamAudio = (examId: string, mediaId: string) =>
  api.post<{ played: number; maxPlays: number }>(
    `/portal/exams/${examId}/media/${mediaId}/play`,
    {},
  );

export const getPortalExams = () => api.get<PortalExam[]>('/portal/exams');

export const startExam = (examId: string, token?: string) =>
  api.post<PortalAttempt>(`/portal/exams/${examId}/start`, token ? { token } : {});

export const getAttempt = (examId: string) =>
  api.get<PortalAttempt>(`/portal/exams/${examId}/attempt`);

export const saveExamAnswers = (
  examId: string,
  payload: { answers?: Record<string, unknown>; flagged?: string[] },
) => api.put<{ saved: number; savedAt: string }>(`/portal/exams/${examId}/answers`, payload);

export const recordExamViolation = (examId: string, type: string, detail?: string) =>
  api.post<ViolationResult>(`/portal/exams/${examId}/violation`, {
    type,
    ...(detail ? { detail } : {}),
  });

export const submitExam = (examId: string) =>
  api.post<PortalAttempt>(`/portal/exams/${examId}/submit`, {});
