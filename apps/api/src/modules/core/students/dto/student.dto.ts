import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/pagination/pagination.js';
import { Gender, GuardianRelation, StudentStatus } from '../../../../generated/prisma/enums.js';
import { YMD_RE } from '../../../../common/utils/dates.js';
import { BlankToNull, Trim } from '../../../../common/utils/transforms.js';

export class GuardianInputDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @IsOptional()
  @BlankToNull()
  @IsEmail()
  @MaxLength(150)
  email?: string | null;

  @IsOptional()
  @BlankToNull()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(20)
  @Matches(/^\d{16}$/, { message: 'NIK harus 16 digit' })
  nik?: string | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  birthYear?: number | null;

  @IsOptional()
  @BlankToNull()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(60)
  education?: string | null;

  @IsOptional()
  @BlankToNull()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(80)
  occupation?: string | null;

  @IsOptional()
  @BlankToNull()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(60)
  income?: string | null;
}

export class NewGuardianDto extends GuardianInputDto {
  @IsEnum(GuardianRelation)
  relation!: GuardianRelation;
}

export class CreateStudentDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  nis!: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @MaxLength(30)
  nisn?: string | null;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @IsEnum(Gender)
  gender!: Gender;

  @IsOptional()
  @BlankToNull()
  @Trim()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(100)
  birthPlace?: string | null;

  @IsOptional()
  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  birthDate?: string | null;

  @IsOptional()
  @IsUUID()
  classroomId?: string;

  @IsOptional()
  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  enrollmentStartDate?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => NewGuardianDto)
  guardians?: NewGuardianDto[];
}

class StudentFieldsDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  nis!: string;

  @IsOptional()
  @BlankToNull()
  @IsString()
  @MaxLength(30)
  nisn?: string | null;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @IsEnum(Gender)
  gender!: Gender;

  @IsOptional()
  @BlankToNull()
  @Trim()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(100)
  birthPlace?: string | null;

  @IsOptional()
  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  birthDate?: string | null;

  @IsEnum(StudentStatus)
  status!: StudentStatus;
}

export class UpdateStudentDto extends PartialType(StudentFieldsDto) {}

export class ListStudentsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsUUID()
  classroomId?: string;

  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;

  @IsOptional()
  @IsUUID()
  academicYearId?: string;
}

export class CreateEnrollmentDto {
  @IsUUID()
  classroomId!: string;

  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  startDate!: string;
}

export class PromotionCandidatesQueryDto {
  @IsUUID()
  classroomId!: string;
}

export class PromotionClassroomsQueryDto {
  @IsUUID()
  academicYearId!: string;
}

export class BulkPromoteStudentsDto {
  @IsUUID()
  sourceClassroomId!: string;

  @IsIn(['PROMOTE', 'TRANSFER', 'GRADUATE'])
  mode!: 'PROMOTE' | 'TRANSFER' | 'GRADUATE';

  @ValidateIf((o: BulkPromoteStudentsDto) => o.mode !== 'GRADUATE')
  @IsUUID()
  targetClassroomId?: string;

  @Matches(YMD_RE, { message: 'Format tanggal harus YYYY-MM-DD' })
  @IsDateString({ strict: true })
  startDate!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(500)
  @IsUUID(undefined, { each: true })
  studentIds!: string[];
}

export class LinkGuardianDto {
  @IsUUID()
  guardianId!: string;

  @IsEnum(GuardianRelation)
  relation!: GuardianRelation;
}

export class CreateGuardianDto extends GuardianInputDto {}

export class UpdateGuardianDto extends PartialType(GuardianInputDto) {}

export class ListGuardiansQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;
}
