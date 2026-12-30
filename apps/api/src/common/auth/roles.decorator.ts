import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '@sakura/shared';

export const ROLES_KEY = 'sakura:roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
