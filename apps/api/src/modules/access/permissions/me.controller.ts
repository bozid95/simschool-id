import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentAccess } from '../../../common/decorators/current-access.decorator.js';
import { AllowPasswordChangePending } from '../../../common/decorators/allow-password-change-pending.decorator.js';
import { SessionOnly } from '../../../common/decorators/session-only.decorator.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { toInstitutionType, type InstitutionType } from '../../../common/school/institution-type.js';
import { resolveScopeForUser } from '../../platform/shared/platform-scope.js';
import type { Access } from './access.js';
import { MODULES, PERMISSION_CODES, type ModuleKey, type PermissionCode } from './permissions.js';

export interface MeResponse {
  user: { id: string; name: string; email: string };
  isPlatformAdmin: boolean;
  /** 'global' = semua sekolah, 'limited' = hanya sekolah yang ia kelola (self-hosted). */
  platformScope: 'global' | 'limited' | null;
  mustChangePassword: boolean;
  school: {
    id: string;
    name: string;
    timezone: string;
    logoUrl: string | null;
    primaryColor: string | null;
    accentColor: string | null;
    institutionType: InstitutionType;
    status: 'ACTIVE' | 'SUSPENDED';
    suspendedReason: string | null;
  };
  modules: { key: ModuleKey; name: string }[];
  permissions: PermissionCode[];
}

@ApiTags('me')
@Controller('me')
export class MeController {
  constructor(private readonly prisma: PrismaService) {}

  @SessionOnly()
  @AllowPasswordChangePending()
  @Get()
  async me(@CurrentAccess() access: Access): Promise<MeResponse> {
    const membership = await this.prisma.schoolUser.findUniqueOrThrow({
      where: { id: access.schoolUserId, schoolId: access.schoolId },
      select: {
        user: { select: { id: true, name: true, email: true, mustChangePassword: true } },
        school: {
          select: {
            id: true,
            name: true,
            timezone: true,
            logoUrl: true,
            primaryColor: true,
            accentColor: true,
            institutionType: true,
            status: true,
            suspendedReason: true,
          },
        },
      },
    });
    const scope = await resolveScopeForUser(this.prisma, access.userId);
    return {
      user: { id: membership.user.id, name: membership.user.name, email: membership.user.email },
      isPlatformAdmin: scope !== null,
      platformScope: scope === null ? null : scope.global ? 'global' : 'limited',
      mustChangePassword: membership.user.mustChangePassword,
      school: {
        ...membership.school,
        institutionType: toInstitutionType(membership.school.institutionType),
      },
      modules: MODULES.filter((m) => access.modules.has(m.key)).map((m) => ({
        key: m.key,
        name: m.name,
      })),
      permissions: PERMISSION_CODES.filter((c) => access.has(c)).sort(),
    };
  }
}
