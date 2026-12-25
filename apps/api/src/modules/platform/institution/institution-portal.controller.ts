import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SessionOnly } from '../../../common/decorators/session-only.decorator.js';
import { PlatformAdminGuard } from '../shared/platform-admin.guard.js';
import {
  InstitutionPortalService,
  MAX_INSTITUTION_MEDIA_BYTES,
} from './institution-portal.service.js';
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

  @Post('media')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_INSTITUTION_MEDIA_BYTES } }))
  uploadMedia(@UploadedFile() file?: { buffer: Buffer; size: number }): Promise<{ url: string }> {
    return this.service.uploadMedia(file);
  }
}
