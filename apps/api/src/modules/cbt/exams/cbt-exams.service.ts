import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { buildWorkbookBuffer } from '../../../common/excel/excel.util.js';
import { schoolTimezone } from '../../../common/module-config/module-config.js';
import { paginated, toPrismaPage } from '../../../common/pagination/pagination.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import { CbtAttemptsService } from './cbt-attempts.service.js';
import { readContent, readKey } from '../questions/cbt-question-types.js';
import { examPhase, generateExamToken, phaseWhere } from '../shared/cbt-shared.js';
import type { ExamDto, ListExamsQueryDto } from '../shared/dto/cbt.dto.js';

type ExamRow = Prisma.CbtExamGetPayload<{
  include: { _count: { select: { questions: true; attempts: true } } };
}>;

const counts = { _count: { select: { questions: true, attempts: true } } } as const;

function toView(e: ExamRow, includeToken = false) {
  return {
    id: e.id,
    title: e.title,
    subject: e.subject,
    classroomIds: e.classroomIds,
    startsAt: e.startsAt.toISOString(),
    endsAt: e.endsAt.toISOString(),
    durationMinutes: e.durationMinutes,
    shuffleQuestions: e.shuffleQuestions,
    shuffleOptions: e.shuffleOptions,
    showScore: e.showScore,
    partialCredit: e.partialCredit,
    requireToken: e.requireToken,
    ...(includeToken ? { examToken: e.examToken } : {}),
    singleDevice: e.singleDevice,
    maxViolations: e.maxViolations,
    status: e.status,
    phase: examPhase(e),
    questionCount: e._count.questions,
    attemptCount: e._count.attempts,
  };
}

