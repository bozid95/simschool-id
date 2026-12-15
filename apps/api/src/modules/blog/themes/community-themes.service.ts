import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { env } from '../../../config/env.js';
import type { CommunityThemeStatus, Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import {
  buildDownloadableThemeJson,
  slugifyThemeName,
  submitCommunityThemeSchema,
  updateCommunityThemeStatusSchema,
} from './community-theme.schema.js';

@Injectable()
export class CommunityThemesService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublic(params: { category?: string; search?: string }) {
    const where: Prisma.CommunityThemeWhereInput = { status: 'PUBLISHED' };
    if (params.category && params.category !== 'all') {
      where.category = params.category;
    }
    const q = params.search?.trim();
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { authorName: { contains: q, mode: 'insensitive' } },
      ];
    }

    return this.prisma.communityTheme.findMany({
      where,
      orderBy: [{ installCount: 'desc' }, { downloadCount: 'desc' }, { createdAt: 'desc' }],
      take: 100,
    });
  }

  async submitPublic(rawBody: unknown) {
    const parsed = submitCommunityThemeSchema.safeParse(rawBody);
    if (!parsed.success) {
      const msg = parsed.error.issues.map((i) => i.message).join('; ');
      throw new BadRequestException(msg || 'Format tema tidak valid');
    }

    const input = parsed.data;
    const configJson = buildDownloadableThemeJson(input);
    const fileSizeBytes = Buffer.byteLength(JSON.stringify(configJson, null, 2), 'utf8');

    const baseSlug = slugifyThemeName(input.name);
    let slug = baseSlug;
    let attempt = 1;
    while (await this.prisma.communityTheme.findUnique({ where: { slug }, select: { id: true } })) {
      attempt += 1;
      slug = `${baseSlug}-${attempt}`;
    }

    const status: CommunityThemeStatus = env.COMMUNITY_THEMES_REQUIRE_APPROVAL
      ? 'PENDING'
      : 'PUBLISHED';

    const created = await this.prisma.communityTheme.create({
      data: {
        slug,
        name: input.name,
        description: input.description,
        authorName: input.authorName,
        authorUrl: input.authorUrl,
        category: input.category,
        baseLayout: input.baseLayout,
        primaryColor: input.primaryColor,
        accentColor: input.accentColor,
        configJson,
        fileSizeBytes,
        status,
      },
    });

    return {
      theme: created,
      requiresApproval: status === 'PENDING',
    };
  }

  async recordDownload(id: string) {
    const existing = await this.prisma.communityTheme.findFirst({
      where: { id, status: 'PUBLISHED' },
    });
    if (!existing) throw new NotFoundException('Tema komunitas tidak ditemukan');

    const updated = await this.prisma.communityTheme.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });

    return {
      id: updated.id,
      slug: updated.slug,
      downloadCount: updated.downloadCount,
      fileSizeBytes: updated.fileSizeBytes,
      configJson: updated.configJson,
    };
  }

  async recordInstall(id: string) {
    const existing = await this.prisma.communityTheme.findFirst({
      where: { id, status: 'PUBLISHED' },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Tema komunitas tidak ditemukan');

    const updated = await this.prisma.communityTheme.update({
      where: { id },
      data: { installCount: { increment: 1 } },
      select: { id: true, installCount: true },
    });
    return updated;
  }

  async listAllForPlatform(status?: string) {
    const where: Prisma.CommunityThemeWhereInput = {};
    if (status === 'PUBLISHED' || status === 'PENDING' || status === 'HIDDEN') {
      where.status = status;
    }
    const items = await this.prisma.communityTheme.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      take: 200,
    });
    return {
      requireApproval: env.COMMUNITY_THEMES_REQUIRE_APPROVAL,
      items,
    };
  }

  async setStatusForPlatform(id: string, rawBody: unknown) {
    const parsed = updateCommunityThemeStatusSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new BadRequestException('Status tema tidak valid');
    }
    const existing = await this.prisma.communityTheme.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Tema komunitas tidak ditemukan');

    return this.prisma.communityTheme.update({
      where: { id },
      data: { status: parsed.data.status },
    });
  }

  async deleteForPlatform(id: string) {
    const existing = await this.prisma.communityTheme.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Tema komunitas tidak ditemukan');

    await this.prisma.communityTheme.delete({ where: { id } });
    return { deleted: true };
  }
}
