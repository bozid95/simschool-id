import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  INSTITUTION_TYPES,
  type InstitutionType,
} from '../../../common/school/institution-type.js';
import { Trim } from '../../../common/utils/transforms.js';

export class RunInitialSetupDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Nama sekolah wajib diisi' })
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(80)
  slug?: string;

  @IsIn(INSTITUTION_TYPES, { message: 'Jenis satuan pendidikan tidak dikenal' })
  institutionType!: InstitutionType;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(32)
  npsn?: string;

  @IsIn(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'], {
    message: 'Zona waktu harus WIB, WITA, atau WIT',
  })
  timezone!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Nama lengkap admin wajib diisi' })
  @MaxLength(120)
  adminName!: string;

  @Trim()
  @IsEmail({}, { message: 'Format email admin tidak valid' })
  @MaxLength(160)
  adminEmail!: string;

  @IsString()
  @MinLength(8, { message: 'Kata sandi minimal 8 karakter' })
  @MaxLength(128)
  adminPassword!: string;

  @IsOptional()
  @IsBoolean()
  telemetryOptIn?: boolean;
}
