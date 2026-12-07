import { Module } from '@nestjs/common';
import { CbtAttemptsService } from './cbt-attempts.service.js';
import { CbtExamsService } from './cbt-exams.service.js';
import { CbtQuestionsService } from './cbt-questions.service.js';
import { CbtSubjectsService } from './cbt-subjects.service.js';
import { CbtController } from './cbt.controller.js';
import { CbtGradingController } from './cbt-grading.controller.js';
import { CbtGradingService } from './cbt-grading.service.js';
import { CbtMediaController } from './cbt-media.controller.js';
import { CbtMediaService } from './cbt-media.service.js';
import { CbtImportController } from './cbt-import.controller.js';
import { CbtQuestionsImportService } from './cbt-questions-import.service.js';

@Module({
  controllers: [CbtController, CbtImportController, CbtGradingController, CbtMediaController],
  providers: [
    CbtQuestionsService,
    CbtExamsService,
    CbtAttemptsService,
    CbtQuestionsImportService,
    CbtSubjectsService,
    CbtGradingService,
    CbtMediaService,
  ],
  exports: [CbtAttemptsService, CbtMediaService],
})
export class CbtModule {}
