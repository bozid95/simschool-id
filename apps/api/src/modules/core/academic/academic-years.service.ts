import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AcademicYear, Term } from '../../../generated/prisma/client.js';
import {
  paginated,
  toPrismaPage,
  type PageParams,
  type Paginated,
} from '../../../common/pagination/pagination.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import type {
  CreateAcademicYearDto,
  CreateTermDto,
  UpdateAcademicYearDto,
  UpdateTermDto,
} from './dto/academic-year.dto.js';
import { parseYmd, ymd } from '../../../common/utils/dates.js';

export interface TermView {
  id: string;
  academicYearId: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface AcademicYearView {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  terms?: TermView[];
}

const termView = (t: Term): TermView => ({
  id: t.id,
  academicYearId: t.academicYearId,
  name: t.name,
  startDate: ymd(t.startDate),
  endDate: ymd(t.endDate),
  isActive: t.isActive,
});

const yearView = (y: AcademicYear & { terms?: Term[] }): AcademicYearView => ({
  id: y.id,
  name: y.name,
  startDate: ymd(y.startDate),
  endDate: ymd(y.endDate),
  isActive: y.isActive,
  ...(y.terms ? { terms: y.terms.map(termView) } : {}),
});

function assertRange(start: string, end: string, label: string): void {
  if (start >= end) {
    throw new BadRequestException({
      code: 'INVALID_DATE_RANGE',
      message: `Tanggal mulai ${label} harus sebelum tanggal selesai`,
    });
  }
}

@Injectable()
export class AcademicYearsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(access: Access, q: PageParams): Promise<Paginated<AcademicYearView>> {
    const where = { schoolId: access.schoolId };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.academicYear.findMany({
        where,
        include: { terms: { orderBy: { startDate: 'asc' } } },
        orderBy: { startDate: 'desc' },
        ...toPrismaPage(q),
      }),
      this.prisma.academicYear.count({ where }),
    ]);
    return paginated(rows.map(yearView), total, q);
  }

  create(access: Access, dto: CreateAcademicYearDto): Promise<AcademicYearView> {
    assertRange(dto.startDate, dto.endDate, 'tahun ajaran');
    return this.prisma.$transaction(async (tx) => {
      const created = await tx.academicYear.create({
        data: {
          schoolId: access.schoolId,
          name: dto.name,
          startDate: parseYmd(dto.startDate),
          endDate: parseYmd(dto.endDate),
        },
      });
      const view = yearView(created);
      await this.audit.logAccess(tx, access, {
        action: 'core.academic_year.create',
        entity: 'academic_year',
        entityId: created.id,
        after: view,
      });
      return { ...view, terms: [] };
    });
  }

  update(access: Access, id: string, dto: UpdateAcademicYearDto): Promise<AcademicYearView> {
    return this.prisma.$transaction(async (tx) => {
      const current = await this.findYear(tx, access, id);
      const startDate = dto.startDate ?? ymd(current.startDate);
      const endDate = dto.endDate ?? ymd(current.endDate);
      assertRange(startDate, endDate, 'tahun ajaran');
      const outOfRangeTerm = await tx.term.findFirst({
        where: {
          schoolId: access.schoolId,
          academicYearId: id,
          OR: [{ startDate: { lt: parseYmd(startDate) } }, { endDate: { gt: parseYmd(endDate) } }],
        },
        select: { name: true },
      });
      if (outOfRangeTerm) {
        throw new BadRequestException({
          code: 'TERM_OUT_OF_RANGE',
          message: `Rentang tahun ajaran tidak dapat dipersempit karena semester ${outOfRangeTerm.name} berada di luar rentang tanggal baru`,
        });
      }
      const updated = await tx.academicYear.update({
        where: { id },
        data: { name: dto.name, startDate: parseYmd(startDate), endDate: parseYmd(endDate) },
        include: { terms: { orderBy: { startDate: 'asc' } } },
      });
      await this.audit.logAccess(tx, access, {
        action: 'core.academic_year.update',
        entity: 'academic_year',
        entityId: id,
        before: yearView(current),
        after: yearView(updated),
      });
      return yearView(updated);
    });
  }

  activate(access: Access, id: string): Promise<AcademicYearView> {
    return this.prisma.$transaction(async (tx) => {
      const current = await this.findYear(tx, access, id);
      const others = { schoolId: access.schoolId, isActive: true, id: { not: id } };
      const previouslyActive = await tx.academicYear.findMany({
        where: others,
        select: { id: true },
      });
      await tx.academicYear.updateMany({ where: others, data: { isActive: false } });
      const updated = await tx.academicYear.update({
        where: { id },
        data: { isActive: true },
        include: { terms: { orderBy: { startDate: 'asc' } } },
      });
      await this.audit.logAccess(tx, access, {
        action: 'core.academic_year.activate',
        entity: 'academic_year',
        entityId: id,
        before: {
          isActive: current.isActive,
          deactivatedYearIds: previouslyActive.map((y) => y.id),
        },
        after: { isActive: true },
      });
      return yearView(updated);
    });
  }

  remove(access: Access, id: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      const current = await this.findYear(tx, access, id);
      if (current.isActive) {
        throw new ConflictException('Tahun ajaran yang sedang aktif tidak dapat dihapus');
      }

      const schoolId = access.schoolId;
      const [
        classrooms,
        enrollments,
        feeRules,
        discounts,
        ppdbPeriods,
        pklPeriods,
        activeTerms,
        grades,
        reportCards,
        extracurricularMembers,
      ] = await Promise.all([
        tx.classroom.count({ where: { schoolId, academicYearId: id } }),
        tx.enrollment.count({ where: { schoolId, academicYearId: id } }),
        tx.feeRule.count({ where: { schoolId, academicYearId: id } }),
        tx.studentDiscount.count({ where: { schoolId, academicYearId: id } }),
        tx.ppdbPeriod.count({ where: { schoolId, academicYearId: id } }),
        tx.pklPeriod.count({ where: { schoolId, academicYearId: id } }),
        tx.term.count({ where: { schoolId, academicYearId: id, isActive: true } }),
        tx.academicGrade.count({ where: { schoolId, term: { academicYearId: id } } }),
        tx.academicReportCard.count({ where: { schoolId, term: { academicYearId: id } } }),
        tx.academicExtracurricularMember.count({
          where: { schoolId, term: { academicYearId: id } },
        }),
      ]);

      if (activeTerms > 0) {
        throw new ConflictException(
          'Tahun ajaran tidak dapat dihapus karena masih memiliki semester yang sedang aktif',
        );
      }

      if (
        classrooms +
          enrollments +
          feeRules +
          discounts +
          ppdbPeriods +
          pklPeriods +
          grades +
          reportCards +
          extracurricularMembers >
        0
      ) {
        throw new ConflictException(
          'Tahun ajaran tidak dapat dihapus karena masih memiliki data terkait (kelas, siswa, tarif, SPMB, PKL, nilai, rapor, atau ekstrakurikuler)',
        );
      }

      await tx.term.deleteMany({ where: { schoolId, academicYearId: id } });
      await tx.academicYear.delete({ where: { id } });
      await this.audit.logAccess(tx, access, {
        action: 'core.academic_year.delete',
        entity: 'academic_year',
        entityId: id,
        before: yearView(current),
      });
    });
  }

  createTerm(access: Access, yearId: string, dto: CreateTermDto): Promise<TermView> {
    return this.prisma.$transaction(async (tx) => {
      const year = await this.findYear(tx, access, yearId);
      await this.assertTermValid(tx, access, year, null, dto.startDate, dto.endDate);
      const created = await tx.term.create({
        data: {
          schoolId: access.schoolId,
          academicYearId: yearId,
          name: dto.name,
          startDate: parseYmd(dto.startDate),
          endDate: parseYmd(dto.endDate),
        },
      });
      await this.audit.logAccess(tx, access, {
        action: 'core.term.create',
        entity: 'term',
        entityId: created.id,
        after: termView(created),
      });
      return termView(created);
    });
  }

  updateTerm(
    access: Access,
    yearId: string,
    termId: string,
    dto: UpdateTermDto,
  ): Promise<TermView> {
    return this.prisma.$transaction(async (tx) => {
      const year = await this.findYear(tx, access, yearId);
      const term = await tx.term.findFirst({
        where: { id: termId, academicYearId: yearId, schoolId: access.schoolId },
      });
      if (!term) throw new NotFoundException('Semester tidak ditemukan');
      const startDate = dto.startDate ?? ymd(term.startDate);
      const endDate = dto.endDate ?? ymd(term.endDate);
      await this.assertTermValid(tx, access, year, termId, startDate, endDate);
      const updated = await tx.term.update({
        where: { id: termId },
        data: { name: dto.name, startDate: parseYmd(startDate), endDate: parseYmd(endDate) },
      });
      await this.audit.logAccess(tx, access, {
        action: 'core.term.update',
        entity: 'term',
        entityId: termId,
        before: termView(term),
        after: termView(updated),
      });
      return termView(updated);
    });
  }

  activateTerm(access: Access, yearId: string, termId: string): Promise<TermView> {
    return this.prisma.$transaction(async (tx) => {
      const year = await this.findYear(tx, access, yearId);
      if (!year.isActive) {
        throw new ConflictException(
          'Hanya semester pada tahun ajaran aktif yang dapat diaktifkan',
        );
      }
      const term = await tx.term.findFirst({
        where: { id: termId, academicYearId: yearId, schoolId: access.schoolId },
      });
      if (!term) throw new NotFoundException('Semester tidak ditemukan');

      const others = { schoolId: access.schoolId, isActive: true, id: { not: termId } };
      const previouslyActive = await tx.term.findMany({
        where: others,
        select: { id: true },
      });
      await tx.term.updateMany({ where: others, data: { isActive: false } });
      const updated = await tx.term.update({
        where: { id: termId },
        data: { isActive: true },
      });
      await this.audit.logAccess(tx, access, {
        action: 'core.term.activate',
        entity: 'term',
        entityId: termId,
        before: {
          isActive: term.isActive,
          deactivatedTermIds: previouslyActive.map((t) => t.id),
        },
        after: { isActive: true },
      });
      return termView(updated);
    });
  }

  removeTerm(access: Access, yearId: string, termId: string): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await this.findYear(tx, access, yearId);
      const term = await tx.term.findFirst({
        where: { id: termId, academicYearId: yearId, schoolId: access.schoolId },
      });
      if (!term) throw new NotFoundException('Semester tidak ditemukan');
      if (term.isActive) {
        throw new ConflictException('Semester yang sedang aktif tidak dapat dihapus');
      }

      const schoolId = access.schoolId;
      const [grades, reportCards, extracurricularMembers] = await Promise.all([
        tx.academicGrade.count({ where: { schoolId, termId } }),
        tx.academicReportCard.count({ where: { schoolId, termId } }),
        tx.academicExtracurricularMember.count({ where: { schoolId, termId } }),
      ]);

      if (grades + reportCards + extracurricularMembers > 0) {
        throw new ConflictException(
          'Semester tidak dapat dihapus karena masih memiliki data terkait (nilai, rapor, atau ekstrakurikuler)',
        );
      }

      await tx.term.delete({ where: { id: termId } });
      await this.audit.logAccess(tx, access, {
        action: 'core.term.delete',
        entity: 'term',
        entityId: termId,
        before: termView(term),
      });
    });
  }

  private async findYear(
    db: Pick<PrismaService, 'academicYear'>,
    access: Access,
    id: string,
  ): Promise<AcademicYear> {
    const year = await db.academicYear.findFirst({ where: { id, schoolId: access.schoolId } });
    if (!year) throw new NotFoundException('Tahun ajaran tidak ditemukan');
    return year;
  }

  private async assertTermValid(
    db: Pick<PrismaService, 'term'>,
    access: Access,
    year: AcademicYear,
    ignoreTermId: string | null,
    start: string,
    end: string,
  ): Promise<void> {
    assertRange(start, end, 'semester');
    if (start < ymd(year.startDate) || end > ymd(year.endDate)) {
      throw new BadRequestException({
        code: 'TERM_OUT_OF_RANGE',
        message: 'Tanggal semester harus berada dalam tahun ajaran',
      });
    }
    const overlap = await db.term.findFirst({
      where: {
        schoolId: access.schoolId,
        academicYearId: year.id,
        ...(ignoreTermId ? { id: { not: ignoreTermId } } : {}),
        startDate: { lte: parseYmd(end) },
        endDate: { gte: parseYmd(start) },
      },
      select: { name: true },
    });
    if (overlap) {
      throw new BadRequestException({
        code: 'TERM_OVERLAP',
        message: `Tanggal semester bertumpang tindih dengan semester ${overlap.name}`,
      });
    }
  }
}
