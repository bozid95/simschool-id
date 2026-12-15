import { Module } from '@nestjs/common';
import { BlogCategoriesModule } from './categories/blog-categories.module.js';
import { BlogPostsModule } from './posts/blog-posts.module.js';
import { BlogPublicModule } from './public/blog-public.module.js';
import { CommunityThemesModule } from './themes/community-themes.module.js';
import { WebsiteSettingsModule } from './website/website-settings.module.js';

@Module({
  imports: [
    BlogCategoriesModule,
    BlogPostsModule,
    WebsiteSettingsModule,
    BlogPublicModule,
    CommunityThemesModule,
  ],
})
export class BlogModule {}
