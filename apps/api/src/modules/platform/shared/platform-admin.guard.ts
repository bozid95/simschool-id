import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { resolveScopeForUser, type PlatformScope } from './platform-scope.js';

@Injectable()
export class PlatformAdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context
      .switchToHttp()
      .getRequest<{ access?: Access; platformScope?: PlatformScope }>();
    const access = req.access;
    if (!access) {
      throw new ForbiddenException('Akses khusus pengelola platform');
    }

    const scope = await resolveScopeForUser(this.prisma, access.userId);
    if (!scope) {
      throw new ForbiddenException('Akses khusus pengelola platform');
    }

    req.platformScope = scope;
    return true;
  }
}
