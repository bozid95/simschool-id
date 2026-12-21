import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator.js';
import { SkipRateLimit } from '../common/rate-limit/rate-limit.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Public()
@SkipRateLimit()
@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check(): Promise<{ status: 'ok'; db: 'ok' }> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException({
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database tidak dapat dihubungi. Coba lagi beberapa saat lagi.',
      });
    }
    return { status: 'ok', db: 'ok' };
  }
}
