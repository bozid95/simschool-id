import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as c from './api';
import type { CbtFolderScope } from './types';

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['cbt'] });
}

export const useCbtFolders = (enabled = true) =>
  useQuery({
    queryKey: ['cbt', 'folders'],
    queryFn: c.getFolders,
    enabled,
  });

export function useCreateCbtFolder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (body: { name: string; parentId?: string | null; scope?: CbtFolderScope }) =>
      c.createFolder(body),
    onSuccess: invalidate,
  });
}

export function useUpdateCbtFolder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: {
      id: string;
      body: { name?: string; parentId?: string | null; scope?: CbtFolderScope };
    }) => c.updateFolder(v.id, v.body),
    onSuccess: invalidate,
  });
}

export function useDeleteCbtFolder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => c.deleteFolder(id),
    onSuccess: invalidate,
  });
}

export function useMoveQuestionsToFolder() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { questionIds: string[]; folderId: string | null }) =>
      c.moveQuestionsToFolder(v.questionIds, v.folderId),
    onSuccess: invalidate,
  });
}

export function useDeleteQuestions() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (questionIds: string[]) => c.deleteQuestions(questionIds),
    onSuccess: invalidate,
  });
}

export const useQuestions = (p: c.QuestionsParams, enabled = true) =>
  useQuery({
    queryKey: ['cbt', 'questions', p],
    queryFn: () => c.listQuestions(p),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useQuestionSubjects = () =>
  useQuery({ queryKey: ['cbt', 'question-subjects'], queryFn: c.listQuestionSubjects });

export function useRenameQuestionSubject() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { from: string; to: string }) => c.renameQuestionSubject(v.from, v.to),
    onSuccess: invalidate,
  });
}

export const useExams = (p: c.ExamsParams) =>
  useQuery({
    queryKey: ['cbt', 'exams', p],
    queryFn: () => c.listExams(p),
    placeholderData: keepPreviousData,
  });

export const useExam = (id: string | undefined) =>
  useQuery({ queryKey: ['cbt', 'exam', id], queryFn: () => c.getExam(id!), enabled: !!id });

export const useCbtClassrooms = (enabled: boolean) =>
  useQuery({
    queryKey: ['cbt', 'classrooms'],
    queryFn: c.listClassrooms,
    enabled,
    staleTime: 5 * 60_000,
  });

export const useExamResults = (
  id: string | undefined,
  enabled: boolean,
  live: boolean,
  intervalMs = 20_000,
) =>
  useQuery({
    queryKey: ['cbt', 'results', id],
    queryFn: () => c.getResults(id!),
    enabled: !!id && enabled,
    refetchInterval: live ? intervalMs : false,
  });

export function useSaveQuestion() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { id?: string; body: Record<string, unknown> }) => c.saveQuestion(v.id, v.body),
    onSuccess: invalidate,
  });
}

export function useSaveExam() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { id?: string; body: Record<string, unknown> }) => c.saveExam(v.id, v.body),
    onSuccess: invalidate,
  });
}

export function useDeleteExam() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => c.deleteExam(id),
    onSuccess: invalidate,
  });
}

export function useSetExamQuestions() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { id: string; questionIds: string[] }) =>
      c.setExamQuestions(v.id, v.questionIds),
    onSuccess: invalidate,
  });
}

export function useSetExamPublished() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { id: string; publish: boolean }) => c.setExamPublished(v.id, v.publish),
    onSuccess: invalidate,
  });
}

export function useResetAttempt() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { examId: string; studentId: string }) => c.resetAttempt(v.examId, v.studentId),
    onSuccess: invalidate,
  });
}

export function useRegenerateExamToken() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (examId: string) => c.regenerateExamToken(examId),
    onSuccess: invalidate,
  });
}

export function useUnlockAttempt() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { examId: string; studentId: string }) =>
      c.unlockAttempt(v.examId, v.studentId),
    onSuccess: invalidate,
  });
}

export function useExtendAttempt() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { examId: string; studentId: string; minutes: number }) =>
      c.extendAttempt(v.examId, v.studentId, v.minutes),
    onSuccess: invalidate,
  });
}

export function useForceSubmitAttempt() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { examId: string; studentId: string }) =>
      c.forceSubmitAttempt(v.examId, v.studentId),
    onSuccess: invalidate,
  });
}

export const useExamGrading = (id: string | undefined) =>
  useQuery({ queryKey: ['cbt', 'grading', id], queryFn: () => c.getGrading(id!), enabled: !!id });

export function useGradeAttempt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { examId: string; studentId: string; grades: Record<string, number> }) =>
      c.gradeAttempt(v.examId, v.studentId, v.grades),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['cbt', 'results'] });
      void qc.invalidateQueries({ queryKey: ['cbt', 'analysis'] });
      void qc.invalidateQueries({ queryKey: ['cbt', 'grading'] });
    },
  });
}

export const useExamAnalysis = (id: string | undefined, enabled: boolean) =>
  useQuery({
    queryKey: ['cbt', 'analysis', id],
    queryFn: () => c.getAnalysis(id!),
    enabled: !!id && enabled,
  });
