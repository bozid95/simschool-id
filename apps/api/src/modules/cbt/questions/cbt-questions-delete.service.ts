import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import type { DeleteQuestionsDto } from '../shared/dto/cbt.dto.js';
import { mediaIds, readContent } from './cbt-question-types.js';

const STORAGE_ROOT = path.resolve(process.cwd(), 'storage', 'cbt');

export type SkipReason = 'USED_IN_EXAM' | 'NOT_FOUND';

@Injectable()
export class CbtQuestionsDeleteService {
  private readonly logger = new Logger(CbtQuestionsDeleteService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async removeMany(access: Access, dto: DeleteQuestionsDto) {
    const questionIds = [...new Set(dto.questionIds)];
    const rows = await this.prisma.cbtQuestion.findMany({
      where: { schoolId: access.schoolId, id: { in: questionIds } },
      select: {
        id: true,
        folderId: true,
        content: true,
        _count: { select: { examQuestions: true } },
      },
    });
    const found = new Map(rows.map((r) => [r.id, r]));
    const skipped: { id: string; reason: SkipReason }[] = [];
    const deletable: typeof rows = [];
    for (const id of questionIds) {
      const row = found.get(id);
      if (!row) skipped.push({ id, reason: 'NOT_FOUND' });
      else if (row._count.examQuestions > 0) skipped.push({ id, reason: 'USED_IN_EXAM' });
      else deletable.push(row);
    }

    let deletedCount = 0;
    if (deletable.length > 0) {
      const ids = deletable.map((r) => r.id);
      deletedCount = await this.prisma.$transaction(async (tx) => {
        // Re-check exam usage inside the transaction; examQuestions has no cascade.
        const res = await tx.cbtQuestion.deleteMany({
          where: { schoolId: access.schoolId, id: { in: ids }, examQuestions: { none: {} } },
        });
        await this.audit.logAccess(tx, access, {
          action: 'cbt.question.delete',
          entity: 'cbt_question',
          entityId: deletable[0]?.folderId ?? access.schoolId,
          before: { questionIds, count: questionIds.length },
          after: { deletedCount: res.count, skippedCount: questionIds.length - res.count },
        });
        return res.count;
      });
      const candidates = [
        ...new Set(deletable.flatMap((r) => mediaIds(readContent(r.content).media).all)),
      ];
      if (candidates.length > 0) await this.cleanupMedia(access.schoolId, candidates);
    }
    return { deletedCount, skipped, skippedCount: skipped.length };
  }

  /** Best-effort: remove media no longer referenced by any question of the school. */
  private async cleanupMedia(schoolId: string, ids: string[]) {
    try {
      const orphans = await this.prisma.$queryRaw<{ id: string; storedName: string }[]>`
        SELECT m."id"::text AS "id", m."stored_name" AS "storedName"
        FROM "cbt_media" m
        WHERE m."school_id" = ${schoolId}::uuid
          AND m."id"::text = ANY(${ids}::text[])
          AND NOT EXISTS (
            SELECT 1 FROM "cbt_questions" q
            WHERE q."school_id" = m."school_id"
              AND position(m."id"::text in q."content"::text) > 0
          )
      `;
      for (const o of orphans) {
        try {
          await this.prisma.cbtMedia.deleteMany({ where: { id: o.id, schoolId } });
          await unlink(path.join(STORAGE_ROOT, o.storedName)).catch((e: NodeJS.ErrnoException) => {
            if (e.code !== 'ENOENT') throw e;
          });
        } catch (err) {
          this.logger.warn(`Gagal menghapus media ${o.id}: ${String(err)}`);
        }
      }
    } catch (err) {
      this.logger.warn(`Gagal membersihkan media yatim: ${String(err)}`);
    }
  }
}
