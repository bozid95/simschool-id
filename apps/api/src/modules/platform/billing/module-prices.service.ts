import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import { PlatformModulePrice } from '../shared/platform.types.js';
import { logPlatform } from '../shared/platform-audit.js';
import { UpdateModulePricesDto } from './dto/platform-billing.dto.js';

@Injectable()
export class ModulePricesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listModulePrices(): Promise<PlatformModulePrice[]> {
    const rows = await this.prisma.module.findMany({
      orderBy: { key: 'asc' },
      select: { key: true, name: true, monthlyPrice: true },
    });
    return rows.map((m) => ({
      moduleKey: m.key,
      name: m.name,
      monthlyPrice: m.monthlyPrice.toString(),
    }));
  }

  async updateModulePrices(
    dto: UpdateModulePricesDto,
    actor: Access,
  ): Promise<PlatformModulePrice[]> {
    await this.prisma.$transaction(async (tx) => {
      const keys = dto.items.map((i) => i.moduleKey);
      const before = await tx.module.findMany({
        where: { key: { in: keys } },
        select: { key: true, monthlyPrice: true },
      });
      if (before.length !== new Set(keys).size) {
        throw new BadRequestException('Ada modul yang belum terdaftar di katalog');
      }
      for (const item of dto.items) {
        await tx.module.update({
          where: { key: item.moduleKey },
          data: { monthlyPrice: new Prisma.Decimal(String(item.monthlyPrice)) },
        });
      }
      await logPlatform(this.audit, tx, actor, {
        schoolId: actor.schoolId,
        action: 'platform.price.update',
        entity: 'module',
        before: Object.fromEntries(before.map((b) => [b.key, b.monthlyPrice.toString()])),
        after: Object.fromEntries(dto.items.map((i) => [i.moduleKey, String(i.monthlyPrice)])),
      });
    });
    return this.listModulePrices();
  }
}
