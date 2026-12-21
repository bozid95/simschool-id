import { Controller, ForbiddenException, Get, Query } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Public } from '../../../common/decorators/public.decorator.js';
import { SkipRateLimit } from '../../../common/rate-limit/rate-limit.decorator.js';
import { env } from '../../../config/env.js';
import { PrismaService } from '../../../prisma/prisma.service.js';

const HOST_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

/**
 * Endpoint validasi internal untuk Caddy On-Demand TLS (`ask`).
 * Hanya mengembalikan 200 OK jika domain adalah APP_DOMAIN utama atau terdaftar
 * sebagai `customDomain` pada unit sekolah yang aktif.
 */
@Public()
@SkipRateLimit()
@ApiExcludeController()
@Controller('domains')
export class TlsAskController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('tls-ask')
  async ask(@Query('domain') rawDomain?: string): Promise<{ allowed: true }> {
    const domain = rawDomain?.trim().toLowerCase().replace(/\.$/, '') ?? '';
    if (!domain || !HOST_RE.test(domain)) {
      throw new ForbiddenException('Domain tidak valid.');
    }

    const appDomain = env.PUBLIC_APP_DOMAIN.trim().toLowerCase();
    if (appDomain && domain === appDomain) {
      return { allowed: true };
    }

    const school = await this.prisma.school.findFirst({
      where: { customDomain: domain, status: 'ACTIVE' },
      select: { id: true },
    });
    if (!school) {
      throw new ForbiddenException('Domain tidak terdaftar.');
    }

    return { allowed: true };
  }
}
