import { Module } from '@nestjs/common';
import { DomainsService } from './domains.service.js';
import { SchoolDomainController } from './school-domain.controller.js';

@Module({
  controllers: [SchoolDomainController],
  providers: [DomainsService],
  exports: [DomainsService],
})
export class DomainsModule {}
