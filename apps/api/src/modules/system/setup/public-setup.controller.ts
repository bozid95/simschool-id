import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '../../../common/decorators/public.decorator.js';
import { RateLimit } from '../../../common/rate-limit/rate-limit.decorator.js';
import { RunInitialSetupDto } from './public-setup.dto.js';
import {
  PublicSetupService,
  type SetupResultView,
  type SetupStatusView,
} from './public-setup.service.js';

function readRequestHost(req: Request): string {
  const fwd = req.headers['x-forwarded-host'];
  const raw = (Array.isArray(fwd) ? fwd[0] : fwd) || req.headers.host || '';
  return raw.split(',')[0].trim();
}

@Public()
@Controller('public/setup')
export class PublicSetupController {
  constructor(private readonly setup: PublicSetupService) {}

  @Get('status')
  status(@Req() req: Request): Promise<SetupStatusView> {
    return this.setup.getStatus(readRequestHost(req));
  }

  @RateLimit({ limit: 5, ttlSeconds: 300, keyBy: 'ip' })
  @Post()
  run(@Body() dto: RunInitialSetupDto, @Req() req: Request): Promise<SetupResultView> {
    return this.setup.runSetup(dto, readRequestHost(req));
  }
}
