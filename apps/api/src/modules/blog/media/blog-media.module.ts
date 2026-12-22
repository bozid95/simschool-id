import { Module } from '@nestjs/common';
import { BlogMediaController, PublicBlogMediaController } from './blog-media.controller.js';
import { BlogMediaService } from './blog-media.service.js';

@Module({
  controllers: [BlogMediaController, PublicBlogMediaController],
  providers: [BlogMediaService],
})
export class BlogMediaModule {}
