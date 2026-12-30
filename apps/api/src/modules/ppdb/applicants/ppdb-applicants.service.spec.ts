import { jest } from '@jest/globals';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { NumberSequenceService } from '../../finance/sequences/number-sequence.service.js';
import { PpdbApplicantsService } from './ppdb-applicants.service.js';

describe('PpdbApplicantsService', () => {
  it('generates registration numbers atomically via NumberSequenceService.next', async () => {
    const year = new Date().getFullYear();
    const tx = {
      ppdbApplicant: {
        create: jest.fn<(args: { data: Record<string, unknown> }) => Promise<unknown>>(
          ({ data }) =>
            Promise.resolve({
              ...data,
              id: 'app-1',
              submittedAt: new Date('2026-12-30T00:00:00.000Z'),
              period: { name: 'Gelombang 1' },
              track: null,
              major: null,
            }),
        ),
      },
    };
    const prisma = {
      ppdbPeriod: {
        findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          id: 'period-1',
          name: 'Gelombang 1',
        }),
      },
      $transaction: jest.fn(async (cb: (t: unknown) => Promise<unknown>) => cb(tx)),
    } as unknown as PrismaService;
    const nextMock = jest
      .fn<() => Promise<number>>()
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(42);
    const sequences = {
      next: nextMock,
    } as unknown as NumberSequenceService;

    const service = new PpdbApplicantsService(prisma, sequences);

    const first = await service.createApplicantRecord('school-1', {
      periodId: 'period-1',
      fullName: 'Siswa Pertama',
      gender: 'MALE',
      guardianName: 'Orang Tua 1',
    });
    const second = await service.createApplicantRecord('school-1', {
      periodId: 'period-1',
      fullName: 'Siswa Kedua',
      gender: 'FEMALE',
      guardianName: 'Orang Tua 2',
    });

    expect(nextMock).toHaveBeenNthCalledWith(1, tx, 'school-1', 'ppdb_applicant', String(year));
    expect(nextMock).toHaveBeenNthCalledWith(2, tx, 'school-1', 'ppdb_applicant', String(year));
    expect(first.registrationNo).toBe(`PPDB-${year}-0001`);
    expect(second.registrationNo).toBe(`PPDB-${year}-0042`);
  });
});
