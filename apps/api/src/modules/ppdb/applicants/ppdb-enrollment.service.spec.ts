import { BadRequestException, ConflictException } from '@nestjs/common';
import { jest } from '@jest/globals';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { PpdbEnrollmentService } from './ppdb-enrollment.service.js';

const ACCESS = {
  schoolId: 'school-1',
  userId: 'user-1',
} as unknown as Access;

describe('PpdbEnrollmentService', () => {
  it('enrolls an accepted applicant and links guardian without invalid isPrimary field', async () => {
    const tx = {
      ppdbApplicant: {
        findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          id: 'app-1',
          schoolId: 'school-1',
          status: 'ACCEPTED',
          convertedStudentId: null,
          nisn: '0012345678',
          fullName: 'Siti Aminah',
          gender: 'FEMALE',
          birthDate: new Date('2010-05-01T00:00:00.000Z'),
          guardianName: 'Ahmad',
          guardianPhone: '08123456789',
          guardianRelation: 'father',
          email: 'ahmad@example.com',
          period: { academicYearId: 'ay-1' },
        }),
        update: jest.fn<() => Promise<unknown>>().mockResolvedValue({}),
      },
      student: {
        findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue(null),
        create: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          id: 'stu-1',
          nis: '2026001',
          name: 'Siti Aminah',
        }),
      },
      guardian: {
        create: jest.fn<() => Promise<unknown>>().mockResolvedValue({ id: 'grd-1' }),
      },
      studentGuardian: {
        create: jest
          .fn<(args: { data: Record<string, unknown> }) => Promise<unknown>>()
          .mockResolvedValue({}),
      },
      classroom: {
        findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({ id: 'cls-1' }),
      },
      enrollment: {
        create: jest.fn<() => Promise<unknown>>().mockResolvedValue({}),
      },
    };
    const prisma = {
      $transaction: jest.fn(async (cb: (t: unknown) => Promise<unknown>) => cb(tx)),
    } as unknown as PrismaService;

    const service = new PpdbEnrollmentService(prisma);
    const res = await service.enrollApplicant(ACCESS, 'app-1', {
      nis: '2026001',
      classroomId: 'cls-1',
    });

    expect(res).toEqual({ studentId: 'stu-1', nis: '2026001', name: 'Siti Aminah' });
    expect(tx.studentGuardian.create).toHaveBeenCalledTimes(1);
    const sgPayload = tx.studentGuardian.create.mock.calls[0]?.[0];
    expect(sgPayload?.data).toEqual({
      schoolId: 'school-1',
      studentId: 'stu-1',
      guardianId: 'grd-1',
      relation: 'FATHER',
    });
    expect(sgPayload?.data).not.toHaveProperty('isPrimary');
    expect(tx.enrollment.create).toHaveBeenCalledTimes(1);
  });

  it('rejects already enrolled or non-accepted applicants', async () => {
    const tx = {
      ppdbApplicant: {
        findFirst: jest
          .fn<() => Promise<unknown>>()
          .mockResolvedValueOnce({
            id: 'app-1',
            status: 'ENROLLED',
            convertedStudentId: 'stu-1',
            period: { academicYearId: 'ay-1' },
          })
          .mockResolvedValueOnce({
            id: 'app-2',
            status: 'SUBMITTED',
            convertedStudentId: null,
            period: { academicYearId: 'ay-1' },
          }),
      },
    };
    const prisma = {
      $transaction: jest.fn(async (cb: (t: unknown) => Promise<unknown>) => cb(tx)),
    } as unknown as PrismaService;

    const service = new PpdbEnrollmentService(prisma);
    await expect(service.enrollApplicant(ACCESS, 'app-1', { nis: '1' })).rejects.toBeInstanceOf(
      ConflictException,
    );
    await expect(service.enrollApplicant(ACCESS, 'app-2', { nis: '2' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
