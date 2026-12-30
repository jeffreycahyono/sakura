import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  listUsersQuerySchema,
  updateUserSchema,
  uuidParamSchema,
  type CreateStaffUserInput,
  type ListUsersQuery,
  type PaginatedUsersResponse,
  type UpdateUserInput,
  type UserDto,
} from '@sakura/shared';
import { z } from 'zod';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { StorageService } from '../../storage/application/storage.service';
import { UsersService } from '../application/users.service';
import { ParentCreationForbiddenError } from '../domain/organization.policies';
import type { UserEntity } from '../domain/repositories';
import { mapUserToDto } from './organization.mappers';
import { createStaffUserSchema, USER_ROLES } from '@sakura/shared';

/**
 * Accept the raw role string at the pipe level so bare `PARENT` creation returns
 * a domain-specific 422 Unprocessable Entity (per plan §Agreed Decisions #4)
 * rather than a generic 400 Bad Request.
 */
const createUserEndpointSchema = z.object({
  role: z.enum(USER_ROLES),
  branchId: z.unknown().optional(),
  fullName: z.unknown().optional(),
  nickname: z.unknown().optional(),
  email: z.unknown().optional(),
  phoneWhatsapp: z.unknown().optional(),
  teacherSpecialization: z.unknown().optional(),
  signatureImageUrl: z.unknown().optional(),
  password: z.unknown().optional(),
  isActive: z.unknown().optional(),
});

@ApiTags('Users (Staff)')
@Controller('api/v1/users')
export class UsersController {
  constructor(
    @Inject(UsersService) private readonly usersService: UsersService,
    @Inject(StorageService) private readonly storageService: StorageService,
  ) {}

  private async toDto(user: UserEntity): Promise<UserDto> {
    const signatureImageSignedUrl = await this.storageService.resolveSignedUrlForKey(
      user.signatureImageUrl,
    );
    return mapUserToDto(user, { signatureImageSignedUrl });
  }

  @Get()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Daftar pengguna/staf dengan filter & paginasi' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listUsersQuerySchema)) query: ListUsersQuery,
  ): Promise<PaginatedUsersResponse> {
    return this.usersService.list(actor, query);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Detail pengguna' })
  async getById(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<UserDto> {
    const user = await this.usersService.getById(actor, params.id);
    return this.toDto(user);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Tambah akun staf (SUPER_ADMIN, OWNER, BRANCH_ADMIN, atau TEACHER)' })
  async create(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(createUserEndpointSchema)) rawBody: Record<string, unknown>,
  ): Promise<UserDto> {
    if (rawBody.role === 'PARENT') {
      throw new ParentCreationForbiddenError(
        'Akun Orang Tua (PARENT) hanya dapat dibuat bersama profil keluarga melalui Domain 2 (Eager User Creation).',
      );
    }

    const validated: CreateStaffUserInput = new ZodValidationPipe(createStaffUserSchema).transform(
      rawBody,
    );
    const created = await this.usersService.create(actor, validated);
    return this.toDto(created);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Perbarui profil, peran, cabang, atau status aktif pengguna' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateUserSchema)) body: UpdateUserInput,
  ): Promise<UserDto> {
    const updated = await this.usersService.update(actor, params.id, body);
    return this.toDto(updated);
  }
}
