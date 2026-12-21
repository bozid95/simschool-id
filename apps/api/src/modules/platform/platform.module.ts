import { Module } from '@nestjs/common';
import { PlatformInsightsModule } from './insights/platform-insights.module.js';
import { InstitutionPortalModule } from './institution/institution-portal.module.js';
import { PlatformSchoolsModule } from './schools/platform-schools.module.js';

@Module({
  imports: [PlatformSchoolsModule, PlatformInsightsModule, InstitutionPortalModule],
})
export class PlatformModule {}
