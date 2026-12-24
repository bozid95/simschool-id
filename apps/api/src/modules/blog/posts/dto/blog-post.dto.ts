import { PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/pagination/pagination.js';
import { PostStatus } from '../../../../generated/prisma/enums.js';
import { BlankToNull, Trim } from '../../../../common/utils/transforms.js';

export class CreateBlogPostDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Judul berita wajib diisi' })
  @MaxLength(200)
  title!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(140)
  slug?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string | null;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @MaxLength(400)
  excerpt?: string | null;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Isi berita wajib diisi' })
  @MaxLength(50000)
  content!: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @Matches(
    /^(https?:\/\/.+|\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg))$/i,
    {
      message: 'URL gambar sampul harus diawali http://, https://, atau hasil unggahan',
    },
  )
  @MaxLength(500)
  coverImageUrl?: string | null;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @IsOptional()
  @IsISO8601()
  publishedAt?: string | null;
}

export class UpdateBlogPostDto extends PartialType(CreateBlogPostDto) {}

export class PublishBlogPostDto {
  @IsOptional()
  @IsISO8601()
  publishedAt?: string | null;
}

export class ListBlogPostsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;
}
