import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  createStudentSchema,
  listStudentsQuerySchema,
  updateStudentSchema,
  uuidParamSchema,
  type CreateStudentInput,
  type ListStudentsQuery,
  type PaginatedStudentsResponse,
  type StudentDetailDto,
  type UpdateStudentInput,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { StudentsService } from '../application/students.service';

@ApiTags('Students')
@Controller('api/v1/students')
export class StudentsController {
  constructor(@Inject(StudentsService) private readonly studentsService: StudentsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT')
  @ApiOperation({ summary: 'Daftar siswa (RLS cabang; mendukung mode Guru Backup & Portal Ortu)' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listStudentsQuerySchema)) query: ListStudentsQuery,
  ): Promise<PaginatedStudentsResponse> {
    return this.studentsService.list(actor, query);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT')
  @ApiOperation({ summary: 'Detail siswa beserta wali, saudara kandung & tautan lembar UPT' })
  async getById(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Query('includeDeleted') includeDeleted?: string,
  ): Promise<StudentDetailDto> {
    return this.studentsService.getById(actor, params.id, {
      includeDeleted: includeDeleted === 'true' || includeDeleted === '1',
    });
  }

  @Post()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Daftarkan siswa baru (orang tua terdaftar atau orang tua baru inline)' })
  async create(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(createStudentSchema)) body: CreateStudentInput,
  ): Promise<StudentDetailDto> {
    return this.studentsService.create(actor, body);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Perbarui data siswa, guru utama, UPT, atau tingkat kurikulum' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateStudentSchema)) body: UpdateStudentInput,
  ): Promise<StudentDetailDto> {
    return this.studentsService.update(actor, params.id, body);
  }

  @Delete(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Hapus sementara (soft delete) data siswa' })
  async remove(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<void> {
    await this.studentsService.softDelete(actor, params.id);
  }

  @Post(':id/restore')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Pulihkan data siswa yang telah dihapus sementara' })
  async restore(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<StudentDetailDto> {
    return this.studentsService.restore(actor, params.id);
  }
}
