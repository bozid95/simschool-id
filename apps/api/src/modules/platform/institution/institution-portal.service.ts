import { randomUUID } from 'node:crypto';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { env } from '../../../config/env.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { resolveAppDomainIps } from '../../domains/shared/domain-dns.js';
import { detectImageMime } from '../../system/branding/school-branding.service.js';
import { effectiveLocation } from '../shared/school-location.js';
import type {
  InstitutionPartnerItem,
  InstitutionPortalAdminView,
  InstitutionPortalSettings,
  PublicInstitutionPortal,
  UpdateInstitutionPortalDto,
} from './institution-portal.types.js';

const SETTING_KEY = 'institution_portal';
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const INSTITUTION_MEDIA_DIR = path.resolve(process.cwd(), 'storage', 'institution');
const SAFE_MEDIA_FILENAME = /^[0-9a-f-]{36}\.(webp|png|jpg)$/i;
export const MAX_INSTITUTION_MEDIA_BYTES = 2 * 1024 * 1024;
const MEDIA_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/png': 'png',
  'image/jpeg': 'jpg',
};
const EXT_MIME: Record<string, string> = {
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
};

const DEFAULT_SETTINGS: InstitutionPortalSettings = {
  name: '',
  tagline: '',
  description: '',
  primaryColor: '#1e3a8a',
  logoUrl: '',
  heroImageUrl: '',
  heroVideoUrl: '',
  address: '',
  phone: '',
  email: '',
  customDomain: '',
  useAsHomePage: false,
  partnersTitle: '',
  partners: [],
};

function normalizeWebpOrUrl(raw: string, maxLen: number): string {
  const s = raw.trim();
  if (!s) return '';
  if (s.startsWith('data:image/webp;base64,')) {
    return s.length <= maxLen ? s : '';
  }
  if (s.startsWith('https://') || s.startsWith('http://') || s.startsWith('/')) {
    return s.slice(0, 500);
  }
  return '';
}

function normalizeVideoUrl(raw: string): string {
  const s = raw.trim();
  if (!s) return '';
  if (s.startsWith('https://') || s.startsWith('http://') || s.startsWith('/')) {
    return s.slice(0, 500);
  }
  return '';
}

function normalizeDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '');
}

function normalizePartners(raw: unknown): InstitutionPartnerItem[] {
  if (!Array.isArray(raw)) return [];
  const items: InstitutionPartnerItem[] = [];
  for (const entry of raw) {
    if (items.length >= 24) break;
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    const name = typeof item.name === 'string' ? item.name.trim().slice(0, 100) : '';
    if (!name) continue;
    const id =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim().slice(0, 60)
        : `partner-${items.length + 1}`;
    const rawLogo = typeof item.logoUrl === 'string' ? item.logoUrl : '';
    const rawUrl = typeof item.websiteUrl === 'string' ? item.websiteUrl.trim().slice(0, 300) : '';
    const websiteUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
    items.push({
      id,
      name,
      logoUrl: normalizeWebpOrUrl(rawLogo, 250_000),
      category: typeof item.category === 'string' ? item.category.trim().slice(0, 60) : '',
      websiteUrl,
    });
  }
  return items;
}

function normalizeSettings(raw: unknown): InstitutionPortalSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const obj = raw as Record<string, unknown>;
  const str = (key: string, max: number) =>
    typeof obj[key] === 'string' ? obj[key].trim().slice(0, max) : '';
  const rawColor = str('primaryColor', 16);
  return {
    name: str('name', 120),
    tagline: str('tagline', 180),
    description: str('description', 1000),
    primaryColor: HEX_COLOR.test(rawColor) ? rawColor : DEFAULT_SETTINGS.primaryColor,
    logoUrl: normalizeWebpOrUrl(str('logoUrl', 200_000), 200_000),
    heroImageUrl: normalizeWebpOrUrl(str('heroImageUrl', 700_000), 700_000),
    heroVideoUrl: normalizeVideoUrl(str('heroVideoUrl', 500)),
    address: str('address', 300),
    phone: str('phone', 50),
    email: str('email', 120),
    customDomain: normalizeDomain(str('customDomain', 253)),
    useAsHomePage: obj.useAsHomePage === true,
    partnersTitle: str('partnersTitle', 80),
    partners: normalizePartners(obj.partners),
  };
}

function extractBlogMeta(config: unknown): {
  address: string | null;
  latitude: number | null;
  longitude: number | null;
} {
  if (!config || typeof config !== 'object') {
    return { address: null, latitude: null, longitude: null };
  }
  const obj = config as Record<string, unknown>;
  const address = typeof obj.address === 'string' && obj.address.trim() ? obj.address.trim() : null;
  const lat =
    typeof obj.latitude === 'number' && Number.isFinite(obj.latitude) ? obj.latitude : null;
  const lng =
    typeof obj.longitude === 'number' && Number.isFinite(obj.longitude) ? obj.longitude : null;
  return { address, latitude: lat, longitude: lng };
}

