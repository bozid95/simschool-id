import { randomUUID } from 'node:crypto';
import { mkdir, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import {
  toInstitutionType,
  type InstitutionType,
} from '../../../common/school/institution-type.js';
import { UpdateSchoolBrandingDto } from './dto/school-branding.dto.js';

export const MAX_LOGO_BYTES = 512 * 1024;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const LOGO_STORAGE_DIR = path.resolve(process.cwd(), 'storage', 'branding');
const LOGO_URL_PREFIX = '/api/public/schools/logo/';
const SAFE_LOGO_FILENAME = /^[0-9a-f-]{36}\.(png|jpg|webp)$/i;
const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};
const EXT_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
};

export type OwnershipStatus = 'NEGERI' | 'SWASTA';

function toOwnershipStatus(value: string | null): OwnershipStatus | null {
  return value === 'NEGERI' || value === 'SWASTA' ? value : null;
}

export interface SchoolBrandingView {
  id: string;
  name: string;
  npsn: string | null;
  nsm: string | null;
  ownershipStatus: OwnershipStatus | null;
  timezone: string;
  logoUrl: string | null;
  primaryColor: string | null;
  accentColor: string | null;
  institutionType: InstitutionType;
}

export interface UploadedLogoFile {
  originalname: string;
  size: number;
  buffer: Buffer;
}

export function detectImageMime(buf: Buffer): 'image/png' | 'image/jpeg' | 'image/webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'image/png';
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

function normalizeColor(raw: string | null | undefined, label: string): string | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null || raw.trim() === '') return null;
  const trimmed = raw.trim();
  if (!HEX_COLOR_RE.test(trimmed)) {
    throw new BadRequestException(`${label} harus berformat hex #RRGGBB (contoh: #1e3a8a)`);
  }
  return trimmed.toLowerCase();
}

