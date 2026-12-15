import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { Public } from '../../../common/decorators/public.decorator.js';
import { SessionOnly } from '../../../common/decorators/session-only.decorator.js';
import { RateLimit } from '../../../common/rate-limit/rate-limit.decorator.js';
import { PlatformAdminGuard } from '../../platform/shared/platform-admin.guard.js';
import { CommunityThemesService } from './community-themes.service.js';

@Public()
@RateLimit({ limit: 120, ttlSeconds: 60, keyBy: 'ip' })
@Controller('public/themes')
export class PublicCommunityThemesController {
  constructor(private readonly themes: CommunityThemesService) {}

  @Get()
  list(@Query('category') category?: string, @Query('search') search?: string) {
    return this.themes.listPublic({ category, search });
  }

  @RateLimit({ limit: 10, ttlSeconds: 600, keyBy: 'ip' })
  @Post()
  submit(@Body() body: unknown) {
    return this.themes.submitPublic(body);
  }

  @Post(':id/download')
  download(@Param('id') id: string) {
    return this.themes.recordDownload(id);
  }

  @Post(':id/install')
  install(@Param('id') id: string) {
    return this.themes.recordInstall(id);
  }
}

@SessionOnly()
@UseGuards(PlatformAdminGuard)
@Controller('platform/themes')
export class PlatformCommunityThemesController {
  constructor(private readonly themes: CommunityThemesService) {}

  @Get()
  list(@Query('status') status?: string) {
    return this.themes.listAllForPlatform(status);
  }

  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() body: unknown) {
    return this.themes.setStatusForPlatform(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.themes.deleteForPlatform(id);
  }
}