@Injectable()
export class InstitutionPortalService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings(): Promise<InstitutionPortalSettings> {
    try {
      const row = await this.prisma.platformSetting.findUnique({
        where: { key: SETTING_KEY },
      });
      if (!row) return { ...DEFAULT_SETTINGS };
      return normalizeSettings(row.value);
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  async getAdminView(): Promise<InstitutionPortalAdminView> {
    const [settings, appDomainIps] = await Promise.all([
      this.getSettings(),
      resolveAppDomainIps(env.PUBLIC_APP_DOMAIN),
    ]);
    return {
      ...settings,
      appDomain: env.PUBLIC_APP_DOMAIN,
      appDomainIps,
    };
  }

  async updateSettings(input: UpdateInstitutionPortalDto): Promise<InstitutionPortalSettings> {
    const clean = normalizeSettings(input);
    const jsonValue = clean as unknown as Prisma.InputJsonValue;
    await this.prisma.platformSetting.upsert({
      where: { key: SETTING_KEY },
      create: { key: SETTING_KEY, value: jsonValue },
      update: { value: jsonValue },
    });
    return clean;
  }

  async uploadMedia(file?: { buffer: Buffer; size: number }): Promise<{ url: string }> {
    if (!file?.buffer?.length) {
      throw new BadRequestException('File gambar wajib diunggah');
    }
    if (file.size > MAX_INSTITUTION_MEDIA_BYTES) {
      throw new BadRequestException('Ukuran gambar maksimal 2 MB');
    }
    const mime = detectImageMime(file.buffer);
    if (!mime || !MEDIA_EXT[mime]) {
      throw new BadRequestException('Format gambar harus WebP, PNG, atau JPG');
    }
    const filename = `${randomUUID()}.${MEDIA_EXT[mime]}`;
    await mkdir(INSTITUTION_MEDIA_DIR, { recursive: true });
    await writeFile(path.join(INSTITUTION_MEDIA_DIR, filename), file.buffer);
    return { url: `/api/public/institution/media/${filename}` };
  }

  async getMediaFile(
    filename: string,
  ): Promise<{ filePath: string; mimeType: string; size: number }> {
    const match = SAFE_MEDIA_FILENAME.exec(filename);
    if (!match) throw new NotFoundException('Media tidak ditemukan');
    const filePath = path.join(INSTITUTION_MEDIA_DIR, filename);
    try {
      const info = await stat(filePath);
      const ext = match[1].toLowerCase();
      return { filePath, mimeType: EXT_MIME[ext] ?? 'application/octet-stream', size: info.size };
    } catch {
      throw new NotFoundException('Media tidak ditemukan');
    }
  }

  async getPublicSummary(): Promise<{
    useAsHomePage: boolean;
    customDomain: string;
    schoolCount: number;
  }> {
    const [settings, schoolCount] = await Promise.all([
      this.getSettings(),
      this.prisma.school.count({ where: { status: 'ACTIVE' } }),
    ]);
    return {
      useAsHomePage: settings.useAsHomePage,
      customDomain: settings.customDomain,
      schoolCount,
    };
  }

  async getPublicPortal(): Promise<PublicInstitutionPortal> {
    const [settings, schools, modules, studentCounts] = await Promise.all([
      this.getSettings(),
      this.prisma.school.findMany({
        where: { status: 'ACTIVE' },
        select: {
          id: true,
          name: true,
          slug: true,
          institutionType: true,
          logoUrl: true,
          primaryColor: true,
          customDomain: true,
          customDomainVerifiedAt: true,
          latitude: true,
          longitude: true,
          locationSource: true,
        },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.schoolModule.findMany({
        where: { enabled: true, moduleKey: { in: ['blog', 'ppdb'] } },
        select: { schoolId: true, moduleKey: true, config: true },
      }),
      this.prisma.student.groupBy({
        by: ['schoolId'],
        where: { status: 'ACTIVE' },
        _count: { id: true },
      }),
    ]);

    const moduleSet = new Set(modules.map((m) => `${m.schoolId}:${m.moduleKey}`));
    const blogMetaMap = new Map<
      string,
      { address: string | null; latitude: number | null; longitude: number | null }
    >();
    for (const m of modules) {
      if (m.moduleKey === 'blog') {
        blogMetaMap.set(m.schoolId, extractBlogMeta(m.config));
      }
    }
    const studentMap = new Map(studentCounts.map((s) => [s.schoolId, s._count.id]));

    return {
      settings,
      appDomain: env.PUBLIC_APP_DOMAIN,
      schools: schools.map((s) => {
        const meta = blogMetaMap.get(s.id) ?? { address: null, latitude: null, longitude: null };
        const loc = effectiveLocation(s, { latitude: meta.latitude, longitude: meta.longitude });
        return {
          id: s.id,
          name: s.name,
          slug: s.slug,
          institutionType: s.institutionType,
          address: meta.address,
          logoUrl: s.logoUrl,
          primaryColor: s.primaryColor,
          customDomain: s.customDomain && s.customDomainVerifiedAt ? s.customDomain : null,
          hasWebsite: moduleSet.has(`${s.id}:blog`),
          hasPpdb: moduleSet.has(`${s.id}:ppdb`),
          activeStudents: studentMap.get(s.id) ?? 0,
          latitude: loc?.latitude ?? null,
          longitude: loc?.longitude ?? null,
        };
      }),
    };
  }
}
