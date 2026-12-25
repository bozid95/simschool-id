import { createReadStream } from 'node:fs';
import { Controller, Get, Param, Res, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import { Public } from '../../../common/decorators/public.decorator.js';
import { InstitutionPortalService } from './institution-portal.service.js';
import type { PublicInstitutionPortal } from './institution-portal.types.js';

@Public()
@Controller('public/institution')
export class PublicInstitutionController {
  constructor(private readonly service: InstitutionPortalService) {}

  @Get('summary')
  summary(): Promise<{ useAsHomePage: boolean; customDomain: string; schoolCount: number }> {
    return this.service.getPublicSummary();
  }

  @Get('media/:filename')
  async media(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const info = await this.service.getMediaFile(filename);
    res.setHeader('Content-Type', info.mimeType);
    res.setHeader('Content-Length', String(info.size));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return new StreamableFile(createReadStream(info.filePath));
  }

  @Get()
  get(): Promise<PublicInstitutionPortal> {
    return this.service.getPublicPortal();
  }
}
