import { Controller, Get } from '@nestjs/common';
import { RequireModule } from '../../../common/decorators/require-module.decorator.js';
import { RequirePermission } from '../../../common/decorators/require-permission.decorator.js';
import { SystemUpdatesService, type UpdateStatusView } from './system-updates.service.js';

@RequireModule('core')
@Controller('system')
export class SystemUpdatesController {
  constructor(private readonly updates: SystemUpdatesService) {}

  @RequirePermission('system.module.manage')
  @Get('update-status')
  getUpdateStatus(): Promise<UpdateStatusView> {
    return this.updates.getUpdateStatus();
  }
}
