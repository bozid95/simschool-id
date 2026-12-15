import { Body, Controller, Get, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { CurrentAccess } from '../../../common/decorators/current-access.decorator.js';
import { SessionOnly } from '../../../common/decorators/session-only.decorator.js';
import type { Paginated } from '../../../common/pagination/index.js';
import { UuidParam } from '../../../common/pipes/uuid-param.pipe.js';
import type { SubscriptionChangeResult } from '../../../bootstrap/subscription.js';
import type { Access } from '../../access/permissions/access.js';
import { PlatformAdminGuard } from '../shared/platform-admin.guard.js';
import { PlatformModulePrice, PlatformInvoiceListItem } from '../shared/platform.types.js';
import {
  UpdateModulePricesDto,
  UpdatePlatformSubscriptionDto,
  ListPlatformInvoicesDto,
  CreatePlatformInvoiceDto,
  RecordPlatformPaymentDto,
  VoidPlatformInvoiceDto,
} from './dto/platform-billing.dto.js';
import { ModulePricesService } from './module-prices.service.js';
import { PlatformInvoicesService } from './platform-invoices.service.js';
import { PlatformSubscriptionsService } from './platform-subscriptions.service.js';

@SessionOnly()
@UseGuards(PlatformAdminGuard)
@Controller('platform')
export class PlatformBillingController {
  constructor(
    private readonly invoices: PlatformInvoicesService,
    private readonly modulePrices: ModulePricesService,
    private readonly subscriptions: PlatformSubscriptionsService,
  ) {}

  @Get('prices')
  listModulePrices(): Promise<PlatformModulePrice[]> {
    return this.modulePrices.listModulePrices();
  }

  @Put('prices')
  updateModulePrices(
    @Body() dto: UpdateModulePricesDto,
    @CurrentAccess() access: Access,
  ): Promise<PlatformModulePrice[]> {
    return this.modulePrices.updateModulePrices(dto, access);
  }

  @Patch('schools/:id/subscriptions')
  updateSubscription(
    @UuidParam() id: string,
    @Body() dto: UpdatePlatformSubscriptionDto,
    @CurrentAccess() access: Access,
  ): Promise<SubscriptionChangeResult> {
    return this.subscriptions.updateSubscription(id, dto, access);
  }

  @Get('invoices')
  listInvoices(
    @Query() query: ListPlatformInvoicesDto,
  ): Promise<Paginated<PlatformInvoiceListItem>> {
    return this.invoices.listInvoices(query);
  }

  @Post('invoices')
  createInvoice(
    @Body() dto: CreatePlatformInvoiceDto,
    @CurrentAccess() access: Access,
  ): Promise<PlatformInvoiceListItem> {
    return this.invoices.createInvoice(dto, access);
  }

  @Post('invoices/:id/payments')
  recordPayment(
    @UuidParam() id: string,
    @Body() dto: RecordPlatformPaymentDto,
    @CurrentAccess() access: Access,
  ): Promise<{ paymentId: string; invoiceStatus: string; paidAmount: string }> {
    return this.invoices.recordPayment(id, dto, access);
  }

  @Post('invoices/:id/void')
  voidInvoice(
    @UuidParam() id: string,
    @Body() dto: VoidPlatformInvoiceDto,
    @CurrentAccess() access: Access,
  ): Promise<{ status: string }> {
    return this.invoices.voidInvoice(id, dto, access);
  }
}
