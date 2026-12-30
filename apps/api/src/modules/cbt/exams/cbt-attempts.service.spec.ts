import 'reflect-metadata';
import { ForbiddenException } from '@nestjs/common';
import { jest } from '@jest/globals';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { ExtendAttemptDto } from '../shared/dto/cbt.dto.js';
import { CbtAttemptsService } from './cbt-attempts.service.js';

function makeAttemptRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'att-1',
    schoolId: 'school-1',
    examId: 'exam-1',
    studentId: 'stu-1',
    startedAt: new Date(Date.now() - 60 * 60_000),
    deadlineAt: new Date(Date.now() + 30 * 60_000),
    submittedAt: null,
    layout: [{ questionId: 'q-1', optionOrder: [0, 1] }],
    answers: {},
    score: null,
    correctCount: null,
    itemScores: null,
    gradingPending: false,
    audioPlays: {},
    flagged: [],
    activeSessionId: 'sess-1',
    lockedAt: null,
    violationCount: 0,
    violationLogs: [],
    lastSeenAt: new Date(),
    extraMinutes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeExamRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'exam-1',
    schoolId: 'school-1',
    title: 'Ujian Matematika',
    subject: 'Matematika',
    status: 'PUBLISHED',
    classroomIds: ['cls-1'],
    startsAt: new Date(Date.now() - 60 * 60_000),
    endsAt: new Date(Date.now() + 60 * 60_000),
    durationMinutes: 60,
    shuffleQuestions: false,
    shuffleOptions: false,
    showScore: true,
    partialCredit: false,
    requireToken: false,
    examToken: null,
    singleDevice: true,
    maxViolations: 3,
    ...overrides,
  };
}

function makePrisma(examRow: ReturnType<typeof makeExamRow>, attemptRow: ReturnType<typeof makeAttemptRow>) {
  let currentAttempt = { ...attemptRow };
  return {
    student: {
      findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({
        enrollments: [{ classroomId: 'cls-1' }],
      }),
      findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue({
        name: 'Ani',
        nis: '1001',
        enrollments: [{ classroom: { name: 'X-A' } }],
      }),
    },
    cbtExam: {
      findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(examRow),
      findUniqueOrThrow: jest.fn<() => Promise<unknown>>().mockResolvedValue(examRow),
    },
    cbtAttempt: {
      findUnique: jest
        .fn<() => Promise<unknown>>()
        .mockImplementation(() => Promise.resolve(currentAttempt)),
      findUniqueOrThrow: jest
        .fn<() => Promise<unknown>>()
        .mockImplementation(() => Promise.resolve(currentAttempt)),
      update: jest.fn<() => Promise<unknown>>(),
      updateMany: jest
        .fn<(args: { data: Record<string, unknown> }) => Promise<unknown>>()
        .mockImplementation(({ data }) => {
          currentAttempt = { ...currentAttempt, ...data };
          return Promise.resolve({ count: 1 });
        }),
    },
    cbtQuestion: {
      findMany: jest.fn<() => Promise<unknown>>().mockResolvedValue([
        {
          id: 'q-1',
          type: 'SINGLE',
          prompt: '1+1?',
          content: { options: ['1', '2'] },
          answerKey: { correct: 1 },
          points: 1,
        },
      ]),
    },
  } as unknown as PrismaService;
}

describe('CbtAttemptsService security invariants', () => {
  it('finalizes an expired unsubmitted attempt on start() without returning questions', async () => {
    const exam = makeExamRow({ singleDevice: false });
    const expired = makeAttemptRow({
      deadlineAt: new Date(Date.now() - 10_000),
      activeSessionId: null,
    });
    const prisma = makePrisma(exam, expired);
    const updateMock = jest.spyOn(prisma.cbtAttempt, 'update');
    const service = new CbtAttemptsService(prisma);

    const view = await service.start('school-1', 'stu-1', 'exam-1', 'sess-1');

    expect(view.submittedAt).toBeTruthy();
    expect(view.questions).toEqual([]);
    expect(view.answers).toEqual({});
    expect(updateMock).not.toHaveBeenCalled();
  });

  it('rejects submit() when attempt is locked', async () => {
    const exam = makeExamRow();
    const locked = makeAttemptRow({ lockedAt: new Date() });
    const prisma = makePrisma(exam, locked);
    const updateManyMock = jest.spyOn(prisma.cbtAttempt, 'updateMany');
    const service = new CbtAttemptsService(prisma);

    await expect(service.submit('school-1', 'stu-1', 'exam-1', 'sess-1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(updateManyMock).not.toHaveBeenCalled();
  });

  it('rejects submit() from a different session when singleDevice is enabled', async () => {
    const exam = makeExamRow({ singleDevice: true });
    const attempt = makeAttemptRow({ activeSessionId: 'sess-1' });
    const prisma = makePrisma(exam, attempt);
    const updateManyMock = jest.spyOn(prisma.cbtAttempt, 'updateMany');
    const service = new CbtAttemptsService(prisma);

    await expect(
      service.submit('school-1', 'stu-1', 'exam-1', 'sess-other'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(updateManyMock).not.toHaveBeenCalled();

    const submitted = await service.submit('school-1', 'stu-1', 'exam-1', 'sess-1');
    expect(submitted.submittedAt).toBeTruthy();
  });
});

describe('ExtendAttemptDto', () => {
  it('allows up to 180 minutes and rejects 181 minutes', async () => {
    const ok = plainToInstance(ExtendAttemptDto, { minutes: 180 });
    expect(await validate(ok)).toHaveLength(0);

    const tooHigh = plainToInstance(ExtendAttemptDto, { minutes: 181 });
    expect(await validate(tooHigh)).not.toHaveLength(0);
  });
});
