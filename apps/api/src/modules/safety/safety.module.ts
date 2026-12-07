import { Module } from '@nestjs/common';
import { NumberSequencesModule } from '../finance/sequences/number-sequences.module.js';
import { SafetyController } from './safety.controller.js';
import { SafetyReportsService } from './safety-reports.service.js';

@Module({
  imports: [NumberSequencesModule],
  controllers: [SafetyController],
  providers: [SafetyReportsService],
  exports: [SafetyReportsService],
})
export class SafetyModule {}
