import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CbtFolderScope, Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import type { CreateFolderDto, UpdateFolderDto } from '../shared/dto/cbt.dto.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface CbtFolderView {
  id: string;
  parentId: string | null;
  name: string;
  scope: CbtFolderScope;
  ownerId: string;
  isOwner: boolean;
  directQuestionCount: number;
  totalQuestionCount: number;
  createdAt: Date;
}

@Injectable()
export class CbtFoldersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private visibleWhere(access: Access): Prisma.CbtFolderWhereInput {
    return {
      schoolId: access.schoolId,
      OR: [{ scope: 'SHARED' }, { scope: 'PRIVATE', ownerId: access.userId }],
    };
  }

  async assertAccessible(access: Access, folderId: string) {
    if (!UUID_RE.test(folderId)) {
      throw new BadRequestException('ID folder tidak valid');
    }
    const folder = await this.prisma.cbtFolder.findFirst({
      where: { id: folderId, schoolId: access.schoolId },
    });
    if (!folder) throw new NotFoundException('Folder tidak ditemukan');
    if (folder.scope === 'PRIVATE' && folder.ownerId !== access.userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke folder pribadi ini');
    }
    return folder;
  }

  async list(access: Access): Promise<{ folders: CbtFolderView[]; unfiledCount: number }> {
    const [rows, grouped] = await Promise.all([
      this.prisma.cbtFolder.findMany({
        where: this.visibleWhere(access),
        orderBy: [{ scope: 'asc' }, { name: 'asc' }],
      }),
      this.prisma.cbtQuestion.groupBy({
        by: ['folderId'],
        where: { schoolId: access.schoolId, isActive: true },
        _count: { _all: true },
      }),
    ]);

    const directMap = new Map<string, number>();
    let unfiledCount = 0;
    for (const g of grouped) {
      if (g.folderId === null) {
        unfiledCount = g._count._all;
      } else {
        directMap.set(g.folderId, g._count._all);
      }
    }

    const childrenMap = new Map<string, string[]>();
    for (const r of rows) {
      if (r.parentId) {
        const list = childrenMap.get(r.parentId);
        if (list) list.push(r.id);
        else childrenMap.set(r.parentId, [r.id]);
      }
    }

    const totalCache = new Map<string, number>();
    const totalOf = (id: string, visiting = new Set<string>()): number => {
      const cached = totalCache.get(id);
      if (cached !== undefined) return cached;
      if (visiting.has(id)) return 0;
      visiting.add(id);
      let total = directMap.get(id) ?? 0;
      for (const childId of childrenMap.get(id) ?? []) {
        total += totalOf(childId, visiting);
      }
      visiting.delete(id);
      totalCache.set(id, total);
      return total;
    };

    const folders: CbtFolderView[] = rows.map((f) => ({
      id: f.id,
      parentId: f.parentId,
      name: f.name,
      scope: f.scope,
      ownerId: f.ownerId,
      isOwner: f.ownerId === access.userId,
      directQuestionCount: directMap.get(f.id) ?? 0,
      totalQuestionCount: totalOf(f.id),
      createdAt: f.createdAt,
    }));

    return { folders, unfiledCount };
  }

  private async assertUniqueName(
    schoolId: string,
    parentId: string | null,
    scope: CbtFolderScope,
    ownerId: string | null,
    name: string,
    excludeId?: string,
  ) {
    const existing = await this.prisma.cbtFolder.findFirst({
      where: {
        schoolId,
        parentId,
        scope,
        ...(scope === 'PRIVATE' && ownerId ? { ownerId } : {}),
        name: { equals: name, mode: 'insensitive' },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('Nama folder sudah digunakan di lokasi ini');
    }
  }

  private async collectDescendants(
    schoolId: string,
    rootId: string,
    access?: Access,
  ): Promise<string[]> {
    const rows = await this.prisma.cbtFolder.findMany({
      where: access ? this.visibleWhere(access) : { schoolId },
      select: { id: true, parentId: true },
    });
    const childrenMap = new Map<string, string[]>();
    for (const r of rows) {
      if (r.parentId) {
        const list = childrenMap.get(r.parentId);
        if (list) list.push(r.id);
        else childrenMap.set(r.parentId, [r.id]);
      }
    }
    const result: string[] = [];
    const visited = new Set<string>([rootId]);
    const queue: string[] = [...(childrenMap.get(rootId) ?? [])];
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current)) continue;
      visited.add(current);
      result.push(current);
      for (const childId of childrenMap.get(current) ?? []) {
        queue.push(childId);
      }
    }
    return result;
  }

  async descendantIds(access: Access, folderId: string): Promise<string[]> {
    await this.assertAccessible(access, folderId);
    const descendants = await this.collectDescendants(access.schoolId, folderId, access);
    return [folderId, ...descendants];
  }

  async create(access: Access, dto: CreateFolderDto): Promise<CbtFolderView> {
    const name = dto.name.trim();
    const parentId = dto.parentId ?? null;
    let scope: CbtFolderScope = dto.scope ?? 'PRIVATE';

    if (parentId) {
      const parent = await this.assertAccessible(access, parentId);
      scope = parent.scope;
    }

    await this.assertUniqueName(
      access.schoolId,
      parentId,
      scope,
      scope === 'PRIVATE' ? access.userId : null,
      name,
    );

    const created = await this.prisma.$transaction(async (tx) => {
      const row = await tx.cbtFolder.create({
        data: {
          schoolId: access.schoolId,
          parentId,
          name,
          scope,
          ownerId: access.userId,
        },
      });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.folder.create',
        entity: 'cbt_folder',
        entityId: row.id,
        after: { name: row.name, parentId: row.parentId, scope: row.scope },
      });
      return row;
    });

    return {
      id: created.id,
      parentId: created.parentId,
      name: created.name,
      scope: created.scope,
      ownerId: created.ownerId,
      isOwner: created.ownerId === access.userId,
      directQuestionCount: 0,
      totalQuestionCount: 0,
      createdAt: created.createdAt,
    };
  }

  async update(access: Access, id: string, dto: UpdateFolderDto) {
    const folder = await this.assertAccessible(access, id);
    const nextName = dto.name !== undefined ? dto.name.trim() : folder.name;
    let nextParentId = dto.parentId !== undefined ? dto.parentId : folder.parentId;
    let nextScope: CbtFolderScope = dto.scope ?? folder.scope;

    const parentChanged = dto.parentId !== undefined && dto.parentId !== folder.parentId;
    const scopeExplicitlyChanged = dto.scope !== undefined && dto.scope !== folder.scope;
    const descendants =
      parentChanged || scopeExplicitlyChanged
        ? await this.collectDescendants(access.schoolId, id)
        : [];

    if (parentChanged && nextParentId !== null) {
      if (nextParentId === id) {
        throw new BadRequestException('Folder tidak dapat dipindahkan ke dalam dirinya sendiri');
      }
      const newParent = await this.assertAccessible(access, nextParentId);
      if (descendants.includes(nextParentId)) {
        throw new BadRequestException(
          'Folder tidak dapat dipindahkan ke dalam subfoldernya sendiri',
        );
      }
      nextScope = newParent.scope;
    } else if (scopeExplicitlyChanged && nextParentId !== null) {
      const currentParent = await this.prisma.cbtFolder.findFirst({
        where: { id: nextParentId, schoolId: access.schoolId },
        select: { scope: true },
      });
      if (!currentParent || currentParent.scope !== nextScope) {
        nextParentId = null;
      }
    }

    const becomingPrivate = nextScope === 'PRIVATE' && folder.scope === 'SHARED';
    const nextOwnerId = becomingPrivate ? access.userId : folder.ownerId;

    await this.assertUniqueName(
      access.schoolId,
      nextParentId,
      nextScope,
      nextScope === 'PRIVATE' ? nextOwnerId : null,
      nextName,
      id,
    );

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.cbtFolder.update({
        where: { id },
        data: {
          name: nextName,
          parentId: nextParentId,
          scope: nextScope,
          ownerId: nextOwnerId,
        },
      });
      if (nextScope !== folder.scope && descendants.length > 0) {
        await tx.cbtFolder.updateMany({
          where: { schoolId: access.schoolId, id: { in: descendants } },
          data: {
            scope: nextScope,
            ...(becomingPrivate ? { ownerId: access.userId } : {}),
          },
        });
      }
      await this.audit.logAccess(tx, access, {
        action: 'cbt.folder.update',
        entity: 'cbt_folder',
        entityId: id,
        before: { name: folder.name, parentId: folder.parentId, scope: folder.scope },
        after: { name: row.name, parentId: row.parentId, scope: row.scope },
      });
      return row;
    });

    return {
      id: updated.id,
      parentId: updated.parentId,
      name: updated.name,
      scope: updated.scope,
      ownerId: updated.ownerId,
      isOwner: updated.ownerId === access.userId,
      createdAt: updated.createdAt,
    };
  }

  async remove(access: Access, id: string) {
    const folder = await this.assertAccessible(access, id);
    const [children, activeQuestions] = await Promise.all([
      this.prisma.cbtFolder.count({ where: { parentId: id, schoolId: access.schoolId } }),
      this.prisma.cbtQuestion.count({
        where: { folderId: id, schoolId: access.schoolId, isActive: true },
      }),
    ]);
    if (children > 0 || activeQuestions > 0) {
      throw new BadRequestException(
        'Folder masih berisi subfolder atau soal aktif. Pindahkan, nonaktifkan, atau hapus isinya terlebih dahulu.',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.cbtQuestion.updateMany({
        where: { folderId: id, schoolId: access.schoolId, isActive: false },
        data: { folderId: null },
      });
      await tx.cbtFolder.delete({ where: { id } });
      await this.audit.logAccess(tx, access, {
        action: 'cbt.folder.delete',
        entity: 'cbt_folder',
        entityId: id,
        before: { name: folder.name, parentId: folder.parentId, scope: folder.scope },
      });
    });

    return { deleted: true, id };
  }
}
