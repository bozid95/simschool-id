import { Controller, Get } from '@nestjs/common';
import { Public } from '../../../common/decorators/public.decorator.js';
import { InstitutionPortalService } from './institution-portal.service.js';
import type { PublicInstitutionPortal } from './institution-portal.types.js';

@Public()
@Controller('public/institution')
export class PublicInstitutionController {
  constructor(private readonly service: InstitutionPortalService) {}

  @Get()
  get(): Promise<PublicInstitutionPortal> {
    return this.service.getPublicPortal();
  }
}
