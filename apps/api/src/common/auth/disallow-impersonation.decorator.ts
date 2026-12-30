import { SetMetadata } from '@nestjs/common';

export const DISALLOW_IMPERSONATION_KEY = 'sakura:disallow_impersonation';
export const DisallowImpersonation = () => SetMetadata(DISALLOW_IMPERSONATION_KEY, true);
