import { Module } from '@nestjs/common';
import { DisciplineController } from './discipline.controller.js';
import { DisciplineRecapService } from './discipline-recap.service.js';
import { DisciplineRecordsService } from './discipline-records.service.js';
import { DisciplineRulesService } from './discipline-rules.service.js';
import { DisciplineStudentsService } from './discipline-students.service.js';

@Module({
  controllers: [DisciplineController],
  providers: [
    DisciplineRulesService,
    DisciplineRecordsService,
    DisciplineStudentsService,
    DisciplineRecapService,
  ],
  exports: [DisciplineStudentsService],
})
export class DisciplineModule {}
