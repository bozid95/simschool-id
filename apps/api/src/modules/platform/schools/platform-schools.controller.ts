import { Body, Controller, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { CurrentAccess } from '../../../common/decorators/current-access.decorator.js';
import { SessionOnly } from '../../../common/decorators/session-only.decorator.js';
import type { Paginated } from '../../../common/pagination/index.js';
import { UuidParam } from '../../../common/pipes/uuid-param.pipe.js';
import type { BootstrapSchoolResult } from '../../../bootstrap/school.js';
import type { Access } from '../../access/permissions/access.js';
import { SetSchoolDomainDto } from '../../domains/school-domains/dto/domain.dto.js';
import { DomainsService, type DomainChangeResult } from '../../domains/school-domains/domains.service.js';
import { PlatformAdminGuard } from '../shared/platform-admin.guard.js';
import { CurrentPlatformScope } from '../shared/platform-scope.decorator.js';
import { assertInScope, type PlatformScope } from '../shared/platform-scope.js';
import {
  PlatformSchoolListItem,
  PlatformSchoolDetail,
  PlatformSchoolUser,
} from '../shared/platform.types.js';
import {
  ListPlatformSchoolsDto,
  CreatePlatformSchoolDto,
  UpdatePlatformSchoolDto,
  SuspendPlatformSchoolDto,
  TogglePlatformModuleDto,
} from './dto/platform-school.dto.js';
import { PlatformSchoolUsersService } from './platform-school-users.service.js';
import { PlatformSchoolsService } from './platform-schools.service.js';

@SessionOnly()
@UseGuards(PlatformAdminGuard)
@Controller('platform')
export class PlatformSchoolsController {
  constructor(
    private readonly schools: PlatformSchoolsService,
    private readonly users: PlatformSchoolUsersService,
    private readonly domains: DomainsService,
  ) {}

  @Get('schools')
  listSchools(
    @Query() query: ListPlatformSchoolsDto,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<Paginated<PlatformSchoolListItem>> {
    return this.schools.listSchools(query, scope);
  }

  @Get('schools/:id')
  getSchoolDetail(
    @UuidParam() id: string,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<PlatformSchoolDetail> {
    return this.schools.getSchoolDetail(id, scope);
  }

  @Post('schools')
  createSchool(
    @Body() dto: CreatePlatformSchoolDto,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<BootstrapSchoolResult> {
    return this.schools.createSchool(dto, access, scope);
  }

  @Patch('schools/:id')
  updateSchool(
    @UuidParam() id: string,
    @Body() dto: UpdatePlatformSchoolDto,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<{ id: string }> {
    return this.schools.updateSchool(id, dto, access, scope);
  }

  @Patch('schools/:id/modules/:moduleKey')
  toggleModule(
    @UuidParam() id: string,
    @Param('moduleKey') moduleKey: string,
    @Body() dto: TogglePlatformModuleDto,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<{ moduleKey: string; enabled: boolean }> {
    return this.schools.toggleModule(id, moduleKey, dto, access, scope);
  }

  @Put('schools/:id/domain')
  setSchoolDomain(
    @UuidParam() id: string,
    @Body() dto: SetSchoolDomainDto,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<DomainChangeResult> {
    assertInScope(scope, id);
    return this.domains.setByPlatform(id, dto.domain, access);
  }

  @Post('schools/:id/domain/verify')
  verifySchoolDomain(
    @UuidParam() id: string,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<{ customDomain: string; customDomainVerifiedAt: string }> {
    assertInScope(scope, id);
    return this.domains.activateByPlatform(id, access);
  }

  @Post('schools/:id/suspend')
  suspendSchool(
    @UuidParam() id: string,
    @Body() dto: SuspendPlatformSchoolDto,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<{ status: string }> {
    return this.schools.suspendSchool(id, dto, access, scope);
  }

  @Post('schools/:id/activate')
  activateSchool(
    @UuidParam() id: string,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<{ status: string }> {
    return this.schools.activateSchool(id, access, scope);
  }

  @Get('schools/:id/users')
  listSchoolUsers(
    @UuidParam() id: string,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<PlatformSchoolUser[]> {
    assertInScope(scope, id);
    return this.users.listSchoolUsers(id);
  }

  @Post('schools/:id/users/:schoolUserId/reset-password')
  resetSchoolUserPassword(
    @UuidParam() id: string,
    @UuidParam('schoolUserId') schoolUserId: string,
    @CurrentAccess() access: Access,
    @CurrentPlatformScope() scope: PlatformScope,
  ): Promise<{ temporaryPassword: string; email: string }> {
    assertInScope(scope, id);
    return this.users.resetSchoolUserPassword(id, schoolUserId, access);
  }
}
