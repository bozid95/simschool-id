import { Module } from '@nestjs/common';
import { AcademicModule } from '../core/academic/academic.module.js';
import { AssignmentsService } from './assignments.service.js';
import { EmployeesService } from './employees.service.js';
import { HrisController } from './hris.controller.js';
import { StaffAttendanceController } from './staff-attendance.controller.js';
import { StaffAttendanceService } from './staff-attendance.service.js';

@Module({
  imports: [AcademicModule],
  controllers: [HrisController, StaffAttendanceController],
  providers: [EmployeesService, AssignmentsService, StaffAttendanceService],
})
export class HrisModule {}
