import { Module } from '@nestjs/common';
import { AccessModule } from '../access/access.module.js';
import { GuestbookPublicController } from './guestbook-public.controller.js';
import { GuestbookPublicService } from './guestbook-public.service.js';
import { GuestbookController } from './guestbook.controller.js';
import { GuestbookService } from './guestbook.service.js';

@Module({
  imports: [AccessModule],
  controllers: [GuestbookController, GuestbookPublicController],
  providers: [GuestbookService, GuestbookPublicService],
})
export class GuestbookModule {}
