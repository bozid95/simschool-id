import { BadRequestException, NotFoundException } from '@nestjs/common';
import { jest } from '@jest/globals';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { LetterheadService } from '../../system/letterhead/letterhead.service.js';
import type { PpdbApplicantsService } from '../applicants/ppdb-applicants.service.js';
import type { PpdbDocumentsService } from '../applicants/ppdb-documents.service.js';
import { PpdbPublicService } from './ppdb-public.service.js';

function makeSchoolPrisma(periodOverrides: Record<string, unknown> = {}, applicantRow?: unknown) {
  return {
    school: {
      findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue({
        id: 'school-1',
        name: 'SMK Nusantara',
        slug: 'smk-nusantara',
        logoUrl: null,
        primaryColor: '#000',
        accentColor: '#111',
        timezone: 'Asia/Jakarta',
        institutionType: 'smk',
      }),
    },
    schoolSubscription: {
      findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({ id: 'sub-1' }),
    },
    schoolModule: {
      findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue({ enabled: true }),
    },
    ppdbPeriod: {
      findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({
        id: 'period-1',
        registrationStart: new Date('2020-01-01T00:00:00.000Z'),
        registrationEnd: new Date('2099-12-31T00:00:00.000Z'),
        capacity: null,
        _count: { applicants: 0 },
        ...periodOverrides,
      }),
    },
    ppdbApplicant: {
      findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue(applicantRow ?? null),
    },
  } as unknown as PrismaService;
}

describe('PpdbPublicService', () => {
  const dto = {
    periodId: 'period-1',
    fullName: 'Budi',
    gender: 'MALE' as const,
    guardianName: 'Wali Budi',
  };

  it('rejects public registration outside registrationStart..registrationEnd', async () => {
    const expiredPrisma = makeSchoolPrisma({
      registrationStart: new Date('2020-01-01T00:00:00.000Z'),
      registrationEnd: new Date('2020-02-01T00:00:00.000Z'),
    });
    const futurePrisma = makeSchoolPrisma({
      registrationStart: new Date('2099-01-01T00:00:00.000Z'),
      registrationEnd: new Date('2099-02-01T00:00:00.000Z'),
    });
    const applicants = {
      createApplicantRecord: jest.fn(),
    } as unknown as PpdbApplicantsService;

    const createMock = jest.spyOn(applicants, 'createApplicantRecord');
    await expect(
      new PpdbPublicService(
        expiredPrisma,
        applicants,
        {} as PpdbDocumentsService,
        {} as LetterheadService,
      ).submitPublicApplication('smk-nusantara', dto),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      new PpdbPublicService(
        futurePrisma,
        applicants,
        {} as PpdbDocumentsService,
        {} as LetterheadService,
      ).submitPublicApplication('smk-nusantara', dto),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(createMock).not.toHaveBeenCalled();
  });

  it('rejects public registration when period capacity is full', async () => {
    const fullPrisma = makeSchoolPrisma({
      capacity: 50,
      _count: { applicants: 50 },
    });
    const createMock = jest.fn();
    const applicants = {
      createApplicantRecord: createMock,
    } as unknown as PpdbApplicantsService;

    const service = new PpdbPublicService(
      fullPrisma,
      applicants,
      {} as PpdbDocumentsService,
      {} as LetterheadService,
    );

    await expect(service.submitPublicApplication('smk-nusantara', dto)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(createMock).not.toHaveBeenCalled();
  });

  it('uses constant-time accessCodeMatches in checkPublicStatus', async () => {
    const prisma = makeSchoolPrisma(
      {},
      {
        registrationNo: 'PPDB-2026-0001',
        accessCode: 'ABC123',
        fullName: 'Budi',
        nisn: null,
        gender: 'MALE',
        previousSchool: null,
        guardianName: 'Wali Budi',
        status: 'SUBMITTED',
        statusNote: null,
        score: null,
        documents: [],
        submittedAt: new Date('2026-12-30T00:00:00.000Z'),
        period: { name: 'Gelombang 1', announcementDate: null },
        track: null,
        major: null,
      },
    );
    const service = new PpdbPublicService(
      prisma,
      {} as PpdbApplicantsService,
      {} as PpdbDocumentsService,
      {} as LetterheadService,
    );

    await expect(
      service.checkPublicStatus('smk-nusantara', {
        registrationNo: 'PPDB-2026-0001',
        accessCode: 'ABC12',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    await expect(
      service.checkPublicStatus('smk-nusantara', {
        registrationNo: 'PPDB-2026-0001',
        accessCode: 'XYZ999',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    const res = await service.checkPublicStatus('smk-nusantara', {
      registrationNo: 'ppdb-2026-0001',
      accessCode: ' abc123 ',
    });
    expect(res.registrationNo).toBe('PPDB-2026-0001');
  });
});
