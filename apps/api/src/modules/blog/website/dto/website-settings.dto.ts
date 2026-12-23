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
import { WEBSITE_LAYOUT_PRESETS, type WebsiteLayoutPreset } from '../website-config.js';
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
    /^(group|home|sambutan|visi-misi|program|blog|galeri|ppdb|page:[a-z0-9]+(?:-[a-z0-9]+)*|https?:\/\/\S+)$/i,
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