@Injectable()
export class SchoolBrandingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getBranding(access: Access): Promise<SchoolBrandingView> {
    const school = await this.prisma.school.findUniqueOrThrow({
      where: { id: access.schoolId },
      select: {
        id: true,
        name: true,
        npsn: true,
        nsm: true,
        ownershipStatus: true,
        timezone: true,
        logoUrl: true,
        primaryColor: true,
        accentColor: true,
        institutionType: true,
      },
    });
    return {
      ...school,
      ownershipStatus: toOwnershipStatus(school.ownershipStatus),
      institutionType: toInstitutionType(school.institutionType),
    };
  }

  async updateBranding(access: Access, dto: UpdateSchoolBrandingDto): Promise<SchoolBrandingView> {
    const primaryColor = normalizeColor(dto.primaryColor, 'Warna utama');
    const accentColor = normalizeColor(dto.accentColor, 'Warna aksen');

    return this.prisma.$transaction(async (tx) => {
      const before = await tx.school.findUniqueOrThrow({
        where: { id: access.schoolId },
        select: {
          id: true,
          name: true,
          npsn: true,
          nsm: true,
          ownershipStatus: true,
          timezone: true,
          logoUrl: true,
          primaryColor: true,
          accentColor: true,
          institutionType: true,
        },
      });

      const updated = await tx.school.update({
        where: { id: access.schoolId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.npsn !== undefined ? { npsn: dto.npsn || null } : {}),
          ...(dto.nsm !== undefined ? { nsm: dto.nsm || null } : {}),
          ...(dto.ownershipStatus !== undefined
            ? { ownershipStatus: dto.ownershipStatus ?? null }
            : {}),
          ...(dto.timezone !== undefined ? { timezone: dto.timezone } : {}),
          ...(primaryColor !== undefined ? { primaryColor } : {}),
          ...(accentColor !== undefined ? { accentColor } : {}),
          ...(dto.institutionType !== undefined ? { institutionType: dto.institutionType } : {}),
        },
        select: {
          id: true,
          name: true,
          npsn: true,
          nsm: true,
          ownershipStatus: true,
          timezone: true,
          logoUrl: true,
          primaryColor: true,
          accentColor: true,
          institutionType: true,
        },
      });

      await this.audit.logAccess(tx, access, {
        action: 'system.school.branding_update',
        entity: 'school',
        entityId: access.schoolId,
        before: {
          name: before.name,
          npsn: before.npsn,
          nsm: before.nsm,
          ownershipStatus: before.ownershipStatus,
          timezone: before.timezone,
          primaryColor: before.primaryColor,
          accentColor: before.accentColor,
          institutionType: before.institutionType,
        },
        after: {
          name: updated.name,
          npsn: updated.npsn,
          nsm: updated.nsm,
          ownershipStatus: updated.ownershipStatus,
          timezone: updated.timezone,
          primaryColor: updated.primaryColor,
          accentColor: updated.accentColor,
          institutionType: updated.institutionType,
        },
      });

      return {
        ...updated,
        ownershipStatus: toOwnershipStatus(updated.ownershipStatus),
        institutionType: toInstitutionType(updated.institutionType),
      };
    });
  }

  async uploadLogo(
    access: Access,
    file: UploadedLogoFile | undefined,
  ): Promise<{ logoUrl: string }> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('File logo wajib diunggah');
    }
    if (file.size > MAX_LOGO_BYTES || file.buffer.length > MAX_LOGO_BYTES) {
      throw new BadRequestException('Ukuran file logo maksimal 512 KB');
    }

    const mime = detectImageMime(file.buffer);
    if (!mime) {
      throw new BadRequestException('Format logo harus PNG, JPG, atau WebP yang valid');
    }

    const ext = MIME_TO_EXT[mime];
    const filename = `${randomUUID()}.${ext}`;
    await mkdir(LOGO_STORAGE_DIR, { recursive: true });
    await writeFile(path.join(LOGO_STORAGE_DIR, filename), file.buffer);
    const logoUrl = `${LOGO_URL_PREFIX}${filename}`;

    let previousLogoUrl: string | null = null;
    try {
      await this.prisma.$transaction(async (tx) => {
        const before = await tx.school.findUnique({
          where: { id: access.schoolId },
          select: { logoUrl: true },
        });
        previousLogoUrl = before?.logoUrl ?? null;

        await tx.school.update({
          where: { id: access.schoolId },
          data: { logoUrl },
        });

        await this.audit.logAccess(tx, access, {
          action: 'system.school.logo_upload',
          entity: 'school',
          entityId: access.schoolId,
          after: { mime, size: file.buffer.length },
        });
      });
    } catch (err) {
      await unlink(path.join(LOGO_STORAGE_DIR, filename)).catch(() => undefined);
      throw err;
    }

    await this.removeDiskLogo(previousLogoUrl);
    return { logoUrl };
  }

  async deleteLogo(access: Access): Promise<void> {
    let previousLogoUrl: string | null = null;
    await this.prisma.$transaction(async (tx) => {
      const before = await tx.school.findUnique({
        where: { id: access.schoolId },
        select: { logoUrl: true },
      });
      previousLogoUrl = before?.logoUrl ?? null;

      await tx.school.update({
        where: { id: access.schoolId },
        data: { logoUrl: null },
      });

      await this.audit.logAccess(tx, access, {
        action: 'system.school.logo_delete',
        entity: 'school',
        entityId: access.schoolId,
      });
    });
    await this.removeDiskLogo(previousLogoUrl);
  }

  async getLogoFile(
    filename: string,
  ): Promise<{ filePath: string; mimeType: string; size: number }> {
    const match = SAFE_LOGO_FILENAME.exec(filename);
    if (!match) throw new NotFoundException('Logo tidak ditemukan');
    const filePath = path.join(LOGO_STORAGE_DIR, filename);
    try {
      const info = await stat(filePath);
      return {
        filePath,
        mimeType: EXT_TO_MIME[match[1].toLowerCase()] ?? 'application/octet-stream',
        size: info.size,
      };
    } catch {
      throw new NotFoundException('Logo tidak ditemukan');
    }
  }

  private async removeDiskLogo(logoUrl: string | null): Promise<void> {
    if (!logoUrl || !logoUrl.startsWith(LOGO_URL_PREFIX)) return;
    const filename = logoUrl.slice(LOGO_URL_PREFIX.length);
    if (!SAFE_LOGO_FILENAME.test(filename)) return;
    await unlink(path.join(LOGO_STORAGE_DIR, filename)).catch(() => undefined);
  }
}
