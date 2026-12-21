import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { PlatformOverview, PlatformAnalytics } from '../shared/platform.types.js';
import { schoolWhere, scopedSchoolIds, type PlatformScope } from '../shared/platform-scope.js';
import { lastTwelveMonths, DAY_MS, monthKeyWib } from './analytics-months.js';

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function startOfMonthWib(now: Date): Date {
  const wib = new Date(now.getTime() + WIB_OFFSET_MS);
  return new Date(Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), 1) - WIB_OFFSET_MS);
}

@Injectable()
export class PlatformInsightsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(scope: PlatformScope): Promise<PlatformOverview> {
    const ids = scopedSchoolIds(scope);
    const schoolFilter = ids ? { schoolId: { in: ids } } : {};
    const monthStart = startOfMonthWib(new Date());

    const [
      schools,
      enabledModules,
      studentsBySchool,
      teachersBySchool,
      classroomsBySchool,
      paymentsBySchool,
      unpaidBySchool,
    ] = await Promise.all([
      this.prisma.school.findMany({
        where: schoolWhere(scope),
        select: { id: true, name: true, institutionType: true, status: true },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.schoolModule.count({ where: { ...schoolFilter, enabled: true } }),
      this.prisma.student.groupBy({
        by: ['schoolId'],
        where: { ...schoolFilter, status: 'ACTIVE' },
        _count: { id: true },
      }),
      this.prisma.teacher.groupBy({
        by: ['schoolId'],
        where: { ...schoolFilter, status: 'ACTIVE' },
        _count: { id: true },
      }),
      this.prisma.classroom.groupBy({
        by: ['schoolId'],
        where: { ...schoolFilter, academicYear: { isActive: true } },
        _count: { id: true },
      }),
      this.prisma.payment.groupBy({
        by: ['schoolId'],
        where: { ...schoolFilter, status: 'VALID', paidAt: { gte: monthStart } },
        _sum: { amount: true },
      }),
      this.prisma.invoice.groupBy({
        by: ['schoolId'],
        where: { ...schoolFilter, status: { in: ['UNPAID', 'PARTIAL'] } },
        _sum: { total: true, paidAmount: true },
      }),
    ]);

    const studentMap = new Map(studentsBySchool.map((r) => [r.schoolId, r._count.id]));
    const teacherMap = new Map(teachersBySchool.map((r) => [r.schoolId, r._count.id]));
    const classroomMap = new Map(classroomsBySchool.map((r) => [r.schoolId, r._count.id]));
    const incomeMap = new Map(
      paymentsBySchool.map((r) => [r.schoolId, Number(r._sum.amount ?? 0)]),
    );
    const unpaidMap = new Map(
      unpaidBySchool.map((r) => [
        r.schoolId,
        Math.max(0, Number(r._sum.total ?? 0) - Number(r._sum.paidAmount ?? 0)),
      ]),
    );

    const levelCounts = new Map<string, number>();
    let activeStudents = 0;
    let activeTeachers = 0;
    let activeClassrooms = 0;
    let monthIncome = 0;
    let unpaidAmount = 0;
    let activeSchools = 0;
    let suspendedSchools = 0;

    const schoolSummaries = schools.map((s) => {
      levelCounts.set(s.institutionType, (levelCounts.get(s.institutionType) ?? 0) + 1);
      if (s.status === 'SUSPENDED') suspendedSchools++;
      else activeSchools++;

      const st = studentMap.get(s.id) ?? 0;
      const tc = teacherMap.get(s.id) ?? 0;
      const cl = classroomMap.get(s.id) ?? 0;
      const inc = incomeMap.get(s.id) ?? 0;
      const unp = unpaidMap.get(s.id) ?? 0;

      activeStudents += st;
      activeTeachers += tc;
      activeClassrooms += cl;
      monthIncome += inc;
      unpaidAmount += unp;

      return {
        id: s.id,
        name: s.name,
        institutionType: s.institutionType,
        status: s.status,
        activeStudents: st,
        activeTeachers: tc,
        activeClassrooms: cl,
        monthIncome: inc,
        unpaidAmount: unp,
      };
    });

    const schoolsByLevel = Array.from(levelCounts.entries())
      .map(([institutionType, count]) => ({ institutionType, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalSchools: schools.length,
      enabledModules,
      activeSchools,
      suspendedSchools,
      activeStudents,
      activeTeachers,
      activeClassrooms,
      monthIncome,
      unpaidAmount,
      schoolsByLevel,
      schools: schoolSummaries,
    };
  }

  async getAnalytics(scope: PlatformScope): Promise<PlatformAnalytics> {
    const ids = scopedSchoolIds(scope);
    const now = new Date();
    const { keys, start } = lastTwelveMonths(now);
    const moduleSchool: Prisma.SchoolModuleWhereInput = ids ? { schoolId: { in: ids } } : {};

    const [newSchools, adoption, levels, activeStudents, schools, activity] = await Promise.all([
      this.prisma.school.findMany({
        where: { ...schoolWhere(scope), createdAt: { gte: start } },
        select: { createdAt: true },
      }),
      this.prisma.schoolModule.groupBy({
        by: ['moduleKey'],
        where: { ...moduleSchool, enabled: true },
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
      inactiveSchools,
    };
  }
}
