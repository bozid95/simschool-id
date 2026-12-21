import { Module } from '@nestjs/common';
import { PlatformInsightsModule } from './insights/platform-insights.module.js';
import { PlatformSchoolsModule } from './schools/platform-schools.module.js';

@Module({
  imports: [PlatformSchoolsModule, PlatformInsightsModule],
})
export class PlatformModule {}
