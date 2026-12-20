import { Body, Controller, Get, HttpCode, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentAccess } from '../../../common/decorators/current-access.decorator.js';
import { SessionOnly } from '../../../common/decorators/session-only.decorator.js';
import type { Paginated } from '../../../common/pagination/index.js';
import type { Access } from '../../access/permissions/access.js';
import { MarkNotificationsReadDto } from '../../notifications/notifications/dto/notifications.dto.js';
import {
  NotificationsService,
  type NotificationList,
} from '../../notifications/notifications/notifications.service.js';
import { PlatformAdminGuard } from '../shared/platform-admin.guard.js';
import { CurrentPlatformScope } from '../shared/platform-scope.decorator.js';
import type { PlatformScope } from '../shared/platform-scope.js';
import {
  PlatformOverview,
  PlatformAnalytics,
  PlatformMap,
  GeocodeResult,
  PlatformActivityItem,
  PlatformActivityOptions,
} from '../shared/platform.types.js';
import { ListPlatformActivityDto } from './dto/platform-insights.dto.js';
import { PlatformActivityService } from './platform-activity.service.js';
import { PlatformInsightsService } from './platform-insights.service.js';
import { SchoolMapService } from './school-map.service.js';

@SessionOnly()
@UseGuards(PlatformAdminGuard)
@Controller('platform')
export class PlatformInsightsController {
  constructor(
    private readonly insights: PlatformInsightsService,
    private readonly map: SchoolMapService,
    private readonly notifications: NotificationsService,
    private readonly activity: PlatformActivityService,
  ) {}

  @Get('notifications')
  listNotifications(@CurrentPlatformScope() scope: PlatformScope): Promise<NotificationList> {
    return this.notifications.listForPlatform(scope.global ? undefined : scope.schoolIds);
  }

  @Post('notifications/read')
  @HttpCode(204)
  async markNotificationsRead(
    @Body() dto: MarkNotificationsReadDto,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<void> {
    await this.notifications.markPlatformRead(dto.ids, scope.global ? undefined : scope.schoolIds);
  }

  @Get('overview')
  getOverview(@CurrentPlatformScope() scope: PlatformScope): Promise<PlatformOverview> {
    return this.insights.getOverview(scope);
  }

  @Get('analytics')
  getAnalytics(@CurrentPlatformScope() scope: PlatformScope): Promise<PlatformAnalytics> {
    return this.insights.getAnalytics(scope);
  }

  @Get('map')
  getMap(@CurrentPlatformScope() scope: PlatformScope): Promise<PlatformMap> {
    return this.map.getMap(scope);
  }

  @Post('map/geocode')
  geocodeSchools(
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<GeocodeResult> {
    return this.map.geocodeSchools(access, scope);
  }

  @Get('activity')
  listActivity(
    @Query() query: ListPlatformActivityDto,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<Paginated<PlatformActivityItem>> {
    return this.activity.list(query, scope);
  }

  @Get('activity/options')
  activityOptions(@CurrentPlatformScope() scope: PlatformScope): Promise<PlatformActivityOptions> {
    return this.activity.options(scope);
  }
}
