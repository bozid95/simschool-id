import { Module } from '@nestjs/common';
import { PublicSetupController } from './public-setup.controller.js';
import { PublicSetupService } from './public-setup.service.js';

@Module({
  controllers: [PublicSetupController],
  providers: [PublicSetupService],
})
export class PublicSetupModule {}
