import { Module } from '@nestjs/common';
import { AccessModule } from '../access/access.module.js';
import { AcademicFilesController } from './academic-files.controller.js';
import { AcademicImportService } from './academic-import.service.js';
import { AcademicLedgerService } from './academic-ledger.service.js';
import { AcademicRecordsController } from './academic.controller.js';
import { ExtracurricularsController } from './extracurriculars.controller.js';
import { ExtracurricularsService } from './extracurriculars.service.js';
import { GradesService } from './grades.service.js';
import { ReportCardBuilderService } from './report-card-builder.service.js';
import { ReportCardsService } from './report-cards.service.js';
import { SubjectsService } from './subjects.service.js';

@Module({
  imports: [AccessModule],
  controllers: [AcademicRecordsController, AcademicFilesController, ExtracurricularsController],
  providers: [
    SubjectsService,
    GradesService,
    ReportCardBuilderService,
    ReportCardsService,
    AcademicImportService,
    AcademicLedgerService,
    ExtracurricularsService,
  ],
  exports: [ReportCardsService],
})
export class AcademicRecordsModule {}
