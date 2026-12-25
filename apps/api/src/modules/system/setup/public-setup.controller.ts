import { Body, Controller, Get, Post } from '@nestjs/common';
import { Public } from '../../../common/decorators/public.decorator.js';
import { RateLimit } from '../../../common/rate-limit/rate-limit.decorator.js';
import { RunInitialSetupDto } from './public-setup.dto.js';
import {
  PublicSetupService,
  type SetupResultView,
  type SetupStatusView,
} from './public-setup.service.js';

@Public()
@Controller('public/setup')
export class PublicSetupController {
  constructor(private readonly setup: PublicSetupService) {}

  @Get('status')
  status(): Promise<SetupStatusView> {
    return this.setup.getStatus();
  }

  @RateLimit({ limit: 5, ttlSeconds: 300, keyBy: 'ip' })
  @Post()
  run(@Body() dto: RunInitialSetupDto): Promise<SetupResultView> {
    return this.setup.runSetup(dto);
  }
}
