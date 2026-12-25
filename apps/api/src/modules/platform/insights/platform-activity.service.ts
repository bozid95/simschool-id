import { Injectable } from '@nestjs/common';
import { paginated, toPrismaPage, type Paginated } from '../../../common/pagination/index.js';
import { describeUserAgent } from '../../../common/utils/user-agent.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { PlatformActivityItem, PlatformActivityOptions } from '../shared/platform.types.js';
import { scopedSchoolIds, schoolWhere, type PlatformScope } from '../shared/platform-scope.js';
import type { ListPlatformActivityDto } from './dto/platform-insights.dto.js';

const PLATFORM_PREFIX = 'platform.';
const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });

const ENTITY_CACHE_TTL_MS = 5 * 60 * 1000;

@Injectable()
export class PlatformActivityService {
  private readonly entityCache = new Map<string, { entities: string[]; expiresAt: number }>();

  constructor(private readonly prisma: PrismaService) {}

  buildWhere(q: ListPlatformActivityDto, scope: PlatformScope): Prisma.AuditLogWhereInput {
    const and: Prisma.AuditLogWhereInput[] = [];
    const ids = scopedSchoolIds(scope);
    if (ids) and.push({ schoolId: { in: ids } });
    if (q.schoolId) and.push({ schoolId: q.schoolId });
    if (q.userId) and.push({ userId: q.userId });
    if (q.source === 'platform') and.push({ action: { startsWith: PLATFORM_PREFIX } });
    if (q.source === 'school') and.push({ NOT: { action: { startsWith: PLATFORM_PREFIX } } });
    if (q.module) and.push({ action: { startsWith: `${q.module}.` } });
    if (q.action) and.push({ action: contains(q.action) });
    if (q.entity) and.push({ entity: q.entity });
    if (q.entityId) and.push({ entityId: q.entityId });
    if (q.ip) and.push({ ip: { startsWith: q.ip } });
    if (q.location) and.push({ location: contains(q.location) });
    if (q.actor) {
      and.push({
        OR: [{ user: { name: contains(q.actor) } }, { user: { email: contains(q.actor) } }],
      });
    }
    if (q.from) and.push({ createdAt: { gte: new Date(`${q.from}T00:00:00+07:00`) } });
    if (q.to) and.push({ createdAt: { lte: new Date(`${q.to}T23:59:59.999+07:00`) } });
    if (q.search) {
      const term = q.search;
      and.push({
        OR: [
          { action: contains(term) },
          { entity: contains(term) },
          { entityId: contains(term) },
          { ip: contains(term) },
          { location: contains(term) },
          { userAgent: contains(term) },
          { user: { name: contains(term) } },
          { user: { email: contains(term) } },
          { school: { name: contains(term) } },
        ],
      });
    }
    return and.length ? { AND: and } : {};
  }

  async list(
    q: ListPlatformActivityDto,
    scope: PlatformScope,
  ): Promise<Paginated<PlatformActivityItem>> {
    const where = this.buildWhere(q, scope);
    const { skip, take } = toPrismaPage(q);
    const [rows, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take,
        select: {
          id: true,
          createdAt: true,
          action: true,
          entity: true,
          entityId: true,
          schoolId: true,
          before: true,
          after: true,
          ip: true,
          userAgent: true,
          location: true,
          school: { select: { name: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return paginated(
      rows.map((r) => ({
        id: r.id,
        createdAt: r.createdAt.toISOString(),
        action: r.action,
        entity: r.entity,
        entityId: r.entityId,
        schoolId: r.schoolId,
        schoolName: r.school.name,
        user: r.user,
        userName: r.user?.name ?? null,
        ip: r.ip,
        userAgent: r.userAgent,
        device: describeUserAgent(r.userAgent),
        location: r.location,
        before: r.before,
        after: r.after,
      })),
      total,
      q,
    );
  }

  async options(scope: PlatformScope): Promise<PlatformActivityOptions> {
    const ids = scopedSchoolIds(scope);
    const cacheKey = ids ? ids.slice().sort().join(',') : '__all__';
    const now = Date.now();
    const cached = this.entityCache.get(cacheKey);

    const [schools, entities] = await Promise.all([
      this.prisma.school.findMany({
        where: schoolWhere(scope),
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      }),
      cached && cached.expiresAt > now
        ? Promise.resolve(cached.entities)
        : this.prisma.auditLog
            .findMany({
              where: ids ? { schoolId: { in: ids } } : {},
              distinct: ['entity'],
              select: { entity: true },
              orderBy: { entity: 'asc' },
            })
            .then((rows) => {
              const list = rows.map((e) => e.entity);
              this.entityCache.set(cacheKey, {
                entities: list,
                expiresAt: now + ENTITY_CACHE_TTL_MS,
              });
              return list;
            }),
    ]);
    return { schools, entities };
  }
}
