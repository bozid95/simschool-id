import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { choiceCount, readContent } from '../questions/cbt-question-types.js';
import {
  type Answers,
  type AnswerValue,
  publicQuestion,
  sanitizeAnswer,
  scoreAttempt,
} from '../grading/cbt-scoring.js';
import { buildLayout, examPhase, type LayoutItem } from '../shared/cbt-shared.js';

type AttemptRow = Prisma.CbtAttemptGetPayload<object>;
type ExamRow = Prisma.CbtExamGetPayload<object>;

const GRACE_PERIOD_MS = 15_000;
const SINGLE_DEVICE_MSG =
  'Ujian sedang aktif di perangkat lain. Hubungi pengawas untuk membuka kunci login.';
const LOCKED_MSG = 'Ujian terkunci karena melebihi batas pelanggaran. Hubungi pengawas.';

@Injectable()
export class CbtAttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  async finalize(attempt: AttemptRow, at = new Date()): Promise<AttemptRow> {
    if (attempt.submittedAt) return attempt;
    const layout = attempt.layout as unknown as LayoutItem[];
    const [questions, exam] = await Promise.all([
      this.prisma.cbtQuestion.findMany({
        where: { id: { in: layout.map((l) => l.questionId) } },
        select: { id: true, type: true, content: true, answerKey: true, points: true },
      }),
      this.prisma.cbtExam.findUniqueOrThrow({
        where: { id: attempt.examId },
        select: { partialCredit: true },
      }),
    ]);
    const result = scoreAttempt(
      layout,
      (attempt.answers ?? {}) as Answers,
      questions,
      exam.partialCredit,
    );
    const submittedAt = at > attempt.deadlineAt ? attempt.deadlineAt : at;
    await this.prisma.cbtAttempt.updateMany({
      where: { id: attempt.id, submittedAt: null },
      data: {
        submittedAt,
        score: result.score === null ? null : new Prisma.Decimal(result.score.toFixed(2)),
        correctCount: result.correct,
        itemScores: result.itemScores,
        gradingPending: result.pending,
      },
    });
    return this.prisma.cbtAttempt.findUniqueOrThrow({ where: { id: attempt.id } });
  }

  async finalizeExpired(examId: string) {
    const now = new Date();
    const expired = await this.prisma.cbtAttempt.findMany({
      where: { examId, submittedAt: null, deadlineAt: { lte: now } },
    });
    if (!expired.length) return;
    const exam = await this.prisma.cbtExam.findUnique({
      where: { id: examId },
      select: { partialCredit: true },
    });
    if (!exam) return;
    const questionIds = new Set<string>();
    for (const a of expired) {
      const layout = a.layout as unknown as LayoutItem[];
      for (const l of layout) questionIds.add(l.questionId);
    }
    const questions = await this.prisma.cbtQuestion.findMany({
      where: { id: { in: [...questionIds] } },
      select: { id: true, type: true, content: true, answerKey: true, points: true },
    });
    for (const a of expired) {
      const layout = a.layout as unknown as LayoutItem[];
      const result = scoreAttempt(
        layout,
        (a.answers ?? {}) as Answers,
        questions,
        exam.partialCredit,
      );
      await this.prisma.cbtAttempt.updateMany({
        where: { id: a.id, submittedAt: null },
        data: {
          submittedAt: a.deadlineAt,
          score: result.score === null ? null : new Prisma.Decimal(result.score.toFixed(2)),
          correctCount: result.correct,
          itemScores: result.itemScores,
          gradingPending: result.pending,
        },
      });
    }
  }

  private async studentClassroom(schoolId: string, studentId: string) {
    const s = await this.prisma.student.findFirst({
      where: { id: studentId, schoolId, status: 'ACTIVE' },
      select: {
        enrollments: {
          where: { status: 'ACTIVE', academicYear: { isActive: true } },
          select: { classroomId: true },
          take: 1,
        },
      },
    });
    return s?.enrollments[0]?.classroomId ?? null;
  }

  async portalList(schoolId: string, studentId: string) {
    const classroomId = await this.studentClassroom(schoolId, studentId);
    if (!classroomId) return [];
    const exams = await this.prisma.cbtExam.findMany({
      where: { schoolId, status: 'PUBLISHED', classroomIds: { has: classroomId } },
      include: {
        attempts: { where: { studentId } },
        _count: { select: { questions: true } },
      },
      orderBy: [{ startsAt: 'desc' }, { id: 'desc' }],
      take: 30,
    });
    const out = [];
    for (const e of exams) {
      let attempt = e.attempts[0] ?? null;
      if (attempt && !attempt.submittedAt && attempt.deadlineAt <= new Date()) {
        attempt = await this.finalize(attempt);
      }
      out.push({
        id: e.id,
        title: e.title,
        subject: e.subject,
        startsAt: e.startsAt.toISOString(),
        endsAt: e.endsAt.toISOString(),
        durationMinutes: e.durationMinutes,
        questionCount: e._count.questions,
        requireToken: e.requireToken,
        phase: examPhase(e),
        attempt: attempt
          ? {
              status: attempt.submittedAt ? ('SUBMITTED' as const) : ('IN_PROGRESS' as const),
              deadlineAt: attempt.deadlineAt.toISOString(),
              submittedAt: attempt.submittedAt?.toISOString() ?? null,
              score: e.showScore && attempt.score !== null ? Number(attempt.score) : null,
              correctCount: e.showScore ? attempt.correctCount : null,
              gradingPending: attempt.gradingPending,
            }
          : null,
      });
    }
    return out;
  }

  private async eligibleExam(schoolId: string, studentId: string, examId: string) {
    const classroomId = await this.studentClassroom(schoolId, studentId);
    const exam = classroomId
      ? await this.prisma.cbtExam.findFirst({
          where: { id: examId, schoolId, status: 'PUBLISHED', classroomIds: { has: classroomId } },
        })
      : null;
    if (!exam) throw new NotFoundException('Ujian tidak ditemukan');
    return exam;
  }

  private assertSingleDevice(exam: ExamRow, attempt: AttemptRow, sessionId?: string) {
    if (
      exam.singleDevice &&
      attempt.activeSessionId &&
      sessionId &&
      attempt.activeSessionId !== sessionId
    ) {
      throw new ForbiddenException(SINGLE_DEVICE_MSG);
    }
  }

  private async touchSession(exam: ExamRow, attempt: AttemptRow, sessionId?: string) {
    if (attempt.submittedAt) return attempt;
    this.assertSingleDevice(exam, attempt, sessionId);
    const bindSession = exam.singleDevice && !attempt.activeSessionId && Boolean(sessionId);
    return this.prisma.cbtAttempt.update({
      where: { id: attempt.id },
      data: {
        lastSeenAt: new Date(),
        ...(bindSession ? { activeSessionId: sessionId } : {}),
      },
    });
  }

  async start(
    schoolId: string,
    studentId: string,
    examId: string,
    sessionId?: string,
    token?: string,
  ) {
    const exam = await this.eligibleExam(schoolId, studentId, examId);
    const existing = await this.prisma.cbtAttempt.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (existing) {
      let attempt = existing;
      if (!attempt.submittedAt && attempt.deadlineAt <= new Date()) {
        attempt = await this.finalize(attempt);
      } else if (!attempt.submittedAt) {
        attempt = await this.touchSession(exam, attempt, sessionId);
      }
      return this.view(attempt);
    }
    if (examPhase(exam) !== 'OPEN') throw new BadRequestException('Ujian tidak sedang dibuka');
    if (exam.requireToken) {
      const supplied = (token ?? '').trim().toUpperCase();
      if (!exam.examToken || supplied !== exam.examToken.trim().toUpperCase()) {
        throw new BadRequestException('Token ujian tidak valid');
      }
    }
    const questions = await this.prisma.cbtExamQuestion.findMany({
      where: { examId },
      orderBy: { sortOrder: 'asc' },
      select: { questionId: true, question: { select: { type: true, content: true } } },
    });
    if (!questions.length) throw new BadRequestException('Ujian belum punya soal');
    const layout = buildLayout(
      questions.map((q) => ({
        questionId: q.questionId,
        optionCount: choiceCount(q.question.type, readContent(q.question.content)),
        shuffle:
          q.question.type === 'MATCHING'
            ? ('always' as const)
            : q.question.type === 'TRUE_FALSE'
              ? ('never' as const)
              : ('exam' as const),
      })),
      exam.shuffleQuestions,
      exam.shuffleOptions,
    );
    const now = new Date();
    const byDuration = new Date(now.getTime() + exam.durationMinutes * 60_000);
    try {
      const created = await this.prisma.cbtAttempt.create({
        data: {
          schoolId,
          examId,
          studentId,
          startedAt: now,
          deadlineAt: byDuration < exam.endsAt ? byDuration : exam.endsAt,
          layout,
          activeSessionId: exam.singleDevice ? (sessionId ?? null) : null,
          lastSeenAt: now,
        },
      });
      return this.view(created);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        const again = await this.prisma.cbtAttempt.findUniqueOrThrow({
          where: { examId_studentId: { examId, studentId } },
        });
        let attempt = again;
        if (!attempt.submittedAt && attempt.deadlineAt <= new Date()) {
          attempt = await this.finalize(attempt);
        } else if (!attempt.submittedAt) {
          attempt = await this.touchSession(exam, attempt, sessionId);
        }
        return this.view(attempt);
      }
      throw e;
    }
  }

  private async findAttemptWithExam(schoolId: string, studentId: string, examId: string) {
    const exam = await this.eligibleExam(schoolId, studentId, examId);
    const attempt = await this.prisma.cbtAttempt.findUnique({
      where: { examId_studentId: { examId, studentId } },
    });
    if (!attempt) throw new NotFoundException('Ujian belum dimulai');
    return { exam, attempt };
  }

  async get(schoolId: string, studentId: string, examId: string, sessionId?: string) {
    const { exam, attempt: found } = await this.findAttemptWithExam(schoolId, studentId, examId);
    let attempt = found;
    if (!attempt.submittedAt && attempt.deadlineAt <= new Date()) {
      attempt = await this.finalize(attempt);
    } else if (!attempt.submittedAt) {
      attempt = await this.touchSession(exam, attempt, sessionId);
    }
    return this.view(attempt);
  }

  async saveAnswers(
    schoolId: string,
    studentId: string,
    examId: string,
    dto: { answers?: Record<string, unknown>; flagged?: string[] },
    sessionId?: string,
  ) {
    const { exam, attempt } = await this.findAttemptWithExam(schoolId, studentId, examId);
    if (attempt.submittedAt) throw new ConflictException('Ujian sudah dikumpulkan');
    if (attempt.lockedAt) throw new ForbiddenException(LOCKED_MSG);
    this.assertSingleDevice(exam, attempt, sessionId);
    if (attempt.deadlineAt.getTime() + GRACE_PERIOD_MS < Date.now()) {
      await this.finalize(attempt);
      throw new ConflictException('Waktu ujian sudah habis. Jawaban terakhir sudah dinilai.');
    }
    const layout = attempt.layout as unknown as LayoutItem[];
    const allowed = new Map(layout.map((l) => [l.questionId, l.optionOrder.length]));
    const rawAnswers = dto.answers ?? {};
    const ids = Object.keys(rawAnswers);
    if (ids.some((id) => !allowed.has(id))) {
      throw new BadRequestException('Soal tidak ada di ujian ini');
    }
    const patch: Record<string, AnswerValue> = {};
    const removals: string[] = [];
    if (ids.length > 0) {
      const rows = await this.prisma.cbtQuestion.findMany({
        where: { id: { in: ids } },
        select: { id: true, type: true, content: true },
      });
      const byId = new Map(rows.map((r) => [r.id, r]));
      for (const [questionId, value] of Object.entries(rawAnswers)) {
        const q = byId.get(questionId);
        const clean =
          value === null || !q
            ? null
            : sanitizeAnswer(q.type, readContent(q.content), allowed.get(questionId) ?? 0, value);
        if (clean === null) removals.push(questionId);
        else patch[questionId] = clean;
      }
    }
    let cleanFlagged: string[] | undefined;
    if (dto.flagged !== undefined) {
      cleanFlagged = [...new Set(dto.flagged)].filter((id) => allowed.has(id));
    }
    const patchJson = JSON.stringify(patch);
    const flaggedSql =
      cleanFlagged !== undefined
        ? Prisma.sql`"flagged" = ${JSON.stringify(cleanFlagged)}::jsonb,`
        : Prisma.empty;
    const affected = await this.prisma.$executeRaw`
      UPDATE "cbt_attempts"
      SET
        "answers" = (COALESCE("answers", '{}'::jsonb) - ${removals}::text[]) || ${patchJson}::jsonb,
        ${flaggedSql}
        "last_seen_at" = NOW(),
        "updated_at" = NOW()
      WHERE "id" = ${attempt.id}::uuid
        AND "submitted_at" IS NULL
        AND "locked_at" IS NULL
        AND "deadline_at" + interval '15 seconds' >= NOW()
    `;
    if (!affected) throw new ConflictException('Waktu ujian sudah habis');
    return { saved: Object.keys(patch).length, savedAt: new Date().toISOString() };
  }

  async recordViolation(
    schoolId: string,
    studentId: string,
    examId: string,
    dto: { type: string; detail?: string },
    sessionId?: string,
  ) {
    const { exam, attempt } = await this.findAttemptWithExam(schoolId, studentId, examId);
    if (attempt.submittedAt) {
      return {
        violationCount: attempt.violationCount,
        maxViolations: exam.maxViolations,
        locked: Boolean(attempt.lockedAt),
      };
    }
    this.assertSingleDevice(exam, attempt, sessionId);
    const entry = {
      type: dto.type.slice(0, 50),
      detail: dto.detail ? dto.detail.slice(0, 200) : null,
      at: new Date().toISOString(),
    };
    const rows = await this.prisma.$queryRaw<{ violationCount: number; lockedAt: Date | null }[]>`
      UPDATE "cbt_attempts"
      SET
        "violation_count" = "violation_count" + 1,
        "violation_logs" = CASE
          WHEN jsonb_array_length(COALESCE("violation_logs", '[]'::jsonb)) >= 50
            THEN (COALESCE("violation_logs", '[]'::jsonb) - 0) || ${JSON.stringify([entry])}::jsonb
          ELSE COALESCE("violation_logs", '[]'::jsonb) || ${JSON.stringify([entry])}::jsonb
        END,
        "locked_at" = CASE
          WHEN ${exam.maxViolations} > 0 AND "violation_count" + 1 >= ${exam.maxViolations}
            THEN COALESCE("locked_at", NOW())
          ELSE "locked_at"
        END,
        "last_seen_at" = NOW(),
        "updated_at" = NOW()
      WHERE "id" = ${attempt.id}::uuid AND "submitted_at" IS NULL
      RETURNING "violation_count" AS "violationCount", "locked_at" AS "lockedAt"
    `;
    const row = rows[0];
    return {
      violationCount: row ? row.violationCount : attempt.violationCount,
      maxViolations: exam.maxViolations,
      locked: Boolean(row ? row.lockedAt : attempt.lockedAt),
    };
  }

  async submit(schoolId: string, studentId: string, examId: string, sessionId?: string) {
    const { exam, attempt } = await this.findAttemptWithExam(schoolId, studentId, examId);
    if (attempt.submittedAt) return this.view(attempt);
    if (attempt.lockedAt) throw new ForbiddenException(LOCKED_MSG);
    this.assertSingleDevice(exam, attempt, sessionId);
    return this.view(await this.finalize(attempt));
  }

  private async view(attempt: AttemptRow) {
    const [exam, student] = await Promise.all([
      this.prisma.cbtExam.findUniqueOrThrow({
        where: { id: attempt.examId },
        select: {
          title: true,
          subject: true,
          showScore: true,
          singleDevice: true,
          maxViolations: true,
        },
      }),
      this.prisma.student.findUnique({
        where: { id: attempt.studentId },
        select: {
          name: true,
          nis: true,
          enrollments: {
            where: { status: 'ACTIVE', academicYear: { isActive: true } },
            select: { classroom: { select: { name: true } } },
            take: 1,
          },
        },
      }),
    ]);
    const layout = attempt.layout as unknown as LayoutItem[];
    const base = {
      examId: attempt.examId,
      title: exam.title,
      subject: exam.subject,
      student: student
        ? {
            name: student.name,
            nis: student.nis,
            classroom: student.enrollments[0]?.classroom.name ?? null,
          }
        : null,
      startedAt: attempt.startedAt.toISOString(),
      deadlineAt: attempt.deadlineAt.toISOString(),
      serverNow: new Date().toISOString(),
      submittedAt: attempt.submittedAt?.toISOString() ?? null,
      questionCount: layout.length,
      flagged: Array.isArray(attempt.flagged) ? (attempt.flagged as string[]) : [],
      singleDevice: exam.singleDevice,
      maxViolations: exam.maxViolations,
      violationCount: attempt.violationCount,
      locked: Boolean(attempt.lockedAt),
      extraMinutes: attempt.extraMinutes,
    };
    if (attempt.submittedAt) {
      return {
        ...base,
        score: exam.showScore && attempt.score !== null ? Number(attempt.score) : null,
        correctCount: exam.showScore ? attempt.correctCount : null,
        gradingPending: attempt.gradingPending,
        questions: [],
        answers: {},
      };
    }
    const rows = await this.prisma.cbtQuestion.findMany({
      where: { id: { in: layout.map((l) => l.questionId) } },
      select: { id: true, type: true, prompt: true, content: true },
    });
    const byId = new Map(rows.map((r) => [r.id, r]));
    return {
      ...base,
      score: null,
      correctCount: null,
      gradingPending: false,
      answers: (attempt.answers ?? {}) as Answers,
      questions: layout.flatMap((l, i) => {
        const q = byId.get(l.questionId);
        if (!q) return [];
        return [
          {
            id: q.id,
            number: i + 1,
            prompt: q.prompt,
            ...publicQuestion(
              q,
              l.optionOrder,
              (mediaId) => `/api/portal/exams/${attempt.examId}/media/${mediaId}`,
              (attempt.audioPlays ?? {}) as Record<string, number>,
            ),
          },
        ];
      }),
    };
  }
}
