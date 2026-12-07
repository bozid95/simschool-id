import { Module } from '@nestjs/common';
import { EvotingElectionsService } from './evoting-elections.service.js';
import { EvotingPortalService } from './evoting-portal.service.js';
import { EvotingController } from './evoting.controller.js';

@Module({
  controllers: [EvotingController],
  providers: [EvotingElectionsService, EvotingPortalService],
  exports: [EvotingPortalService],
})
export class EvotingModule {}
