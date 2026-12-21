import { Module } from '@nestjs/common';
import { SystemUpdatesController } from './system-updates.controller.js';
import { SystemUpdatesService } from './system-updates.service.js';

@Module({
  controllers: [SystemUpdatesController],
  providers: [SystemUpdatesService],
})
export class SystemUpdatesModule {}
