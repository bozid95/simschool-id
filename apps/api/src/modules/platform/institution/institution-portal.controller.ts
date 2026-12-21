import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { SessionOnly } from '../../../common/decorators/session-only.decorator.js';
import { PlatformAdminGuard } from '../shared/platform-admin.guard.js';
import { InstitutionPortalService } from './institution-portal.service.js';
import {
  UpdateInstitutionPortalDto,
  type InstitutionPortalAdminView,
  type InstitutionPortalSettings,
} from './institution-portal.types.js';

@SessionOnly()
@UseGuards(PlatformAdminGuard)
@Controller('platform/institution')
export class InstitutionPortalController {
  constructor(private readonly service: InstitutionPortalService) {}

  @Get()
  get(): Promise<InstitutionPortalAdminView> {
    return this.service.getAdminView();
  }

  @Put()
  update(@Body() dto: UpdateInstitutionPortalDto): Promise<InstitutionPortalSettings> {
    return this.service.updateSettings(dto);
  }
}
