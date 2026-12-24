import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BootstrapError } from '../../../bootstrap/errors.js';
import {
  bootstrapSchool,
  defaultModuleConfig,
  type BootstrapSchoolResult,
} from '../../../bootstrap/school.js';
import { paginated, toPrismaPage, type Paginated } from '../../../common/pagination/index.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { env } from '../../../config/env.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { MODULE_KEYS, type ModuleKey } from '../../access/permissions/permissions.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import { parseWebsiteConfig } from '../../blog/website/website-config.js';
import { resolveAppDomainIps } from '../../domains/shared/domain-dns.js';
import { PlatformSchoolListItem, PlatformSchoolDetail } from '../shared/platform.types.js';
import { logPlatform } from '../shared/platform-audit.js';
import { PlatformUsageService } from '../shared/platform-usage.service.js';
import { effectiveLocation } from '../shared/school-location.js';
import { assertInScope, schoolWhere, type PlatformScope } from '../shared/platform-scope.js';
import {
  ListPlatformSchoolsDto,
  CreatePlatformSchoolDto,
  UpdatePlatformSchoolDto,
  SuspendPlatformSchoolDto,
  TogglePlatformModuleDto,
} from './dto/platform-school.dto.js';

@Injectable()
export class PlatformSchoolsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly usage: PlatformUsageService,
  ) {}

  async listSchools(
    q: ListPlatformSchoolsDto,
    scope: PlatformScope,
  ): Promise<Paginated<PlatformSchoolListItem>> {
    const where: Prisma.SchoolWhereInput = { ...schoolWhere(scope) };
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
          modules: {
            select: { moduleKey: true, enabled: true },
            orderBy: { moduleKey: 'asc' },
          },
        },
      }),
      this.prisma.school.count({ where }),
    ]);

    const schoolIds = schools.map((s) => s.id);
    const usage = await this.usage.forSchools(schoolIds);

    return paginated(
      schools.map((s) => {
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
          modules: s.modules.map((mod) => ({
            moduleKey: mod.moduleKey,
            enabled: mod.enabled,
          })),
        };
      }),
      total,
      q,
    );
  }

  async getSchoolDetail(schoolId: string, scope: PlatformScope): Promise<PlatformSchoolDetail> {
    assertInScope(scope, schoolId);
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
        modules: {
          select: { moduleKey: true, enabled: true, config: true },
          orderBy: { moduleKey: 'asc' },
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

    const [usage, appDomainIps] = await Promise.all([
      this.usage.forSchools([schoolId]),
      resolveAppDomainIps(env.PUBLIC_APP_DOMAIN),
    ]);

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
      modules: s.modules.map((mod) => ({
        moduleKey: mod.moduleKey,
        enabled: mod.enabled,
      })),
    };
  }

  async createSchool(
    dto: CreatePlatformSchoolDto,
    actor: Access,
    scope: PlatformScope,
  ): Promise<BootstrapSchoolResult> {
    if (env.DEMO_MODE) {
      const totalSchools = await this.prisma.school.count();
      if (totalSchools >= 5) {
        throw new BadRequestException(
          'Mode Demo dibatasi maksimal 5 unit sekolah. Data demo akan direset otomatis secara berkala.',
        );
      }
    }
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
    if (!scope.global) await this.grantCreatorAdmin(result.schoolId, actor.userId);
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

  /** Pembuat sekolah otomatis menjadi admin sekolah barunya agar sekolah itu masuk cakupannya. */
  private async grantCreatorAdmin(schoolId: string, userId: string): Promise<void> {
    const adminRole = await this.prisma.role.findFirst({
      where: { schoolId, systemKey: 'admin' },
      select: { id: true },
    });
    if (!adminRole) return;
    await this.prisma.$transaction(async (tx) => {
      const membership =
        (await tx.schoolUser.findUnique({
          where: { schoolId_userId: { schoolId, userId } },
          select: { id: true },
        })) ??
        (await tx.schoolUser.create({
          data: { schoolId, userId, status: 'ACTIVE' },
          select: { id: true },
        }));
      const hasRole = await tx.schoolUserRole.findFirst({
        where: { schoolUserId: membership.id, roleId: adminRole.id },
        select: { id: true },
      });
      if (!hasRole) {
        await tx.schoolUserRole.create({
          data: {
            schoolId,
            schoolUserId: membership.id,
            roleId: adminRole.id,
            scopeType: 'SCHOOL',
          },
        });
      }
    });
  }

  async updateSchool(
    schoolId: string,
    dto: UpdatePlatformSchoolDto,
    actor: Access,
    scope: PlatformScope,
  ): Promise<{ id: string }> {
    assertInScope(scope, schoolId);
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

  async toggleModule(
    schoolId: string,
    moduleKey: string,
    dto: TogglePlatformModuleDto,
    actor: Access,
    scope: PlatformScope,
  ): Promise<{ moduleKey: ModuleKey; enabled: boolean }> {
    assertInScope(scope, schoolId);
    if (!MODULE_KEYS.includes(moduleKey as ModuleKey)) {
      throw new NotFoundException('Modul tidak ditemukan');
    }
    const key = moduleKey as ModuleKey;
    if (key === 'core' && !dto.enabled) {
      throw new BadRequestException({
        code: 'CORE_MODULE_REQUIRED',
        message: 'Modul Data Sekolah (core) tidak dapat dinonaktifkan',
      });
    }
    const school = await this.prisma.school.findUnique({
      where: { id: schoolId },
      select: { id: true, name: true, institutionType: true },
    });
    if (!school) throw new NotFoundException('Sekolah tidak ditemukan');

    await this.prisma.$transaction(async (tx) => {
      const before = await tx.schoolModule.findUnique({
        where: { schoolId_moduleKey: { schoolId, moduleKey: key } },
        select: { enabled: true },
      });
      await tx.schoolModule.upsert({
        where: { schoolId_moduleKey: { schoolId, moduleKey: key } },
        update: { enabled: dto.enabled },
        create: {
          schoolId,
          moduleKey: key,
          enabled: dto.enabled,
          config: defaultModuleConfig(key, {
            schoolName: school.name,
            institutionType: school.institutionType,
          }),
        },
      });
      await logPlatform(this.audit, tx, actor, {
        schoolId,
        action: 'platform.module.toggle',
        entity: 'school_module',
        entityId: key,
        before: { enabled: before?.enabled ?? false },
        after: { enabled: dto.enabled },
      });
    });

    return { moduleKey: key, enabled: dto.enabled };
  }

  async suspendSchool(
    schoolId: string,
    dto: SuspendPlatformSchoolDto,
    actor: Access,
    scope: PlatformScope,
  ): Promise<{ status: string }> {
    assertInScope(scope, schoolId);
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

  async activateSchool(
    schoolId: string,
    actor: Access,
    scope: PlatformScope,
  ): Promise<{ status: string }> {
    assertInScope(scope, schoolId);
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
