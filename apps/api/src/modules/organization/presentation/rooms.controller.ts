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
  branchIdParamSchema,
  createRoomSchema,
  listRoomsQuerySchema,
  updateRoomSchema,
  uuidParamSchema,
  type CreateRoomInput,
  type ListRoomsQuery,
  type RoomDto,
  type UpdateRoomInput,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { RoomsService } from '../application/rooms.service';
import { mapRoomToDto } from './organization.mappers';

@ApiTags('Rooms (Optional)')
@Controller('api/v1')
export class RoomsController {
  constructor(@Inject(RoomsService) private readonly roomsService: RoomsService) {}

  @Get('branches/:branchId/rooms')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Daftar ruangan opsional pada suatu cabang' })
  async listByBranch(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
    @Query(new ZodValidationPipe(listRoomsQuerySchema)) query: ListRoomsQuery,
  ): Promise<RoomDto[]> {
    const rooms = await this.roomsService.listByBranch(actor, params.branchId, query);
    return rooms.map(mapRoomToDto);
  }

  @Post('branches/:branchId/rooms')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Tambah ruangan opsional pada cabang' })
  async create(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
    @Body(new ZodValidationPipe(createRoomSchema)) body: CreateRoomInput,
  ): Promise<RoomDto> {
    const room = await this.roomsService.create(actor, params.branchId, body);
    return mapRoomToDto(room);
  }

  @Patch('rooms/:id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Perbarui data ruangan' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateRoomSchema)) body: UpdateRoomInput,
  ): Promise<RoomDto> {
    const room = await this.roomsService.update(actor, params.id, body);
    return mapRoomToDto(room);
  }

  @Delete('rooms/:id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Hapus ruangan' })
  async delete(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<void> {
    await this.roomsService.delete(actor, params.id);
  }
}
