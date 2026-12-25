import { api, apiDownload, apiUpload, type Paginated } from '@/lib/api';
import { toQuery } from '@/lib/to-query';

import type {
  CbtFolder,
  CbtFolderList,
  CbtFolderScope,
  Exam,
  ExamAnalysis,
  ExamDetail,
  ExamGrading,
  ExamResults,
  Question,
  QuestionType,
} from './types';

export type QuestionsParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  subject?: string;
  status?: string;
  folderId?: string;
  includeSubfolders?: boolean;
  type?: QuestionType;
};

export type ExamsParams = { page?: number; pageSize?: number; search?: string; status?: string };

export const getFolders = () => api.get<CbtFolderList>('/cbt/folders');

export const createFolder = (body: {
  name: string;
  parentId?: string | null;
  scope?: CbtFolderScope;
}) => api.post<CbtFolder>('/cbt/folders', body);

export const updateFolder = (
  id: string,
  body: { name?: string; parentId?: string | null; scope?: CbtFolderScope },
) => api.patch<CbtFolder>(`/cbt/folders/${id}`, body);

export const deleteFolder = (id: string) =>
  api.delete<{ deleted: true; id: string }>(`/cbt/folders/${id}`);

export const moveQuestionsToFolder = (questionIds: string[], folderId: string | null) =>
  api.post<{ movedCount: number; folderId: string | null }>('/cbt/questions/move', {
    questionIds,
    folderId,
  });

export type DeleteQuestionsResult = {
  deletedCount: number;
  skippedCount: number;
  skipped: { id: string; reason: 'USED_IN_EXAM' | 'NOT_FOUND' }[];
};

export const deleteQuestions = (questionIds: string[]) =>
  api.post<DeleteQuestionsResult>('/cbt/questions/delete', { questionIds });

export const listQuestions = (p: QuestionsParams) =>
  api.get<Paginated<Question> & { subjects: string[] }>(`/cbt/questions${toQuery(p)}`);

export const saveQuestion = (id: string | undefined, body: Record<string, unknown>) =>
  id
    ? api.patch<Question>(`/cbt/questions/${id}`, body)
    : api.post<Question>('/cbt/questions', body);

export type QuestionSubject = { name: string; total: number; active: number; inactive: number };

export const listQuestionSubjects = () =>
  api.get<{ subjects: QuestionSubject[]; suggestions: string[] }>('/cbt/question-subjects');

export const renameQuestionSubject = (from: string, to: string) =>
  api.put<{ updated: number }>('/cbt/question-subjects/rename', { from, to });

export const listExams = (p: ExamsParams) => api.get<Paginated<Exam>>(`/cbt/exams${toQuery(p)}`);

export const getExam = (id: string) => api.get<ExamDetail>(`/cbt/exams/${id}`);

export const listClassrooms = () => api.get<{ id: string; name: string }[]>('/cbt/classrooms');

export const saveExam = (id: string | undefined, body: Record<string, unknown>) =>
  id ? api.patch<Exam>(`/cbt/exams/${id}`, body) : api.post<Exam>('/cbt/exams', body);

export const deleteExam = (id: string) =>
  api.delete<{ deleted: true; id: string }>(`/cbt/exams/${id}`);

export const setExamQuestions = (id: string, questionIds: string[]) =>
  api.put<ExamDetail>(`/cbt/exams/${id}/questions`, { questionIds });

export const setExamPublished = (id: string, publish: boolean) =>
  api.post<Exam>(`/cbt/exams/${id}/${publish ? 'publish' : 'unpublish'}`, {});

export const getResults = (id: string) => api.get<ExamResults>(`/cbt/exams/${id}/results`);

export const resetAttempt = (examId: string, studentId: string) =>
  api.delete<{ ok: true }>(`/cbt/exams/${examId}/attempts/${studentId}`);

export const regenerateExamToken = (examId: string) =>
  api.post<{ examToken: string }>(`/cbt/exams/${examId}/regenerate-token`, {});

export const unlockAttempt = (examId: string, studentId: string) =>
  api.post<{ ok: true }>(`/cbt/exams/${examId}/attempts/${studentId}/unlock`, {});

export const extendAttempt = (examId: string, studentId: string, minutes: number) =>
  api.post<{ deadlineAt: string; extraMinutes: number }>(
    `/cbt/exams/${examId}/attempts/${studentId}/extend`,
    { minutes },
  );

export const forceSubmitAttempt = (examId: string, studentId: string) =>
  api.post<{
    submittedAt: string | null;
    score: number | null;
    correctCount: number | null;
    gradingPending: boolean;
  }>(`/cbt/exams/${examId}/attempts/${studentId}/force-submit`, {});

export const exportResults = (id: string) =>
  apiDownload(`/cbt/exams/${id}/results/export`, 'hasil-ujian.xlsx');

export const getGrading = (id: string) => api.get<ExamGrading>(`/cbt/exams/${id}/grading`);

export const gradeAttempt = (examId: string, studentId: string, grades: Record<string, number>) =>
  api.put<{ score: number | null; gradingPending: boolean }>(
    `/cbt/exams/${examId}/attempts/${studentId}/grades`,
    { grades },
  );

export const getAnalysis = (id: string) => api.get<ExamAnalysis>(`/cbt/exams/${id}/analysis`);

export const mediaUrl = (id: string) => `/api/cbt/media/${id}`;

export function uploadMedia(file: File) {
  const form = new FormData();
  form.append('file', file);
  return apiUpload<{ id: string; kind: 'IMAGE' | 'AUDIO' }>('/cbt/media', form);
}
