import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Matches,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/pagination/pagination.js';
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_PATTERN,
  PASSWORD_RULE_MESSAGE,
} from '../../../auth/session/password.js';
import { BlankToNull, Trim } from '../../../../common/utils/transforms.js';

export class ListTeachersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(['ACTIVE', 'INACTIVE'])
  status?: 'ACTIVE' | 'INACTIVE';

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class CreateTeacherDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Nama guru wajib diisi' })
  @MaxLength(150)
  name!: string;

  @IsIn(['MALE', 'FEMALE'], { message: 'Jenis kelamin harus MALE atau FEMALE' })
  gender!: 'MALE' | 'FEMALE';

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(40)
  nip?: string | null;

  @IsOptional()
  @BlankToNull()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(40)
  @Matches(/^\d{16}$/, { message: 'NUPTK harus terdiri dari 16 digit angka' })
  nuptk?: string | null;

  @IsOptional()
  @BlankToNull()
  @ValidateIf((_, v) => v !== null && v !== undefined)
  @IsString()
  @MaxLength(20)
  @Matches(/^\d{16}$/, { message: 'NIK harus terdiri dari 16 digit angka' })
  nik?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(30)
  pegId?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(60)
  ptkType?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @IsOptional()
  @BlankToNull()
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(120)
  email?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(40)
  employmentType?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  subjectSpecialty?: string | null;

  @IsOptional()
  @IsIn(['ACTIVE', 'INACTIVE'])
  status?: 'ACTIVE' | 'INACTIVE';
}

export class UpdateTeacherDto extends PartialType(CreateTeacherDto) {}

export class TeacherRoleAssignmentDto {
  @IsUUID('all')
  roleId!: string;

  @IsIn(['CLASSROOM'])
  scopeType!: 'CLASSROOM';

  @IsUUID('all')
  classroomId!: string;
}

export class ProvisionTeacherAccountDto {
  @IsOptional()
  @Trim()
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(120)
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH, { message: PASSWORD_RULE_MESSAGE })
  @Matches(PASSWORD_PATTERN, { message: PASSWORD_RULE_MESSAGE })
  @MaxLength(100)
  password?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  roleIds?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TeacherRoleAssignmentDto)
  assignments?: TeacherRoleAssignmentDto[];
}
