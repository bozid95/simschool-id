import { api, apiDownload, apiUpload, type Paginated } from '@/lib/api';

import type {
  AcademicYear,
  Classroom,
  Gender,
  GradeLevel,
  Guardian,
  GuardianInput,
  GuardianRelation,
  Major,
  StudentDetail,
  StudentListItem,
  StudentStatus,
  Term,
} from './types';

function toQuery(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export function listAcademicYears(params: { page?: number; pageSize?: number } = {}) {
  return api.get<Paginated<AcademicYear>>(`/core/academic-years${toQuery(params)}`);
}

export function createAcademicYear(body: { name: string; startDate: string; endDate: string }) {
  return api.post<AcademicYear>('/core/academic-years', body);
}

export function updateAcademicYear(
  id: string,
  body: { name?: string; startDate?: string; endDate?: string },
) {
  return api.patch<AcademicYear>(`/core/academic-years/${id}`, body);
}

export function activateAcademicYear(id: string) {
  return api.post<AcademicYear>(`/core/academic-years/${id}/activate`);
}

export function deleteAcademicYear(id: string) {
  return api.delete<void>(`/core/academic-years/${id}`);
}

export function createTerm(
  academicYearId: string,
  body: { name: string; startDate: string; endDate: string },
) {
  return api.post<Term>(`/core/academic-years/${academicYearId}/terms`, body);
}

export function updateTerm(
  academicYearId: string,
  termId: string,
  body: { name?: string; startDate?: string; endDate?: string },
) {
  return api.patch<Term>(`/core/academic-years/${academicYearId}/terms/${termId}`, body);
}

export function activateTerm(academicYearId: string, termId: string) {
  return api.post<Term>(`/core/academic-years/${academicYearId}/terms/${termId}/activate`);
}

export function deleteTerm(academicYearId: string, termId: string) {
  return api.delete<void>(`/core/academic-years/${academicYearId}/terms/${termId}`);
}

export function listGradeLevels(params: { page?: number; pageSize?: number } = {}) {
  return api.get<Paginated<GradeLevel>>(`/core/grade-levels${toQuery(params)}`);
}

export function createGradeLevel(body: { name: string; order: number; phase?: string | null }) {
  return api.post<GradeLevel>('/core/grade-levels', body);
}

export function updateGradeLevel(
  id: string,
  body: { name?: string; order?: number; phase?: string | null },
) {
  return api.patch<GradeLevel>(`/core/grade-levels/${id}`, body);
}

export function listMajors(params: { page?: number; pageSize?: number } = {}) {
  return api.get<Paginated<Major>>(`/core/majors${toQuery(params)}`);
}

export function createMajor(body: { code: string; name: string }) {
  return api.post<Major>('/core/majors', body);
}

export function updateMajor(id: string, body: { code?: string; name?: string }) {
  return api.patch<Major>(`/core/majors/${id}`, body);
}

export function deleteMajor(id: string) {
  return api.delete<void>(`/core/majors/${id}`);
}

export type ListClassroomsParams = {
  page?: number;
  pageSize?: number;
  academicYearId?: string;
  gradeLevelId?: string;
  majorId?: string;
  search?: string;
};

export function listClassrooms(params: ListClassroomsParams = {}) {
  return api.get<Paginated<Classroom>>(`/core/classrooms${toQuery(params)}`);
}

export function createClassroom(body: {
  academicYearId: string;
  gradeLevelId: string;
  majorId?: string | null;
  homeroomTeacherId?: string | null;
  curriculum?: string | null;
  name: string;
}) {
  return api.post<Classroom>('/core/classrooms', body);
}

export function updateClassroom(
  id: string,
  body: {
    gradeLevelId?: string;
    majorId?: string | null;
    homeroomTeacherId?: string | null;
    curriculum?: string | null;
    name?: string;
  },
) {
  return api.patch<Classroom>(`/core/classrooms/${id}`, body);
}

export type CopyClassroomsResult = {
  createdCount: number;
  skippedCount: number;
};

export function copyClassrooms(body: {
  sourceAcademicYearId: string;
  targetAcademicYearId: string;
  includeHomeroomTeacher?: boolean;
}) {
  return api.post<CopyClassroomsResult>('/core/classrooms/copy', body);
}

export type ListStudentsParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  classroomId?: string;
  status?: StudentStatus | '';
  academicYearId?: string;
};

export function listStudents(params: ListStudentsParams = {}) {
  return api.get<Paginated<StudentListItem>>(`/core/students${toQuery(params)}`);
}

export function getStudent(id: string) {
  return api.get<StudentDetail>(`/core/students/${id}`);
}

export function createStudent(body: {
  nis: string;
  nisn?: string | null;
  name: string;
  gender: Gender;
  birthPlace?: string | null;
  birthDate?: string | null;
  classroomId?: string;
  enrollmentStartDate?: string;
}) {
  return api.post<StudentDetail>('/core/students', body);
}

export function updateStudent(
  id: string,
  body: {
    nis?: string;
    nisn?: string | null;
    name?: string;
    gender?: Gender;
    birthPlace?: string | null;
    birthDate?: string | null;
    status?: StudentStatus;
  },
) {
  return api.patch<StudentDetail>(`/core/students/${id}`, body);
}

