import { Module } from '@nestjs/common';
import { TeacherPhotoService } from './teacher-photo.service.js';
import { TeachersImportController } from './teachers-import.controller.js';
import { TeachersImportService } from './teachers-import.service.js';
import { PublicTeacherPhotoController, TeachersController } from './teachers.controller.js';
import { TeachersService } from './teachers.service.js';

@Module({
  controllers: [TeachersImportController, TeachersController, PublicTeacherPhotoController],
  providers: [TeachersService, TeachersImportService, TeacherPhotoService],
})
export class TeachersModule {}
