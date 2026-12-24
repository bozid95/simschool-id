import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  WEBSITE_ACHIEVEMENT_LEVELS,
  WEBSITE_EVENT_CATEGORIES,
  type WebsiteAchievementLevel,
  type WebsiteEventCategory,
} from '../website-config.js';
import { BlankToNull, Trim } from '../../../../common/utils/transforms.js';

export const IMAGE_URL_OR_WEBP_RE =
  /^(https?:\/\/.+|\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)|data:image\/webp;base64,[A-Za-z0-9+/=]+)$/i;

export class WebsiteStaticPageDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug halaman hanya boleh huruf kecil, angka, dan tanda hubung',
  })
  @MaxLength(60)
  slug!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30_000)
  content?: string;

  @IsOptional()
  @IsBoolean()
  showInNav?: boolean;
}

export class WebsiteGalleryPhotoDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @Matches(
    /^(https?:\/\/.+|\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg))$/i,
    { message: 'URL foto galeri harus diawali http://, https://, atau hasil unggahan' },
  )
  @MaxLength(500)
  url!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(160)
  caption?: string;
}

export class WebsiteGalleryAlbumDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(30)
  date?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => WebsiteGalleryPhotoDto)
  photos?: WebsiteGalleryPhotoDto[];
}

export class WebsiteNavItemDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  label!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @Matches(
    /^(group|home|sambutan|visi-misi|program|blog|galeri|ppdb|agenda|guru|ekskul|prestasi|unduhan|page:[a-z0-9]+(?:-[a-z0-9]+)*|https?:\/\/\S+)$/i,
    { message: 'Tujuan menu harus berupa halaman internal, grup dropdown, atau URL http(s)://' },
  )
  @MaxLength(300)
  target!: string;

  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @Trim()
  @IsString()
  @MaxLength(60)
  parentId?: string | null;
}

export class WebsiteAnnouncementDto {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(200)
  text?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(40)
  linkLabel?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^\/|^https?:\/\//i, { message: 'URL tautan tidak valid' })
  @MaxLength(300)
  linkUrl?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^\d{4}-\d{2}-\d{2}$/, { message: 'Format tanggal YYYY-MM-DD' })
  @MaxLength(20)
  expiresAt?: string;
}

export class WebsitePopupDto {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @Matches(IMAGE_URL_OR_WEBP_RE, {
    message: 'Gambar popup harus berupa URL http(s):// atau hasil unggahan',
  })
  @MaxLength(700_000)
  imageUrl?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(40)
  linkLabel?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^\/|^https?:\/\//i, { message: 'URL tautan tidak valid' })
  @MaxLength(300)
  linkUrl?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^\d{4}-\d{2}-\d{2}$/, { message: 'Format YYYY-MM-DD' })
  @MaxLength(20)
  startsAt?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^\d{4}-\d{2}-\d{2}$/, { message: 'Format YYYY-MM-DD' })
  @MaxLength(20)
  endsAt?: string;
}

export class WebsiteEventItemDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title!: string;

  @Trim()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Format tanggal YYYY-MM-DD' })
  startDate!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^\d{4}-\d{2}-\d{2}$/, { message: 'Format tanggal YYYY-MM-DD' })
  @MaxLength(20)
  endDate?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(40)
  time?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @IsIn(WEBSITE_EVENT_CATEGORIES)
  category?: WebsiteEventCategory;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(400)
  description?: string;
}

export class WebsiteCustomExtracurricularDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(80)
  coachName?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(80)
  schedule?: string;

  @IsOptional()
  @IsBoolean()
  isMandatory?: boolean;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @Matches(IMAGE_URL_OR_WEBP_RE, {
    message: 'Foto ekstrakurikuler harus berupa URL http(s):// atau hasil unggahan',
  })
  @MaxLength(350_000)
  photoUrl?: string | null;
}

export class WebsiteAchievementItemDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(140)
  title!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(120)
  studentOrTeam?: string;

  @IsOptional()
  @IsIn(WEBSITE_ACHIEVEMENT_LEVELS)
  level?: WebsiteAchievementLevel;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(10)
  year?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(60)
  category?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(300)
  description?: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @Matches(IMAGE_URL_OR_WEBP_RE, {
    message: 'Foto prestasi harus berupa URL http(s):// atau hasil unggahan',
  })
  @MaxLength(350_000)
  photoUrl?: string | null;
}

export class WebsiteDownloadItemDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(140)
  title!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(60)
  category?: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @Matches(/^https?:\/\/.+/i, { message: 'URL dokumen harus diawali http:// atau https://' })
  @MaxLength(500)
  url!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(240)
  description?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^\d{4}-\d{2}-\d{2}$/, { message: 'Format tanggal YYYY-MM-DD' })
  @MaxLength(20)
  publishedDate?: string;
}

export class WebsitePartnerItemDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  id!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @BlankToNull()
  @ValidateIf((_o, v) => v !== null && v !== undefined)
  @IsString()
  @Matches(IMAGE_URL_OR_WEBP_RE, {
    message: 'Logo mitra harus berupa URL http(s):// atau hasil unggahan',
  })
  @MaxLength(250_000)
  logoUrl?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(60)
  category?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^https?:\/\/.+/i, { message: 'URL mitra harus diawali http:// atau https://' })
  @MaxLength(300)
  websiteUrl?: string;
}