export function enrollStudent(studentId: string, body: { classroomId: string; startDate: string }) {
  return api.post(`/core/students/${studentId}/enrollments`, body);
}

export function removeStudentEnrollment(studentId: string, enrollmentId: string) {
  return api.delete<void>(`/core/students/${studentId}/enrollments/${enrollmentId}`);
}

export type PromotionCandidate = {
  id: string;
  nis: string;
  nisn: string | null;
  name: string;
  gender: Gender;
  unpaidCount: number;
  unpaidAmount: string;
};

export type PromotionCandidatesResponse = {
  classroom: {
    id: string;
    name: string;
    academicYearId: string;
    academicYearName: string;
  };
  blockingHigherGrade: {
    gradeName: string;
    count: number;
  } | null;
  students: PromotionCandidate[];
};

export type BulkPromoteResult = {
  mode: 'PROMOTE' | 'TRANSFER' | 'GRADUATE';
  processedCount: number;
  skippedCount: number;
};

export type PromotionClassroomSummary = {
  id: string;
  name: string;
  gradeLevel: { id: string; name: string };
  major: { id: string; code: string; name: string } | null;
  totalActiveCount: number;
  pendingCount: number;
};

export function getPromotionClassrooms(academicYearId: string) {
  return api.get<PromotionClassroomSummary[]>(
    `/core/students/promotion-classrooms${toQuery({ academicYearId })}`,
  );
}

export function getPromotionCandidates(classroomId: string) {
  return api.get<PromotionCandidatesResponse>(
    `/core/students/promotion-candidates${toQuery({ classroomId })}`,
  );
}

export function bulkPromoteStudents(body: {
  sourceClassroomId: string;
  mode: 'PROMOTE' | 'TRANSFER' | 'GRADUATE';
  targetClassroomId?: string;
  startDate: string;
  studentIds: string[];
}) {
  return api.post<BulkPromoteResult>('/core/students/promote', body);
}

export function linkStudentGuardian(
  studentId: string,
  body: { guardianId: string; relation: GuardianRelation },
) {
  return api.post<Guardian>(`/core/students/${studentId}/guardians`, body);
}

export function unlinkStudentGuardian(studentId: string, guardianId: string) {
  return api.delete<void>(`/core/students/${studentId}/guardians/${guardianId}`);
}

export function provisionStudentPortalAccount(studentId: string) {
  return api.post<{ temporaryPassword: string; identifier: string }>(
    `/core/students/${studentId}/portal-account`,
  );
}

export type ListGuardiansParams = {
  page?: number;
  pageSize?: number;
  search?: string;
};

export function listGuardians(params: ListGuardiansParams = {}) {
  return api.get<Paginated<Guardian>>(`/core/guardians${toQuery(params)}`);
}

export function createGuardian(body: GuardianInput) {
  return api.post<Guardian>('/core/guardians', body);
}

export function updateGuardian(id: string, body: Partial<GuardianInput>) {
  return api.patch<Guardian>(`/core/guardians/${id}`, body);
}

async function compressPhotoToWebp(
  file: File,
  maxDimension = 400,
  quality = 0.84,
): Promise<Blob> {
  if (typeof createImageBitmap !== 'function') return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', quality),
  );
  return blob && blob.size > 0 ? blob : file;
}

export async function uploadStudentPhoto(
  studentId: string,
  file: File,
): Promise<{ photoUrl: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  }
  const optimized = await compressPhotoToWebp(file);
  if (optimized.size > 2 * 1024 * 1024) {
    throw new Error('Ukuran gambar melebihi batas 2 MB.');
  }
  const ext =
    optimized.type === 'image/webp' ? 'webp' : optimized.type === 'image/png' ? 'png' : 'jpg';
  const fd = new FormData();
  fd.append('file', optimized, `student-photo.${ext}`);
  return apiUpload<{ photoUrl: string }>(`/core/students/${studentId}/photo`, fd);
}

export function deleteStudentPhoto(studentId: string): Promise<{ ok: boolean }> {
  return api.delete<{ ok: boolean }>(`/core/students/${studentId}/photo`);
}

export async function uploadTeacherPhoto(
  teacherId: string,
  file: File,
): Promise<{ photoUrl: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  }
  const optimized = await compressPhotoToWebp(file);
  if (optimized.size > 2 * 1024 * 1024) {
    throw new Error('Ukuran gambar melebihi batas 2 MB.');
  }
  const ext =
    optimized.type === 'image/webp' ? 'webp' : optimized.type === 'image/png' ? 'png' : 'jpg';
  const fd = new FormData();
  fd.append('file', optimized, `teacher-photo.${ext}`);
  return apiUpload<{ photoUrl: string }>(`/core/teachers/${teacherId}/photo`, fd);
}

export function deleteTeacherPhoto(teacherId: string): Promise<{ ok: boolean }> {
  return api.delete<{ ok: boolean }>(`/core/teachers/${teacherId}/photo`);
}

export function exportTeachersExcel(params?: { status?: string; search?: string }) {
  return apiDownload(`/core/teachers/export${toQuery(params ?? {})}`, 'data-guru.xlsx');
}
