import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { PlatformScope } from './platform-scope.js';

/** Mengambil cakupan akses yang sudah diset oleh PlatformAdminGuard. */
export const CurrentPlatformScope = createParamDecorator(
  (_data: unknown, context: ExecutionContext): PlatformScope => {
    const req = context.switchToHttp().getRequest<{ platformScope?: PlatformScope }>();
    if (!req.platformScope) throw new Error('PlatformAdminGuard belum dijalankan');
    return req.platformScope;
  },
);
