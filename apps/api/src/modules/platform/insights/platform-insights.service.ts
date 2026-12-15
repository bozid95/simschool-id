import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { PlatformOverview, PlatformAnalytics } from '../shared/platform.types.js';
import { lastTwelveMonths, DAY_MS, monthKeyWib } from './analytics-months.js';

@Injectable()
export class PlatformInsightsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(): Promise<PlatformOverview> {
    const now = new Date();
    const soon = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const [totalSchools, activeSubscriptions, expiringSoonSubscriptions, unpaidAgg, revenueAgg] =
      await Promise.all([
        this.prisma.school.count(),
        this.prisma.schoolSubscription.count({
          where: {
            status: 'ACTIVE',
            startsAt: { lte: now },
            OR: [{ endsAt: null }, { endsAt: { gt: now } }],
          },
        }),
        this.prisma.schoolSubscription.count({
          where: {
            status: 'ACTIVE',
            endsAt: { gt: now, lte: soon },
          },
        }),
        this.prisma.platformInvoice.aggregate({
          where: { status: { in: ['UNPAID', 'PARTIAL'] } },
          _count: { id: true },
          _sum: { amount: true, paidAmount: true },
        }),
        this.prisma.platformPayment.aggregate({
          where: { status: 'VALID' },
          _sum: { amount: true },
        }),
      ]);

    const unpaidTotal = Number(unpaidAgg._sum.amount ?? 0);
    const unpaidPaid = Number(unpaidAgg._sum.paidAmount ?? 0);

    return {
      totalSchools,
      activeSubscriptions,
      expiringSoonSubscriptions,
      unpaidInvoicesCount: unpaidAgg._count.id,
      unpaidInvoicesAmount: Math.max(0, unpaidTotal - unpaidPaid).toString(),
      totalRevenueAmount: (revenueAgg._sum.amount ?? 0).toString(),
    };
  }

  async getAnalytics(): Promise<PlatformAnalytics> {
    const now = new Date();
    const { keys, start } = lastTwelveMonths(now);
    const in30Days = new Date(now.getTime() + 30 * DAY_MS);
    const activeSubWhere: Prisma.SchoolSubscriptionWhereInput = {
      status: 'ACTIVE',
      startsAt: { lte: now },
      OR: [{ endsAt: null }, { endsAt: { gt: now } }],
    };

    const [
      payments,
      newSchools,
      adoption,
      levels,
      activeStudents,
      schools,
      activity,
      expiring,
      overdue,
    ] = await Promise.all([
      this.prisma.platformPayment.findMany({
        where: { status: 'VALID', paidAt: { gte: start } },
        select: { amount: true, paidAt: true },
      }),
      this.prisma.school.findMany({
        where: { createdAt: { gte: start } },
        select: { createdAt: true },
      }),
      this.prisma.schoolSubscription.groupBy({
        by: ['moduleKey'],
        where: activeSubWhere,
        _count: { schoolId: true },
      }),
      this.prisma.school.groupBy({ by: ['institutionType'], _count: { id: true } }),
      this.prisma.student.count({ where: { status: 'ACTIVE' } }),
      this.prisma.school.findMany({
        select: { id: true, name: true, createdAt: true, status: true },
      }),
      this.prisma.$queryRaw<{ school_id: string; last_at: Date | null }[]>`
        SELECT s.id::text AS school_id,
               (SELECT max(a.created_at) FROM audit_logs a WHERE a.school_id = s.id) AS last_at
        FROM schools s`,
      this.prisma.schoolSubscription.findMany({
        where: { status: 'ACTIVE', endsAt: { gt: now, lte: in30Days } },
        orderBy: { endsAt: 'asc' },
        take: 10,
        select: {
          schoolId: true,
          moduleKey: true,
          endsAt: true,
          school: { select: { name: true } },
        },
      }),
      this.prisma.platformInvoice.findMany({
        where: { status: { in: ['UNPAID', 'PARTIAL'] }, dueDate: { lt: now } },
        orderBy: { dueDate: 'asc' },
        take: 10,
        select: {
          id: true,
          schoolId: true,
          number: true,
          dueDate: true,
          amount: true,
          paidAmount: true,
          school: { select: { name: true } },
        },
      }),
    ]);

    const revenue = new Map(keys.map((k) => [k, new Prisma.Decimal(0)]));
    for (const p of payments) {
      const key = monthKeyWib(p.paidAt);
      const prev = revenue.get(key);
      if (prev) revenue.set(key, prev.plus(p.amount));
    }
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
      revenueByMonth: keys.map((month) => ({
        month,
        amount: (revenue.get(month) ?? new Prisma.Decimal(0)).toString(),
      })),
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
      overdueInvoices: overdue.map((inv) => ({
        id: inv.id,
        schoolId: inv.schoolId,
        schoolName: inv.school.name,
        number: inv.number,
        dueDate: inv.dueDate.toISOString().slice(0, 10),
        outstanding: Prisma.Decimal.max(0, inv.amount.minus(inv.paidAmount)).toString(),
      })),
      inactiveSchools,
    };
  }
}
