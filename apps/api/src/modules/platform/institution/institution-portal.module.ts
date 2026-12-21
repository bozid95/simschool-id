import { Module } from '@nestjs/common';
import { PlatformSharedModule } from '../shared/platform-shared.module.js';
import { InstitutionPortalController } from './institution-portal.controller.js';
import { InstitutionPortalService } from './institution-portal.service.js';
import { PublicInstitutionController } from './public-institution.controller.js';

@Module({
  imports: [PlatformSharedModule],
  controllers: [InstitutionPortalController, PublicInstitutionController],
  providers: [InstitutionPortalService],
  exports: [InstitutionPortalService],
})
export class InstitutionPortalModule {}
