import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsNumber,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  WEBSITE_ACHIEVEMENT_LEVELS,
  WEBSITE_EVENT_CATEGORIES,
  WEBSITE_LAYOUT_PRESETS,
  type WebsiteAchievementLevel,
  type WebsiteEventCategory,
  type WebsiteLayoutPreset,
} from '../website-config.js';
import { BlankToNull, Trim } from '../../../../common/utils/transforms.js';

export class WebsiteHighlightItemDto {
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
}

export class WebsiteProgramItemDto {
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
  @BlankToNull()
  @IsString()
  @Matches(
    /^(https?:\/\/.+|\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg))$/i,
    {
      message: 'URL gambar program harus diawali http://, https://, atau hasil unggahan',
    },
  )
  @MaxLength(500)
  imageUrl?: string | null;
}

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

const IMAGE_URL_OR_WEBP_RE =
  /^(https?:\/\/.+|\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)|data:image\/webp;base64,[A-Za-z0-9+/=]+)$/i;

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

export class UpdateWebsiteSettingsDto {
  @IsOptional()
  @IsIn(WEBSITE_LAYOUT_PRESETS)
  layoutPreset?: WebsiteLayoutPreset;

  @IsOptional()
  @Trim()
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'Warna primer harus format hex 6 digit (#rrggbb)' })
  primaryColor?: string;

  @IsOptional()
  @Trim()
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'Warna aksen harus format hex 6 digit (#rrggbb)' })
  accentColor?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(160)
  tagline?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(160)
  heroTitle?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(500)
  heroSubtitle?: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @Matches(
    /^(https?:\/\/.+|\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)|data:image\/webp;base64,[A-Za-z0-9+/=]+)$/i,
    {
      message: 'Gambar hero harus berupa URL http(s):// atau hasil unggahan',
    },
  )
  @MaxLength(700_000)
  heroImageUrl?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(120)
  principalName?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(80)
  principalTitle?: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @Matches(
    /^(https?:\/\/.+|\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)|data:image\/webp;base64,[A-Za-z0-9+/=]+)$/i,
    {
      message: 'Foto kepala sekolah harus berupa URL http(s):// atau hasil unggahan',
    },
  )
  @MaxLength(350_000)
  principalPhotoUrl?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(5000)
  principalMessage?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(1000)
  vision?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(15)
  @IsString({ each: true })
  @MaxLength(300, { each: true })
  missions?: string[];

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(400)
  address?: string;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsNumber({ maxDecimalPlaces: 6 }, { message: 'Latitude harus angka' })
  @Min(-90, { message: 'Latitude antara -90 dan 90' })
  @Max(90, { message: 'Latitude antara -90 dan 90' })
  latitude?: number | null;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsNumber({ maxDecimalPlaces: 6 }, { message: 'Longitude harus angka' })
  @Min(-180, { message: 'Longitude antara -180 dan 180' })
  @Max(180, { message: 'Longitude antara -180 dan 180' })
  longitude?: number | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(60)
  phone?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(120)
  email?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(30)
  whatsappNumber?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(240)
  whatsappMessage?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^https?:\/\/.+/i, { message: 'URL Instagram harus diawali http:// atau https://' })
  @MaxLength(200)
  socialInstagram?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^https?:\/\/.+/i, { message: 'URL YouTube harus diawali http:// atau https://' })
  @MaxLength(200)
  socialYoutube?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^https?:\/\/.+/i, { message: 'URL TikTok harus diawali http:// atau https://' })
  @MaxLength(200)
  socialTiktok?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @Matches(/^$|^https?:\/\/.+/i, { message: 'URL Facebook harus diawali http:// atau https://' })
  @MaxLength(200)
  socialFacebook?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => WebsiteHighlightItemDto)
  highlights?: WebsiteHighlightItemDto[];

  @IsOptional()
  @IsObject()
  majorMedia?: Record<string, { imageUrl?: string | null; summary?: string }>;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(60)
  programsTitle?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => WebsiteProgramItemDto)
  programs?: WebsiteProgramItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => WebsiteStaticPageDto)
  pages?: WebsiteStaticPageDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => WebsiteGalleryAlbumDto)
  albums?: WebsiteGalleryAlbumDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => WebsiteNavItemDto)
  navItems?: WebsiteNavItemDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => WebsiteAnnouncementDto)
  announcement?: WebsiteAnnouncementDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => WebsitePopupDto)
  popup?: WebsitePopupDto;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => WebsiteEventItemDto)
  events?: WebsiteEventItemDto[];

  @IsOptional()
  @IsBoolean()
  showTeachersPublic?: boolean;

  @IsOptional()
  @IsObject()
  teacherProfiles?: Record<
    string,
    { photoUrl?: string | null; roleTitle?: string; hidden?: boolean }
  >;

  @IsOptional()
  @IsBoolean()
  showExtracurricularsPublic?: boolean;

  @IsOptional()
  @IsObject()
  extracurricularExtras?: Record<
    string,
    { photoUrl?: string | null; schedule?: string; description?: string; hidden?: boolean }
  >;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => WebsiteCustomExtracurricularDto)
  customExtracurriculars?: WebsiteCustomExtracurricularDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => WebsiteAchievementItemDto)
  achievements?: WebsiteAchievementItemDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => WebsiteDownloadItemDto)
  downloads?: WebsiteDownloadItemDto[];

  @IsOptional()
  @IsString()
  @MaxLength(40_000)
  customHtml?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20_000)
  customCss?: string;

  @IsOptional()
  @IsString()
  @MaxLength(15_000)
  customHeaderHtml?: string;

  @IsOptional()
  @IsString()
  @MaxLength(15_000)
  customFooterHtml?: string;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsString()
  @MaxLength(80)
  activeCommunityThemeId?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  installedThemes?: Record<string, unknown>[];
}
