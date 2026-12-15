import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BootstrapError } from '../../../bootstrap/errors.js';
import { bootstrapSchool, type BootstrapSchoolResult } from '../../../bootstrap/school.js';
import { paginated, toPrismaPage, type Paginated } from '../../../common/pagination/index.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { env } from '../../../config/env.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import { parseWebsiteConfig } from '../../blog/website/website-config.js';
import { resolveAppDomainIps } from '../../domains/shared/domain-dns.js';
import { PlatformSchoolListItem, PlatformSchoolDetail } from '../shared/platform.types.js';
import { logPlatform } from '../shared/platform-audit.js';
import { PlatformUsageService } from '../shared/platform-usage.service.js';
import { effectiveLocation } from '../shared/school-location.js';
import {
  ListPlatformSchoolsDto,
  CreatePlatformSchoolDto,
  UpdatePlatformSchoolDto,
  SuspendPlatformSchoolDto,
} from './dto/platform-school.dto.js';

@Injectable()
export class PlatformSchoolsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly usage: PlatformUsageService,
  ) {}

  async listSchools(q: ListPlatformSchoolsDto): Promise<Paginated<PlatformSchoolListItem>> {
    const where: Prisma.SchoolWhereInput = {};
    if (q.institutionType) where.institutionType = q.institutionType;
    if (q.search?.trim()) {
      const term = q.search.trim();
      where.OR = [
        { name: { contains: term, mode: 'insensitive' } },
        { slug: { contains: term, mode: 'insensitive' } },
        { npsn: { contains: term, mode: 'insensitive' } },
      ];
    }

    const { skip, take } = toPrismaPage(q);
    const [schools, total] = await Promise.all([
      this.prisma.school.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: {
          id: true,
          name: true,
          slug: true,
          npsn: true,
          timezone: true,
          institutionType: true,
          status: true,
          suspendedReason: true,
          suspendedAt: true,
          createdAt: true,
          subscriptions: {
            select: { moduleKey: true, status: true, startsAt: true, endsAt: true },
            orderBy: { moduleKey: 'asc' },
          },
          modules: {
            select: { moduleKey: true, enabled: true },
          },
        },
      }),
      this.prisma.school.count({ where }),
    ]);

    const schoolIds = schools.map((s) => s.id);
    const [unpaidAggs, usage] = await Promise.all([
      this.prisma.platformInvoice.groupBy({
        by: ['schoolId'],
        where: { schoolId: { in: schoolIds }, status: { in: ['UNPAID', 'PARTIAL'] } },
        _count: { id: true },
        _sum: { amount: true, paidAmount: true },
      }),
      this.usage.forSchools(schoolIds),
    ]);

    const unpaidMap = new Map(
      unpaidAggs.map((r) => {
        const diff = Math.max(0, Number(r._sum.amount ?? 0) - Number(r._sum.paidAmount ?? 0));
        return [r.schoolId, { count: r._count.id, amount: diff.toString() }];
      }),
    );

    return paginated(
      schools.map((s) => {
        const enabledMap = new Map(s.modules.map((m) => [m.moduleKey, m.enabled]));
        const unpaid = unpaidMap.get(s.id) ?? { count: 0, amount: '0' };
        return {
          id: s.id,
          name: s.name,
          slug: s.slug,
          npsn: s.npsn,
          timezone: s.timezone,
          institutionType: s.institutionType,
          status: s.status,
          suspendedReason: s.suspendedReason,
          suspendedAt: s.suspendedAt?.toISOString() ?? null,
          createdAt: s.createdAt.toISOString(),
          activeStudents: usage.students.get(s.id) ?? 0,
          lastActiveAt: usage.lastActive.get(s.id)?.toISOString() ?? null,
          unpaidInvoicesCount: unpaid.count,
          unpaidAmount: unpaid.amount,
          subscriptions: s.subscriptions.map((sub) => ({
            moduleKey: sub.moduleKey,
            status: sub.status,
            startsAt: sub.startsAt.toISOString(),
            endsAt: sub.endsAt ? sub.endsAt.toISOString() : null,
            moduleEnabled: enabledMap.get(sub.moduleKey) ?? false,
          })),
        };
      }),
      total,
      q,
    );
  }

  async getSchoolDetail(schoolId: string): Promise<PlatformSchoolDetail> {
    const s = await this.prisma.school.findUnique({
      where: { id: schoolId },
      select: {
        id: true,
        name: true,
        slug: true,
        npsn: true,
        timezone: true,
        institutionType: true,
        status: true,
        suspendedReason: true,
        suspendedAt: true,
        latitude: true,
        longitude: true,
        locationSource: true,
        customDomain: true,
        customDomainVerifiedAt: true,
        customDomainRequestedAt: true,
        createdAt: true,
        subscriptions: {
          select: { moduleKey: true, status: true, startsAt: true, endsAt: true },
          orderBy: { moduleKey: 'asc' },
        },
        modules: {
          select: { moduleKey: true, enabled: true, config: true },
        },
      },
    });
    if (!s) throw new NotFoundException('Sekolah tidak ditemukan');
    const blogConfig = s.modules.find((m) => m.moduleKey === 'blog')?.config;
    const locationView = (school: typeof s, website: ReturnType<typeof parseWebsiteConfig>) => {
      const loc = effectiveLocation(school, website);
      return {
        latitude: loc?.latitude ?? null,
        longitude: loc?.longitude ?? null,
        locationSource: loc?.source ?? null,
        address: website.address || null,
      };
    };

    const [unpaidAgg, platformInvoices, platformPayments, usage, appDomainIps] = await Promise.all([
      this.prisma.platformInvoice.aggregate({
        where: { schoolId, status: { in: ['UNPAID', 'PARTIAL'] } },
        _count: { id: true },
        _sum: { amount: true, paidAmount: true },
      }),
      this.prisma.platformInvoice.findMany({
        where: { schoolId },
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          items: {
            select: { id: true, moduleKey: true, description: true, amount: true },
          },
        },
      }),
      this.prisma.platformPayment.findMany({
        where: { schoolId },
        orderBy: { paidAt: 'desc' },
        take: 50,
        include: {
          invoice: { select: { number: true } },
          recordedBy: { select: { name: true } },
        },
      }),
      this.usage.forSchools([schoolId]),
      resolveAppDomainIps(env.PUBLIC_APP_DOMAIN),
    ]);

    const enabledMap = new Map(s.modules.map((m) => [m.moduleKey, m.enabled]));
    const unpaidAmount = Math.max(
      0,
      Number(unpaidAgg._sum.amount ?? 0) - Number(unpaidAgg._sum.paidAmount ?? 0),
    );

    return {
      id: s.id,
      name: s.name,
      slug: s.slug,
      npsn: s.npsn,
      timezone: s.timezone,
      institutionType: s.institutionType,
      status: s.status,
      suspendedReason: s.suspendedReason,
      suspendedAt: s.suspendedAt?.toISOString() ?? null,
      ...locationView(s, parseWebsiteConfig(blogConfig)),
      customDomain: s.customDomain,
      customDomainVerifiedAt: s.customDomainVerifiedAt?.toISOString() ?? null,
      customDomainRequestedAt: s.customDomainRequestedAt?.toISOString() ?? null,
      appDomain: env.PUBLIC_APP_DOMAIN,
      appDomainIps,
      createdAt: s.createdAt.toISOString(),
      activeStudents: usage.students.get(s.id) ?? 0,
      lastActiveAt: usage.lastActive.get(s.id)?.toISOString() ?? null,
      unpaidInvoicesCount: unpaidAgg._count.id,
      unpaidAmount: unpaidAmount.toString(),
      subscriptions: s.subscriptions.map((sub) => ({
        moduleKey: sub.moduleKey,
        status: sub.status,
        startsAt: sub.startsAt.toISOString(),
        endsAt: sub.endsAt ? sub.endsAt.toISOString() : null,
        moduleEnabled: enabledMap.get(sub.moduleKey) ?? false,
      })),
      platformInvoices: platformInvoices.map((inv) => ({
        id: inv.id,
        schoolId: inv.schoolId,
        schoolName: s.name,
        schoolSlug: s.slug,
        number: inv.number,
        periodStart: inv.periodStart.toISOString().slice(0, 10),
        periodEnd: inv.periodEnd.toISOString().slice(0, 10),
        dueDate: inv.dueDate.toISOString().slice(0, 10),
        amount: inv.amount.toString(),
        paidAmount: inv.paidAmount.toString(),
        status: inv.status,
        notes: inv.notes,
        createdAt: inv.createdAt.toISOString(),
        items: inv.items.map((it) => ({
          id: it.id,
          moduleKey: it.moduleKey,
          description: it.description,
          amount: it.amount.toString(),
        })),
      })),
      platformPayments: platformPayments.map((pay) => ({
        id: pay.id,
        invoiceId: pay.invoiceId,
        invoiceNumber: pay.invoice.number,
        schoolId: pay.schoolId,
        amount: pay.amount.toString(),
        method: pay.method,
        referenceNo: pay.referenceNo,
        paidAt: pay.paidAt.toISOString(),
        notes: pay.notes,
        status: pay.status,
        recordedByName: pay.recordedBy.name,
      })),
    };
  }

  async createSchool(dto: CreatePlatformSchoolDto, actor: Access): Promise<BootstrapSchoolResult> {
    let result: BootstrapSchoolResult;
    try {
      result = await bootstrapSchool(this.prisma, {
        name: dto.name,
        slug: dto.slug,
        timezone: dto.timezone,
        npsn: dto.npsn ?? null,
        institutionType: dto.institutionType,
        modules: dto.modules,
        adminEmail: dto.adminEmail,
        adminName: dto.adminName,
        startsAt: dto.startsAt,
        endsAt: dto.endsAt,
      });
    } catch (err) {
      if (err instanceof BootstrapError) {
        throw new BadRequestException(err.message);
      }
      throw err;
    }
    await logPlatform(this.audit, this.prisma, actor, {
      schoolId: result.schoolId,
      action: 'platform.school.create',
      entity: 'school',
      entityId: result.schoolId,
      after: {
        name: result.name,
        slug: result.slug,
        modules: result.modules,
        adminEmail: result.adminEmail,
      },
    });
    return result;
  }

  async updateSchool(
    schoolId: string,
    dto: UpdatePlatformSchoolDto,
    actor: Access,
  ): Promise<{ id: string }> {
    const identitySelect = {
      name: true,
      slug: true,
      npsn: true,
      timezone: true,
      institutionType: true,
      latitude: true,
      longitude: true,
      locationSource: true,
    } as const;
    const before = await this.prisma.school.findUnique({
      where: { id: schoolId },
      select: identitySelect,
    });
    if (!before) throw new NotFoundException('Sekolah tidak ditemukan');

    const data: Prisma.SchoolUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.npsn !== undefined) data.npsn = dto.npsn === '' ? null : dto.npsn;
    if (dto.timezone !== undefined) data.timezone = dto.timezone;
    if (dto.institutionType !== undefined) data.institutionType = dto.institutionType;
    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      const lat = dto.latitude ?? null;
      const lng = dto.longitude ?? null;
      if ((lat === null) !== (lng === null)) {
        throw new BadRequestException('Latitude dan longitude harus diisi bersamaan');
      }
      data.latitude = lat;
      data.longitude = lng;
      data.locationSource = lat === null ? null : 'MANUAL';
      if (lat === null) data.geocodeQuery = null;
    }

    try {
      await this.prisma.$transaction(async (tx) => {
        const after = await tx.school.update({
          where: { id: schoolId },
          data,
          select: identitySelect,
        });
        await logPlatform(this.audit, tx, actor, {
          schoolId,
          action: 'platform.school.update',
          entity: 'school',
          entityId: schoolId,
          before,
          after,
        });
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException({
          code: 'SCHOOL_IDENTITY_TAKEN',
          message: 'Slug atau NPSN sudah dipakai sekolah lain',
        });
      }
      throw err;
    }
    return { id: schoolId };
  }

  async suspendSchool(
    schoolId: string,
    dto: SuspendPlatformSchoolDto,
    actor: Access,
  ): Promise<{ status: string }> {
    return this.prisma.$transaction(async (tx) => {
      const school = await tx.school.findUnique({
        where: { id: schoolId },
        select: { id: true, status: true },
      });
      if (!school) throw new NotFoundException('Sekolah tidak ditemukan');
      if (school.id === actor.schoolId) {
        throw new BadRequestException('Sekolah akun pemilik platform tidak bisa ditangguhkan');
      }
      if (school.status === 'SUSPENDED') {
        throw new ConflictException('Sekolah sudah dalam status ditangguhkan');
      }
      await tx.school.update({
        where: { id: schoolId },
        data: { status: 'SUSPENDED', suspendedReason: dto.reason, suspendedAt: new Date() },
      });
      const revoked = await tx.studentSession.deleteMany({ where: { schoolId } });
      await logPlatform(this.audit, tx, actor, {
        schoolId,
        action: 'platform.school.suspend',
        entity: 'school',
        entityId: schoolId,
        before: { status: 'ACTIVE' },
        after: { status: 'SUSPENDED', reason: dto.reason, revokedStudentSessions: revoked.count },
      });
      return { status: 'SUSPENDED' };
    });
  }

  async activateSchool(schoolId: string, actor: Access): Promise<{ status: string }> {
    return this.prisma.$transaction(async (tx) => {
      const school = await tx.school.findUnique({
        where: { id: schoolId },
        select: { status: true, suspendedReason: true },
      });
      if (!school) throw new NotFoundException('Sekolah tidak ditemukan');
      if (school.status === 'ACTIVE') throw new ConflictException('Sekolah sudah aktif');
      await tx.school.update({
        where: { id: schoolId },
        data: { status: 'ACTIVE', suspendedReason: null, suspendedAt: null },
      });
      await logPlatform(this.audit, tx, actor, {
        schoolId,
        action: 'platform.school.activate',
        entity: 'school',
        entityId: schoolId,
        before: { status: 'SUSPENDED', reason: school.suspendedReason },
        after: { status: 'ACTIVE' },
      });
      return { status: 'ACTIVE' };
    });
  }
}
