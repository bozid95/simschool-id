import { Module } from '@nestjs/common';
import { NumberSequencesModule } from '../finance/sequences/number-sequences.module.js';
import { InventoryController } from './inventory.controller.js';
import { InventoryImportController } from './inventory-import.controller.js';
import { InventoryImportService } from './inventory-import.service.js';
import { InventoryKirService } from './inventory-kir.service.js';
import { InventoryReportsController } from './inventory-reports.controller.js';
import { InventoryItemsService } from './inventory-items.service.js';
import { InventoryLocationsService } from './inventory-locations.service.js';
import { InventoryReportsService } from './inventory-reports.service.js';

@Module({
  imports: [NumberSequencesModule],
  controllers: [InventoryController, InventoryImportController, InventoryReportsController],
  providers: [
    InventoryItemsService,
    InventoryLocationsService,
    InventoryReportsService,
    InventoryImportService,
    InventoryKirService,
  ],
})
export class InventoryModule {}
