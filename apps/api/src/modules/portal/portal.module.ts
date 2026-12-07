import { Module } from '@nestjs/common';
import { AcademicRecordsModule } from '../academic/academic-records.module.js';
import { AccessModule } from '../access/access.module.js';
import { CbtModule } from '../cbt/cbt.module.js';
import { AttendanceModule } from '../attendance/attendance.module.js';
import { DisciplineModule } from '../discipline/discipline.module.js';
import { EvotingModule } from '../evoting/evoting.module.js';
import { StatementsModule } from '../finance/statements/statements.module.js';
import { SavingsStatementModule } from '../savings/statement/savings-statement.module.js';
import { LetterheadModule } from '../system/letterhead/letterhead.module.js';
import { LibraryModule } from '../library/library.module.js';
import { SafetyModule } from '../safety/safety.module.js';
import { HabitsModule } from '../habits/habits.module.js';
import { AlumniModule } from '../alumni/alumni.module.js';
import { PortalAlumniController } from './portal-alumni.controller.js';
import { PortalHabitsController } from './portal-habits.controller.js';
import { PortalSafetyController } from './portal-safety.controller.js';
import { PortalCbtMediaController } from './portal-cbt-media.controller.js';
import { PortalModulesController } from './portal-modules.controller.js';
import { PortalController } from './portal.controller.js';
import { PortalFinanceService } from './portal-finance.service.js';
import { PortalSavingsService } from './portal-savings.service.js';
import { PortalService } from './portal.service.js';
import { StudentSessionGuard } from './student-session.guard.js';

@Module({
  imports: [
    AcademicRecordsModule,
    AccessModule,
    AttendanceModule,
    CbtModule,
    DisciplineModule,
    EvotingModule,
    LetterheadModule,
    LibraryModule,
    SafetyModule,
    HabitsModule,
    AlumniModule,
    StatementsModule,
    SavingsStatementModule,
  ],
  controllers: [
    PortalController,
    PortalModulesController,
    PortalCbtMediaController,
    PortalSafetyController,
    PortalHabitsController,
    PortalAlumniController,
  ],
  providers: [PortalService, PortalFinanceService, PortalSavingsService, StudentSessionGuard],
})
export class PortalModule {}