@Injectable()
export class CbtExamsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly attempts: CbtAttemptsService,
  ) {}

  async list(access: Access, q: ListExamsQueryDto) {
    const search = q.search?.trim();
    const where: Prisma.CbtExamWhereInput = {
      schoolId: access.schoolId,
      ...(q.status && q.status !== 'ALL' ? phaseWhere(q.status) : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { subject: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      this.prisma.cbtExam.findMany({
        where,
        include: counts,
        orderBy: [{ startsAt: 'desc' }, { id: 'desc' }],
        ...toPrismaPage(q),
      }),
      this.prisma.cbtExam.count({ where }),
    ]);
    const canSeeToken = access.has('cbt.exam.manage');
    return paginated(
      rows.map((r) => toView(r, canSeeToken)),
      total,
      q,
    );
  }

  private async find(schoolId: string, id: string) {
    const row = await this.prisma.cbtExam.findFirst({ where: { id, schoolId }, include: counts });
    if (!row) throw new NotFoundException('Ujian tidak ditemukan');
    return row;
  }

  async detail(access: Access, id: string) {
    const e = await this.find(access.schoolId, id);
    const [questions, classrooms] = await Promise.all([
      this.prisma.cbtExamQuestion.findMany({
        where: { examId: id },
        orderBy: { sortOrder: 'asc' },
        select: {
          question: {
            select: {
              id: true,
              subject: true,
              type: true,
              prompt: true,
              content: true,
              answerKey: true,
              points: true,
            },
          },
        },
      }),
      this.prisma.classroom.findMany({
        where: { schoolId: access.schoolId, id: { in: e.classroomIds } },
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      }),
    ]);
    const canSeeKeys =
      access.has('cbt.question.manage') ||
      access.has('cbt.exam.manage') ||
      access.has('cbt.result.grade');
    const canSeeToken = access.has('cbt.exam.manage');
    return {
      ...toView(e, canSeeToken),
      classrooms,
      questions: questions.map((q) => ({
        id: q.question.id,
        subject: q.question.subject,
        type: q.question.type,
        prompt: q.question.prompt,
        points: q.question.points,
        content: readContent(q.question.content),
        ...(canSeeKeys ? { answerKey: readKey(q.question.answerKey) } : {}),
      })),
    };
  }

  classrooms(access: Access) {
    return this.prisma.classroom.findMany({
      where: { schoolId: access.schoolId, academicYear: { isActive: true } },
      select: { id: true, name: true },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
  }

  private async validate(schoolId: string, dto: ExamDto) {
    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);
    if (endsAt <= startsAt)
      throw new BadRequestException('Waktu selesai harus setelah waktu mulai');
    const classroomIds = [...new Set(dto.classroomIds)];
    const found = await this.prisma.classroom.count({
      where: { schoolId, id: { in: classroomIds } },
    });
    if (found !== classroomIds.length) throw new NotFoundException('Kelas tidak ditemukan');
    return {
      title: dto.title.trim(),
      subject: dto.subject.trim(),
      classroomIds,
      startsAt,
      endsAt,
      durationMinutes: dto.durationMinutes,
      shuffleQuestions: dto.shuffleQuestions ?? true,
      shuffleOptions: dto.shuffleOptions ?? false,
      showScore: dto.showScore ?? true,
      partialCredit: dto.partialCredit ?? false,
      requireToken: dto.requireToken ?? false,
      singleDevice: dto.singleDevice ?? false,
      maxViolations: dto.maxViolations ?? 0,
    };
  }

  async create(access: Access, dto: ExamDto) {
    const data = await this.validate(access.schoolId, dto);
    const examToken = data.requireToken ? generateExamToken() : null;
    const row = await this.prisma.$transaction(async (tx) => {
      const created = await tx.cbtExam.create({
        data: { ...data, examToken, schoolId: access.schoolId, createdById: access.userId },
        include: counts,
      });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.exam.create',
        entity: 'cbt_exam',
        entityId: created.id,
        after: { title: created.title },
      });
      return created;
    });
    return toView(row, true);
  }

  async update(access: Access, id: string, dto: ExamDto) {
    const before = await this.find(access.schoolId, id);
    const data = await this.validate(access.schoolId, dto);
    if (before._count.attempts > 0) {
      const removedClass = before.classroomIds.some((c) => !data.classroomIds.includes(c));
      const startsAtMinuteChanged =
        Math.floor(data.startsAt.getTime() / 60_000) !==
        Math.floor(before.startsAt.getTime() / 60_000);
      if (
        removedClass ||
        startsAtMinuteChanged ||
        data.durationMinutes !== before.durationMinutes ||
        data.shuffleQuestions !== before.shuffleQuestions ||
        data.shuffleOptions !== before.shuffleOptions ||
        data.partialCredit !== before.partialCredit
      ) {
        throw new BadRequestException(
          'Ujian sudah dikerjakan: hanya judul, waktu selesai, tambahan kelas, dan tampilan nilai yang bisa diubah',
        );
      }
      data.startsAt = before.startsAt;
    }
    const examToken =
      data.requireToken && !before.examToken ? generateExamToken() : before.examToken;
    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.cbtExam.update({
        where: { id },
        data: { ...data, examToken },
        include: counts,
      });
      if (before.status === 'PUBLISHED' && data.endsAt > before.endsAt) {
        await tx.$executeRaw`
          UPDATE "cbt_attempts"
          SET "deadline_at" = LEAST(
            "started_at" + ((${before.durationMinutes} + "extra_minutes") * INTERVAL '1 minute'),
            ${data.endsAt}::timestamptz
          )
          WHERE "exam_id" = ${id}::uuid
            AND "submitted_at" IS NULL
            AND LEAST(
              "started_at" + ((${before.durationMinutes} + "extra_minutes") * INTERVAL '1 minute'),
              ${data.endsAt}::timestamptz
            ) > "deadline_at"`;
      }
      await this.audit.logAccess(tx, access, {
        action: 'cbt.exam.update',
        entity: 'cbt_exam',
        entityId: id,
        before: toView(before),
        after: toView(updated),
      });
      return updated;
    });
    return toView(row, true);
  }

  async remove(access: Access, id: string) {
    const exam = await this.find(access.schoolId, id);
    if (exam._count.attempts > 0) {
      throw new BadRequestException('Ujian sudah dikerjakan siswa dan tidak bisa dihapus.');
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.cbtExamQuestion.deleteMany({ where: { examId: id } });
      await tx.cbtExam.delete({ where: { id } });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.exam.delete',
        entity: 'cbt_exam',
        entityId: id,
        before: { title: exam.title, subject: exam.subject, status: exam.status },
      });
    });
    return { deleted: true, id };
  }

  async setQuestions(access: Access, id: string, questionIds: string[]) {
    const exam = await this.find(access.schoolId, id);
    if (exam.status !== 'DRAFT') {
      throw new BadRequestException('Soal hanya bisa diubah saat ujian masih draf');
    }
    const unique = [...new Set(questionIds)];
    const found = await this.prisma.cbtQuestion.count({
      where: { schoolId: access.schoolId, id: { in: unique } },
    });
    if (found !== unique.length) throw new NotFoundException('Soal tidak ditemukan');
    await this.prisma.$transaction(async (tx) => {
      await tx.cbtExamQuestion.deleteMany({ where: { examId: id } });
      await tx.cbtExamQuestion.createMany({
        data: unique.map((questionId, i) => ({
          schoolId: access.schoolId,
          examId: id,
          questionId,
          sortOrder: i + 1,
        })),
      });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.exam.questions',
        entity: 'cbt_exam',
        entityId: id,
        after: { questions: unique.length },
      });
    });
    return this.detail(access, id);
  }

  async setStatus(access: Access, id: string, publish: boolean) {
    const exam = await this.find(access.schoolId, id);
    if (publish) {
      if (exam._count.questions === 0) throw new BadRequestException('Ujian belum punya soal');
      if (exam.endsAt <= new Date()) throw new BadRequestException('Waktu selesai sudah lewat');
    } else if (exam._count.attempts > 0) {
      throw new BadRequestException('Ujian sudah dikerjakan siswa dan tidak bisa dijadikan draf');
    }
    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.cbtExam.update({
        where: { id },
        data: { status: publish ? 'PUBLISHED' : 'DRAFT' },
        include: counts,
      });
      await this.audit.logAccess(tx, access, {
        action: publish ? 'cbt.exam.publish' : 'cbt.exam.unpublish',
        entity: 'cbt_exam',
        entityId: id,
      });
      return updated;
    });
    return toView(row);
  }

  async results(access: Access, id: string) {
    const exam = await this.find(access.schoolId, id);
    await this.attempts.finalizeExpired(id);
    const attempts = await this.prisma.$queryRaw<
      {
        student_id: string;
        started_at: Date;
        submitted_at: Date | null;
        deadline_at: Date;
        last_seen_at: Date | null;
        extra_minutes: number;
        violation_count: number;
        locked_at: Date | null;
        score: unknown;
        correct_count: number | null;
        grading_pending: boolean;
        answered_count: number;
        total_questions: number | null;
      }[]
    >`
      SELECT
        a.student_id::text AS student_id,
        a.started_at,
        a.submitted_at,
        a.deadline_at,
        a.last_seen_at,
        a.extra_minutes,
        a.violation_count,
        a.locked_at,
        a.score,
        a.correct_count,
        a.grading_pending,
        (
          SELECT COUNT(*)::int
          FROM jsonb_each(COALESCE(a.answers, '{}'::jsonb)) kv
          WHERE kv.value IS NOT NULL AND kv.value <> 'null'::jsonb
        ) AS answered_count,
        CASE
          WHEN jsonb_typeof(a.layout) = 'array' THEN jsonb_array_length(a.layout)::int
          ELSE NULL
        END AS total_questions
      FROM "cbt_attempts" a
      WHERE a.exam_id = ${id}::uuid`;
    const attemptStudentIds = attempts.map((a) => a.student_id);
    const students = await this.prisma.student.findMany({
      where: {
        schoolId: access.schoolId,
        OR: [
          { enrollments: { some: { status: 'ACTIVE', classroomId: { in: exam.classroomIds } } } },
          ...(attemptStudentIds.length ? [{ id: { in: attemptStudentIds } }] : []),
        ],
      },
      select: {
        id: true,
        name: true,
        nis: true,
        photoUrl: true,
        enrollments: {
          where: { status: 'ACTIVE' },
          select: { classroomId: true, classroom: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
    const byStudent = new Map(attempts.map((a) => [a.student_id, a]));
    const examClassSet = new Set(exam.classroomIds);
    const rows = students.map((s) => {
      const a = byStudent.get(s.id);
      const enrollment =
        s.enrollments.find((en) => examClassSet.has(en.classroomId)) ?? s.enrollments[0];
      const answeredCount = a ? a.answered_count : 0;
      const totalQuestions = a?.total_questions ?? exam._count.questions;
      return {
        student: { id: s.id, name: s.name, nis: s.nis, photoUrl: s.photoUrl },
        classroomId: enrollment?.classroomId ?? null,
        classroom: enrollment?.classroom.name ?? null,
        status: !a
          ? ('NOT_STARTED' as const)
          : a.submitted_at
            ? ('SUBMITTED' as const)
            : ('IN_PROGRESS' as const),
        startedAt: a?.started_at.toISOString() ?? null,
        submittedAt: a?.submitted_at?.toISOString() ?? null,
        deadlineAt: a?.deadline_at.toISOString() ?? null,
        lastSeenAt: a?.last_seen_at?.toISOString() ?? null,
        extraMinutes: a?.extra_minutes ?? 0,
        answeredCount,
        totalQuestions,
        violationCount: a?.violation_count ?? 0,
        locked: Boolean(a?.locked_at),
        score: a?.score !== null && a?.score !== undefined ? Number(a.score) : null,
        correctCount: a?.correct_count ?? null,
        gradingPending: a?.grading_pending ?? false,
      };
    });
    const scores = rows.map((r) => r.score).filter((v): v is number => v !== null);
    return {
      exam: toView(exam, access.has('cbt.exam.manage')),
      summary: {
        participants: rows.length,
        submitted: rows.filter((r) => r.status === 'SUBMITTED').length,
        inProgress: rows.filter((r) => r.status === 'IN_PROGRESS').length,
        gradingPending: rows.filter((r) => r.gradingPending).length,
        average: scores.length
          ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100
          : null,
        highest: scores.length ? Math.max(...scores) : null,
        lowest: scores.length ? Math.min(...scores) : null,
      },
      rows,
    };
  }

  async resetAttempt(access: Access, examId: string, studentId: string) {
    await this.find(access.schoolId, examId);
    const attempt = await this.prisma.cbtAttempt.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (!attempt || attempt.schoolId !== access.schoolId) {
      throw new NotFoundException('Siswa belum mengerjakan ujian ini');
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.cbtAttempt.delete({ where: { id: attempt.id } });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.attempt.reset',
        entity: 'cbt_exam',
        entityId: examId,
        before: {
          studentId,
          score: attempt.score,
          submittedAt: attempt.submittedAt,
          answers: attempt.answers,
        },
      });
    });
    return { ok: true };
  }

  async export(access: Access, id: string): Promise<Buffer> {
    const data = await this.results(access, id);
    const tz = await schoolTimezone(this.prisma, access.schoolId);
    const fmt = new Intl.DateTimeFormat('id-ID', {
      timeZone: tz,
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const STATUS = {
      NOT_STARTED: 'Belum mengerjakan',
      IN_PROGRESS: 'Sedang mengerjakan',
      SUBMITTED: 'Selesai',
    };
    return buildWorkbookBuffer([
      {
        name: 'Hasil ujian',
        columns: [
          { header: 'Nama', key: 'name', width: 28 },
          { header: 'NIS', key: 'nis', width: 14 },
          { header: 'Kelas', key: 'classroom', width: 12 },
          { header: 'Status', key: 'status', width: 18 },
          { header: 'Dikumpulkan', key: 'submittedAt', width: 20 },
          { header: 'Benar', key: 'correct', width: 8 },
          { header: 'Nilai', key: 'score', width: 8, numFmt: '0.00' },
        ],
        rows: data.rows.map((r) => ({
          name: r.student.name,
          nis: r.student.nis,
          classroom: r.classroom ?? '',
          status: STATUS[r.status],
          submittedAt: r.submittedAt ? fmt.format(new Date(r.submittedAt)) : '',
          correct: r.correctCount ?? '',
          score: r.score ?? (r.gradingPending ? 'Menunggu koreksi' : ''),
        })),
      },
    ]);
  }
}
