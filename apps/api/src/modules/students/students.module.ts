import { Module } from '@nestjs/common';
import { OrganizationModule } from '../organization/organization.module';
import { CurriculumGradesService } from './application/curriculum-grades.service';
import { ParentsService } from './application/parents.service';
import { StudentSyncService } from './application/student-sync.service';
import { StudentsService } from './application/students.service';
import {
  AGY_ASSIST_CLIENT,
  GOOGLE_SHEETS_CLIENT,
  STUDENT_SYNC_REPOSITORY,
} from './domain/student-sync.ports';
import {
  CURRICULUM_GRADE_REPOSITORY,
  PARENT_REPOSITORY,
  STUDENT_REPOSITORY,
} from './domain/students.repositories';
import { AgyAssistAdapter } from './infrastructure/agy-assist.adapter';
import { DrizzleCurriculumGradeRepository } from './infrastructure/drizzle-curriculum-grade.repository';
import { DrizzleParentRepository } from './infrastructure/drizzle-parent.repository';
import { DrizzleStudentSyncRepository } from './infrastructure/drizzle-student-sync.repository';
import { DrizzleStudentRepository } from './infrastructure/drizzle-student.repository';
import { GoogleSheetsAdapter } from './infrastructure/google-sheets.adapter';
import { CurriculumGradesController } from './presentation/curriculum-grades.controller';
import { ParentsController } from './presentation/parents.controller';
import { StudentSyncController } from './presentation/student-sync.controller';
import { StudentsController } from './presentation/students.controller';

@Module({
  imports: [OrganizationModule],
  controllers: [
    CurriculumGradesController,
    ParentsController,
    StudentSyncController,
    StudentsController,
  ],
  providers: [
    CurriculumGradesService,
    ParentsService,
    StudentsService,
    StudentSyncService,
    { provide: CURRICULUM_GRADE_REPOSITORY, useClass: DrizzleCurriculumGradeRepository },
    { provide: PARENT_REPOSITORY, useClass: DrizzleParentRepository },
    { provide: STUDENT_REPOSITORY, useClass: DrizzleStudentRepository },
    { provide: STUDENT_SYNC_REPOSITORY, useClass: DrizzleStudentSyncRepository },
    { provide: GOOGLE_SHEETS_CLIENT, useFactory: () => new GoogleSheetsAdapter() },
    { provide: AGY_ASSIST_CLIENT, useFactory: () => new AgyAssistAdapter() },
  ],
  exports: [CurriculumGradesService, ParentsService, StudentsService, StudentSyncService],
})
export class StudentsModule {}
