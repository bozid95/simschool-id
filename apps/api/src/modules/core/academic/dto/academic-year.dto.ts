import { PartialType } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { YMD_RE } from '../../../../common/utils/dates.js';
import { Trim } from '../../../../common/utils/transforms.js';

export class CreateAcademicYearDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name!: string;

  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  startDate!: string;

  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  endDate!: string;
}

export class UpdateAcademicYearDto extends PartialType(CreateAcademicYearDto) {}

export class CreateTermDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name!: string;

  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  startDate!: string;

  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  endDate!: string;
}

export class UpdateTermDto extends PartialType(CreateTermDto) {}
