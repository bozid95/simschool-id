import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';

@Injectable()
export class PlatformUsageService {
  constructor(private readonly prisma: PrismaService) {}

  async forSchools(schoolIds: string[]) {
    if (schoolIds.length === 0) {
      return { students: new Map<string, number>(), lastActive: new Map<string, Date>() };
    }
    const [studentAggs, activityAggs] = await Promise.all([
      this.prisma.student.groupBy({
        by: ['schoolId'],
        where: { schoolId: { in: schoolIds }, status: 'ACTIVE' },
        _count: { id: true },
      }),
      this.prisma.$queryRaw<{ school_id: string; last_at: Date | null }[]>`
        SELECT s.id::text AS school_id,
               (SELECT max(a.created_at) FROM audit_logs a WHERE a.school_id = s.id) AS last_at
        FROM schools s
        WHERE s.id = ANY(${schoolIds}::uuid[])`,
    ]);
    return {
      students: new Map(studentAggs.map((r) => [r.schoolId, r._count.id])),
      lastActive: new Map(
        activityAggs.filter((r) => r.last_at !== null).map((r) => [r.school_id, r.last_at as Date]),
      ),
    };
  }
}
