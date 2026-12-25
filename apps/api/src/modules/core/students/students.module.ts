import { Module } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service.js';
import { PromotionService } from './promotion.service.js';
import { GuardiansController } from './guardians.controller.js';
import { GuardiansService } from './guardians.service.js';
import { StudentPhotoService } from './student-photo.service.js';
import { StudentProfileService } from './student-profile.service.js';
import { PublicStudentPhotoController, StudentsController } from './students.controller.js';
import { StudentsExcelService } from './students-excel.service.js';
import { StudentsService } from './students.service.js';

@Module({
  controllers: [StudentsController, PublicStudentPhotoController, GuardiansController],
  providers: [
    StudentsService,
    StudentsExcelService,
    EnrollmentsService,
    PromotionService,
    GuardiansService,
    StudentProfileService,
    StudentPhotoService,
  ],
})
export class StudentsModule {}
