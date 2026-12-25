import { Module } from '@nestjs/common';
import {
  PublicSchoolLogoController,
  SchoolBrandingController,
} from './school-branding.controller.js';
import { SchoolBrandingService } from './school-branding.service.js';

@Module({
  controllers: [SchoolBrandingController, PublicSchoolLogoController],
  providers: [SchoolBrandingService],
})
export class SchoolBrandingModule {}
