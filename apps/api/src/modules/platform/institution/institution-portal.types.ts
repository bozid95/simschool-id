import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { DOMAIN_PATTERN } from '../../domains/school-domains/dto/domain.dto.js';

const HEX_COLOR = /^(?:|#[0-9a-fA-F]{6})$/;

export interface InstitutionPartnerItem {
  id: string;
  name: string;
  logoUrl: string;
  category: string;
  websiteUrl: string;
}

export class InstitutionPartnerItemDto {
  @IsString()
  @MaxLength(60)
  id!: string;

  @IsString()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(250_000)
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  websiteUrl?: string;
}

export interface InstitutionPortalSettings {
  name: string;
  tagline: string;
  description: string;
  primaryColor: string;
  logoUrl: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  address: string;
  phone: string;
  email: string;
  customDomain: string;
  useAsHomePage: boolean;
  partnersTitle: string;
  partners: InstitutionPartnerItem[];
}

export class UpdateInstitutionPortalDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  tagline?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'Format warna harus hex, mis. #1e3a8a' })
  primaryColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200_000)
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(700_000)
  heroImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  heroVideoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  email?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string'
      ? value
          .trim()
          .toLowerCase()
          .replace(/^https?:\/\//, '')
          .replace(/\/.*$/, '')
          .replace(/\.$/, '')
      : value,
  )
  @IsString()
  @Matches(new RegExp(`^(?:|${DOMAIN_PATTERN.source.slice(1, -1)})$`), {
    message: 'Format domain tidak valid, contoh: yayasan.sch.id',
  })
  customDomain?: string;

  @IsOptional()
  @IsBoolean()
  useAsHomePage?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  partnersTitle?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(24)
  @ValidateNested({ each: true })
  @Type(() => InstitutionPartnerItemDto)
  partners?: InstitutionPartnerItemDto[];
}

export interface InstitutionPortalAdminView extends InstitutionPortalSettings {
  appDomain: string;
  appDomainIps: string[];
}

export interface PublicInstitutionSchoolItem {
  id: string;
  name: string;
  slug: string | null;
  institutionType: string;
  address: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
  customDomain: string | null;
  hasWebsite: boolean;
  hasPpdb: boolean;
  activeStudents: number;
  latitude: number | null;
  longitude: number | null;
}

export interface PublicInstitutionPortal {
  settings: InstitutionPortalSettings;
  appDomain: string;
  schools: PublicInstitutionSchoolItem[];
}
