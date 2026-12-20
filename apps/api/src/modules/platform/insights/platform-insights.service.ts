import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { PlatformOverview, PlatformAnalytics } from '../shared/platform.types.js';
import { schoolWhere, scopedSchoolIds, type PlatformScope } from '../shared/platform-scope.js';
import { lastTwelveMonths, DAY_MS, monthKeyWib } from './analytics-months.js';

@Injectable()
export class PlatformInsightsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(scope: PlatformScope): Promise<PlatformOverview> {
    const ids = scopedSchoolIds(scope);
    const subSchool: Prisma.SchoolSubscriptionWhereInput = ids ? { schoolId: { in: ids } } : {};
    const now = new Date();
    const soon = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const [totalSchools, activeSubscriptions, expiringSoonSubscriptions] = await Promise.all([
      this.prisma.school.count({ where: schoolWhere(scope) }),
      this.prisma.schoolSubscription.count({
        where: {
          ...subSchool,
          status: 'ACTIVE',
          startsAt: { lte: now },
          OR: [{ endsAt: null }, { endsAt: { gt: now } }],
        },
      }),
      this.prisma.schoolSubscription.count({
        where: {
          ...subSchool,
          status: 'ACTIVE',
          endsAt: { gt: now, lte: soon },
        },
      }),
    ]);

    return {
      totalSchools,
      activeSubscriptions,
      expiringSoonSubscriptions,
    };
  }

  async getAnalytics(scope: PlatformScope): Promise<PlatformAnalytics> {
    const ids = scopedSchoolIds(scope);
    const subSchool: Prisma.SchoolSubscriptionWhereInput = ids ? { schoolId: { in: ids } } : {};
    const now = new Date();
    const { keys, start } = lastTwelveMonths(now);
    const in30Days = new Date(now.getTime() + 30 * DAY_MS);
    const activeSubWhere: Prisma.SchoolSubscriptionWhereInput = {
      ...subSchool,
      status: 'ACTIVE',
      startsAt: { lte: now },
      OR: [{ endsAt: null }, { endsAt: { gt: now } }],
    };

    const [newSchools, adoption, levels, activeStudents, schools, activity, expiring] =
      await Promise.all([
        this.prisma.school.findMany({
          where: { ...schoolWhere(scope), createdAt: { gte: start } },
          select: { createdAt: true },
        }),
        this.prisma.schoolSubscription.groupBy({
          by: ['moduleKey'],
          where: activeSubWhere,
          _count: { schoolId: true },
        }),
        this.prisma.school.groupBy({
          by: ['institutionType'],
          where: schoolWhere(scope),
          _count: { id: true },
        }),
        this.prisma.student.count({
          where: { status: 'ACTIVE', ...(ids ? { schoolId: { in: ids } } : {}) },
        }),
        this.prisma.school.findMany({
          where: schoolWhere(scope),
          select: { id: true, name: true, createdAt: true, status: true },
        }),
        this.prisma.$queryRaw<{ school_id: string; last_at: Date | null }[]>`
          SELECT s.id::text AS school_id,
                 (SELECT max(a.created_at) FROM audit_logs a WHERE a.school_id = s.id) AS last_at
          FROM schools s
          WHERE ${ids ? Prisma.sql`s.id = ANY(${ids}::uuid[])` : Prisma.sql`TRUE`}`,
        this.prisma.schoolSubscription.findMany({
          where: { ...subSchool, status: 'ACTIVE', endsAt: { gt: now, lte: in30Days } },
          orderBy: { endsAt: 'asc' },
          take: 10,
          select: {
            schoolId: true,
            moduleKey: true,
            endsAt: true,
            school: { select: { name: true } },
          },
        }),
      ]);

    const created = new Map(keys.map((k) => [k, 0]));
    for (const sch of newSchools) {
      const key = monthKeyWib(sch.createdAt);
      if (created.has(key)) created.set(key, (created.get(key) ?? 0) + 1);
    }

    const lastActive = new Map(
      activity.filter((r) => r.last_at !== null).map((r) => [r.school_id, r.last_at as Date]),
    );
    const since7 = now.getTime() - 7 * DAY_MS;
    const since30 = now.getTime() - 30 * DAY_MS;
    const since14 = now.getTime() - 14 * DAY_MS;
    let active7 = 0;
    let active30 = 0;
    for (const at of lastActive.values()) {
      if (at.getTime() >= since7) active7++;
      if (at.getTime() >= since30) active30++;
    }

    const inactiveSchools = schools
      .map((sch) => ({ sch, at: lastActive.get(sch.id) ?? null }))
      .filter(({ at }) => at === null || at.getTime() < since14)
      .sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0))
      .slice(0, 10)
      .map(({ sch, at }) => ({
        schoolId: sch.id,
        schoolName: sch.name,
        lastActiveAt: at ? at.toISOString() : null,
      }));

    return {
      newSchoolsByMonth: keys.map((month) => ({ month, count: created.get(month) ?? 0 })),
      moduleAdoption: adoption
        .map((r) => ({ moduleKey: r.moduleKey, activeSchools: r._count.schoolId }))
        .sort((a, b) => b.activeSchools - a.activeSchools),
      schoolsByLevel: levels
        .map((r) => ({ institutionType: r.institutionType, count: r._count.id }))
        .sort((a, b) => b.count - a.count),
      usage: {
        totalSchools: schools.length,
        activeStudents,
        activeSchools7d: active7,
        activeSchools30d: active30,
        suspendedSchools: schools.filter((sch) => sch.status === 'SUSPENDED').length,
      },
      expiringSubscriptions: expiring.map((sub) => ({
        schoolId: sub.schoolId,
        schoolName: sub.school.name,
        moduleKey: sub.moduleKey,
        endsAt: (sub.endsAt as Date).toISOString(),
      })),
      inactiveSchools,
    };
  }
}
