import { Module } from '@nestjs/common';
import { DomainsService } from './school-domains/domains.service.js';
import { SchoolDomainController } from './school-domains/school-domain.controller.js';
import { TlsAskController } from './school-domains/tls-ask.controller.js';

@Module({
  controllers: [SchoolDomainController, TlsAskController],
  providers: [DomainsService],
  exports: [DomainsService],
})
export class DomainsModule {}
