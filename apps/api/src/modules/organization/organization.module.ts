import { Module } from '@nestjs/common';
import { BranchesService } from './application/branches.service';
import { RoomsService } from './application/rooms.service';
import { UsersService } from './application/users.service';
import {
  BRANCH_REPOSITORY,
  ROOM_REPOSITORY,
  USER_REPOSITORY,
} from './domain/repositories';
import { DrizzleBranchRepository } from './infrastructure/drizzle-branch.repository';
import { DrizzleRoomRepository } from './infrastructure/drizzle-room.repository';
import { DrizzleUserRepository } from './infrastructure/drizzle-user.repository';
import { BranchesController } from './presentation/branches.controller';
import { RoomsController } from './presentation/rooms.controller';
import { UsersController } from './presentation/users.controller';

@Module({
  controllers: [BranchesController, RoomsController, UsersController],
  providers: [
    BranchesService,
    RoomsService,
    UsersService,
    { provide: BRANCH_REPOSITORY, useClass: DrizzleBranchRepository },
    { provide: ROOM_REPOSITORY, useClass: DrizzleRoomRepository },
    { provide: USER_REPOSITORY, useClass: DrizzleUserRepository },
  ],
  exports: [BranchesService, RoomsService, UsersService, BRANCH_REPOSITORY, USER_REPOSITORY],
})
export class OrganizationModule {}
