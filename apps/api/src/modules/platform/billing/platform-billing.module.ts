import { Module } from '@nestjs/common';
import { PlatformAdminGuard } from '../shared/platform-admin.guard.js';
import { ModulePricesService } from './module-prices.service.js';
import { PlatformBillingController } from './platform-billing.controller.js';
import { PlatformInvoicesService } from './platform-invoices.service.js';
import { PlatformSubscriptionsService } from './platform-subscriptions.service.js';

@Module({
  controllers: [PlatformBillingController],
  providers: [
    PlatformInvoicesService,
    ModulePricesService,
    PlatformSubscriptionsService,
    PlatformAdminGuard,
  ],
})
export class PlatformBillingModule {}
