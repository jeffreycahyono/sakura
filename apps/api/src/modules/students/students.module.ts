import { Module } from '@nestjs/common';
import { OrganizationModule } from '../organization/organization.module';
import { CurriculumGradesService } from './application/curriculum-grades.service';
import { ParentsService } from './application/parents.service';
import { StudentsService } from './application/students.service';
import {
  CURRICULUM_GRADE_REPOSITORY,
  PARENT_REPOSITORY,
  STUDENT_REPOSITORY,
} from './domain/students.repositories';
import { DrizzleCurriculumGradeRepository } from './infrastructure/drizzle-curriculum-grade.repository';
import { DrizzleParentRepository } from './infrastructure/drizzle-parent.repository';
import { DrizzleStudentRepository } from './infrastructure/drizzle-student.repository';
import { CurriculumGradesController } from './presentation/curriculum-grades.controller';
import { ParentsController } from './presentation/parents.controller';
import { StudentsController } from './presentation/students.controller';

@Module({
  imports: [OrganizationModule],
  controllers: [CurriculumGradesController, ParentsController, StudentsController],
  providers: [
    CurriculumGradesService,
    ParentsService,
    StudentsService,
    { provide: CURRICULUM_GRADE_REPOSITORY, useClass: DrizzleCurriculumGradeRepository },
    { provide: PARENT_REPOSITORY, useClass: DrizzleParentRepository },
    { provide: STUDENT_REPOSITORY, useClass: DrizzleStudentRepository },
  ],
  exports: [CurriculumGradesService, ParentsService, StudentsService],
})
export class StudentsModule {}
