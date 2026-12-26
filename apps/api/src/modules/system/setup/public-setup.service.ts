import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { BootstrapError } from '../../../bootstrap/errors.js';
import { bootstrapSchool } from '../../../bootstrap/school.js';
import { env } from '../../../config/env.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { MODULE_KEYS } from '../../access/permissions/permissions.js';
import type { RunInitialSetupDto } from './public-setup.dto.js';

function slugifyName(name: string): string {
  const s = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return s || 'sekolah-utama';
}

export interface SetupStatusView {
  needsSetup: boolean;
  appDomain: string;
}

export interface SetupResultView {
  schoolId: string;
  name: string;
  slug: string;
  adminEmail: string;
}

function normalizeHost(raw?: string): string {
  return (raw ?? '').trim().toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
}

@Injectable()
export class PublicSetupService {
  private setupDone = false;

  constructor(private readonly prisma: PrismaService) {}

  private resolveDomain(requestHost?: string): string {
    return normalizeHost(env.PUBLIC_APP_DOMAIN) || normalizeHost(requestHost);
  }

  async getStatus(requestHost?: string): Promise<SetupStatusView> {
    const appDomain = this.resolveDomain(requestHost);
    if (!env.SELF_HOSTED || this.setupDone) {
      return { needsSetup: false, appDomain };
    }
    const [schools, users] = await Promise.all([
      this.prisma.school.count(),
      this.prisma.user.count(),
    ]);
    if (schools > 0 || users > 0) {
      this.setupDone = true;
      return { needsSetup: false, appDomain };
    }
    return { needsSetup: true, appDomain };
  }

  async runSetup(dto: RunInitialSetupDto, requestHost?: string): Promise<SetupResultView> {
    if (!env.SELF_HOSTED) {
      throw new ForbiddenException('Setup wizard hanya tersedia pada mode self-hosted.');
    }
    const status = await this.getStatus(requestHost);
    if (!status.needsSetup) {
      throw new ForbiddenException(
        'Aplikasi sudah terpasang. Silakan masuk melalui halaman login.',
      );
    }

    const slug = dto.slug?.trim() ? slugifyName(dto.slug) : slugifyName(dto.name);
    const domain = this.resolveDomain(requestHost);
    const isValidDomain =
      domain &&
      domain !== 'localhost' &&
      !domain.endsWith('.localhost') &&
      !/^[\d.]+$/.test(domain) &&
      domain.includes('.');

    try {
      const result = await bootstrapSchool(this.prisma, {
        name: dto.name.trim(),
        slug,
        institutionType: dto.institutionType,
        npsn: dto.npsn?.trim() || null,
        timezone: dto.timezone,
        modules: MODULE_KEYS,
        adminName: dto.adminName.trim(),
        adminEmail: dto.adminEmail.trim().toLowerCase(),
        adminPassword: dto.adminPassword,
        ...(isValidDomain ? { customDomain: domain } : {}),
        seedStarterData: true,
      });

      await this.prisma.user.update({
        where: { id: result.adminUserId },
        data: { mustChangePassword: false },
      });

      if (typeof dto.telemetryOptIn === 'boolean') {
        await this.prisma.platformSetting.upsert({
          where: { key: 'telemetry_opt_in' },
          create: { key: 'telemetry_opt_in', value: { enabled: dto.telemetryOptIn } },
          update: { value: { enabled: dto.telemetryOptIn } },
        });
      }

      this.setupDone = true;
      return {
        schoolId: result.schoolId,
        name: result.name,
        slug: result.slug,
        adminEmail: result.adminEmail,
      };
    } catch (err) {
      if (err instanceof BootstrapError) {
        throw new BadRequestException(err.message);
      }
      throw err;
    }
  }
}
