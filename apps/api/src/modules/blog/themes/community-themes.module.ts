import { Module } from '@nestjs/common';

import { PlatformAdminGuard } from '../../platform/shared/platform-admin.guard.js';
import {
  PlatformCommunityThemesController,
  PublicCommunityThemesController,
} from './community-themes.controller.js';
import { CommunityThemesService } from './community-themes.service.js';

@Module({
  controllers: [PublicCommunityThemesController, PlatformCommunityThemesController],
  providers: [CommunityThemesService, PlatformAdminGuard],
  exports: [CommunityThemesService],
})
export class CommunityThemesModule {}
