import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import { CbtAttemptsService } from './cbt-attempts.service.js';
import { generateExamToken } from '../shared/cbt-shared.js';

@Injectable()
export class CbtProctoringService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly attempts: CbtAttemptsService,
  ) {}

  private async findExam(schoolId: string, examId: string) {
    const exam = await this.prisma.cbtExam.findFirst({ where: { id: examId, schoolId } });
    if (!exam) throw new NotFoundException('Ujian tidak ditemukan');
    return exam;
  }

  private async findAttempt(schoolId: string, examId: string, studentId: string) {
    await this.findExam(schoolId, examId);
    const attempt = await this.prisma.cbtAttempt.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (!attempt || attempt.schoolId !== schoolId) {
      throw new NotFoundException('Siswa belum mengerjakan ujian ini');
    }
    return attempt;
  }

  async regenerateToken(access: Access, examId: string) {
    const before = await this.findExam(access.schoolId, examId);
    const examToken = generateExamToken();
    await this.prisma.$transaction(async (tx) => {
      await tx.cbtExam.update({ where: { id: examId }, data: { examToken } });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.exam.regenerate_token',
        entity: 'cbt_exam',
        entityId: examId,
        before: { hasToken: Boolean(before.examToken) },
        after: { hasToken: true },
      });
    });
    return { examToken };
  }

  async unlockAttempt(access: Access, examId: string, studentId: string) {
    const attempt = await this.findAttempt(access.schoolId, examId, studentId);
    await this.prisma.$transaction(async (tx) => {
      await tx.cbtAttempt.update({
        where: { id: attempt.id },
        data: { activeSessionId: null, lockedAt: null },
      });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.attempt.unlock',
        entity: 'cbt_exam',
        entityId: examId,
        before: {
          studentId,
          hadSession: Boolean(attempt.activeSessionId),
          lockedAt: attempt.lockedAt,
        },
        after: { studentId, hadSession: false, lockedAt: null },
      });
    });
    return { ok: true };
  }

  async extendAttempt(access: Access, examId: string, studentId: string, minutes: number) {
    const attempt = await this.findAttempt(access.schoolId, examId, studentId);
    if (attempt.submittedAt) throw new ConflictException('Ujian sudah dikumpulkan');
    const baseMs = Math.max(attempt.deadlineAt.getTime(), Date.now());
    const deadlineAt = new Date(baseMs + minutes * 60_000);
    const extraMinutes = attempt.extraMinutes + minutes;
    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.cbtAttempt.update({
        where: { id: attempt.id },
        data: { deadlineAt, extraMinutes },
      });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.attempt.extend',
        entity: 'cbt_exam',
        entityId: examId,
        before: {
          studentId,
          deadlineAt: attempt.deadlineAt,
          extraMinutes: attempt.extraMinutes,
        },
        after: { studentId, deadlineAt: row.deadlineAt, extraMinutes: row.extraMinutes },
      });
      return row;
    });
    return {
      deadlineAt: updated.deadlineAt.toISOString(),
      extraMinutes: updated.extraMinutes,
    };
  }

  async forceSubmitAttempt(access: Access, examId: string, studentId: string) {
    const attempt = await this.findAttempt(access.schoolId, examId, studentId);
    if (attempt.submittedAt) throw new ConflictException('Ujian sudah dikumpulkan');
    const finalized = await this.attempts.finalize(attempt);
    await this.audit.logAccess(this.prisma, access, {
      action: 'cbt.attempt.force_submit',
      entity: 'cbt_exam',
      entityId: examId,
      after: {
        studentId,
        submittedAt: finalized.submittedAt,
        score: finalized.score,
        correctCount: finalized.correctCount,
      },
    });
    return {
      submittedAt: finalized.submittedAt?.toISOString() ?? null,
      score: finalized.score !== null ? Number(finalized.score) : null,
      correctCount: finalized.correctCount,
      gradingPending: finalized.gradingPending,
    };
  }
}
