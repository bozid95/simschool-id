import { jest } from '@jest/globals';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import type { AuditService } from '../../audit/logs/audit.service.js';
import { PromotionService } from './promotion.service.js';

const ACCESS = {
  schoolId: 'school-1',
  userId: 'user-1',
} as unknown as Access;

describe('PromotionService.bulkPromote', () => {
  it('closes old ACTIVE enrollment in source academic year as ENDED when promoting to a new year', async () => {
    const tx = {
      classroom: {
        findFirst: jest
          .fn<() => Promise<unknown>>()
          .mockResolvedValueOnce({
            id: 'cls-10a',
            name: 'X-A',
            academicYearId: 'ay-2025',
            majorId: null,
            academicYear: { startDate: new Date('2025-07-01T00:00:00.000Z') },
            gradeLevel: { name: 'Kelas X', order: 1 },
          })
          .mockResolvedValueOnce({
            id: 'cls-11a',
            name: 'XI-A',
            academicYearId: 'ay-2026',
            majorId: null,
            academicYear: { startDate: new Date('2026-07-01T00:00:00.000Z') },
            gradeLevel: { name: 'Kelas XI', order: 2 },
          }),
      },
      enrollment: {
        findMany: jest
          .fn<() => Promise<unknown>>()
          .mockResolvedValueOnce([
            {
              id: 'enr-old-1',
              studentId: 'stu-1',
              startDate: new Date('2025-07-15T00:00:00.000Z'),
            },
          ])
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce([]),
        update: jest.fn<() => Promise<unknown>>().mockResolvedValue({}),
        updateMany: jest.fn<() => Promise<unknown>>().mockResolvedValue({ count: 1 }),
        create: jest.fn<() => Promise<unknown>>().mockResolvedValue({ id: 'enr-new-1' }),
      },
    };
    const prisma = {
      $transaction: jest.fn(async (cb: (t: unknown) => Promise<unknown>) => cb(tx)),
    } as unknown as PrismaService;
    const audit = { logAccess: jest.fn<() => Promise<void>>() } as unknown as AuditService;

    const service = new PromotionService(prisma, audit);
    const res = await service.bulkPromote(ACCESS, {
      mode: 'PROMOTE',
      sourceClassroomId: 'cls-10a',
      targetClassroomId: 'cls-11a',
      studentIds: ['stu-1'],
      startDate: '2026-07-15',
    });

    expect(res).toEqual({ mode: 'PROMOTE', processedCount: 1, skippedCount: 0 });
    expect(tx.enrollment.updateMany).toHaveBeenCalledWith({
      where: {
        schoolId: 'school-1',
        studentId: 'stu-1',
        academicYearId: 'ay-2025',
        status: 'ACTIVE',
      },
      data: {
        status: 'ENDED',
        endDate: new Date('2026-07-14T00:00:00.000Z'),
      },
    });
    expect(tx.enrollment.create).toHaveBeenCalledWith({
      data: {
        schoolId: 'school-1',
        studentId: 'stu-1',
        academicYearId: 'ay-2026',
        classroomId: 'cls-11a',
        startDate: new Date('2026-07-15T00:00:00.000Z'),
      },
    });
  });

  it('uses MOVED without ENDED in TRANSFER mode within the same academic year', async () => {
    const tx = {
      classroom: {
        findFirst: jest
          .fn<() => Promise<unknown>>()
          .mockResolvedValueOnce({
            id: 'cls-10a',
            name: 'X-A',
            academicYearId: 'ay-2026',
            majorId: null,
            academicYear: { startDate: new Date('2026-07-01T00:00:00.000Z') },
            gradeLevel: { name: 'Kelas X', order: 1 },
          })
          .mockResolvedValueOnce({
            id: 'cls-10b',
            name: 'X-B',
            academicYearId: 'ay-2026',
            majorId: null,
            academicYear: { startDate: new Date('2026-07-01T00:00:00.000Z') },
            gradeLevel: { name: 'Kelas X', order: 1 },
          }),
      },
      enrollment: {
        findMany: jest
          .fn<() => Promise<unknown>>()
          .mockResolvedValueOnce([
            {
              id: 'enr-old-1',
              studentId: 'stu-1',
              startDate: new Date('2026-07-15T00:00:00.000Z'),
            },
          ])
          .mockResolvedValueOnce([
            {
              id: 'enr-old-1',
              studentId: 'stu-1',
              classroomId: 'cls-10a',
              startDate: new Date('2026-07-15T00:00:00.000Z'),
            },
          ]),
        update: jest.fn<() => Promise<unknown>>().mockResolvedValue({}),
        updateMany: jest.fn<() => Promise<unknown>>(),
        create: jest.fn<() => Promise<unknown>>().mockResolvedValue({ id: 'enr-new-1' }),
      },
    };
    const prisma = {
      $transaction: jest.fn(async (cb: (t: unknown) => Promise<unknown>) => cb(tx)),
    } as unknown as PrismaService;
    const audit = { logAccess: jest.fn<() => Promise<void>>() } as unknown as AuditService;

    const service = new PromotionService(prisma, audit);
    const res = await service.bulkPromote(ACCESS, {
      mode: 'TRANSFER',
      sourceClassroomId: 'cls-10a',
      targetClassroomId: 'cls-10b',
      studentIds: ['stu-1'],
      startDate: '2026-08-01',
    });

    expect(res).toEqual({ mode: 'TRANSFER', processedCount: 1, skippedCount: 0 });
    expect(tx.enrollment.update).toHaveBeenCalledWith({
      where: { id: 'enr-old-1' },
      data: { status: 'MOVED', endDate: new Date('2026-07-31T00:00:00.000Z') },
    });
    expect(tx.enrollment.updateMany).not.toHaveBeenCalled();
  });
});
