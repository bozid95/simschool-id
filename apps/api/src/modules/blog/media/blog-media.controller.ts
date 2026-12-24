import {
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentAccess } from '../../../common/decorators/current-access.decorator.js';
import { Public } from '../../../common/decorators/public.decorator.js';
import { RequireModule } from '../../../common/decorators/require-module.decorator.js';
import { RequirePermission } from '../../../common/decorators/require-permission.decorator.js';
import { RateLimit } from '../../../common/rate-limit/rate-limit.decorator.js';
import type { Access } from '../../access/permissions/access.js';
import {
  BlogMediaService,
  MAX_BLOG_IMAGE_BYTES,
  type UploadedBlogImage,
} from './blog-media.service.js';

@RequireModule('blog')
@Controller('blog/media')
export class BlogMediaController {
  constructor(private readonly media: BlogMediaService) {}

  @RequirePermission('blog.post.write')
  @Get()
  list(@CurrentAccess() access: Access) {
    return this.media.listMedia(access);
  }

  @RequirePermission('blog.post.write')
  @RateLimit({ limit: 60, ttlSeconds: 5 * 60, keyBy: 'user' })
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_BLOG_IMAGE_BYTES } }))
  upload(@CurrentAccess() access: Access, @UploadedFile() file: UploadedBlogImage | undefined) {
    return this.media.upload(access, file);
  }

  @RequirePermission('blog.post.write')
  @Delete(':filename')
  remove(@CurrentAccess() access: Access, @Param('filename') filename: string) {
    return this.media.deleteMedia(access, filename);
  }

  @RequirePermission('blog.category.manage')
  @Post('cleanup')
  cleanup(@CurrentAccess() access: Access) {
    return this.media.cleanupUnused(access);
  }
}

@Public()
@Controller('public/blog/media')
export class PublicBlogMediaController {
  constructor(private readonly media: BlogMediaService) {}

  @Get(':schoolId/:filename')
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async file(
    @Param('schoolId') schoolId: string,
    @Param('filename') filename: string,
  ): Promise<StreamableFile> {
    const { buffer, mimeType } = await this.media.readPublicFile(schoolId, filename);
    return new StreamableFile(buffer, { type: mimeType, disposition: 'inline' });
  }
}
