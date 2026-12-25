import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/pagination/pagination.js';
import { BlankToNull, Trim } from '../../../../common/utils/transforms.js';
import type { CbtFolderScope, CbtQuestionType } from '../../../../generated/prisma/client.js';
import { QUESTION_TYPES } from '../../questions/cbt-question-types.js';

export const FOLDER_SCOPES: readonly CbtFolderScope[] = ['PRIVATE', 'SHARED'];

export class QuestionDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Mapel wajib diisi' })
  @MaxLength(100)
  subject!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Pertanyaan wajib diisi' })
  @MaxLength(4000)
  prompt!: string;

  @IsIn(QUESTION_TYPES, { message: 'Jenis soal tidak valid' })
  type!: CbtQuestionType;

  @IsObject()
  content!: Record<string, unknown>;

  @IsObject()
  answerKey!: Record<string, unknown>;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  points?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @BlankToNull()
  @IsUUID('all', { message: 'Folder tidak valid' })
  folderId?: string | null;
}

export class ListQuestionsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  subject?: string;

  @IsOptional()
  @IsIn(['ACTIVE', 'INACTIVE', 'ALL'])
  status?: 'ACTIVE' | 'INACTIVE' | 'ALL';

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(64)
  folderId?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  includeSubfolders?: boolean;

  @IsOptional()
  @IsIn(QUESTION_TYPES, { message: 'Jenis soal tidak valid' })
  type?: CbtQuestionType;
}

export class CreateFolderDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Nama folder wajib diisi' })
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @BlankToNull()
  @IsUUID('all', { message: 'Folder induk tidak valid' })
  parentId?: string | null;

  @IsOptional()
  @IsIn(FOLDER_SCOPES, { message: 'Scope folder tidak valid' })
  scope?: CbtFolderScope;
}

export class UpdateFolderDto {
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Nama folder wajib diisi' })
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @BlankToNull()
  @IsUUID('all', { message: 'Folder induk tidak valid' })
  parentId?: string | null;

  @IsOptional()
  @IsIn(FOLDER_SCOPES, { message: 'Scope folder tidak valid' })
  scope?: CbtFolderScope;
}

export class DeleteQuestionsDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Pilih minimal satu soal' })
  @ArrayMaxSize(500, { message: 'Maksimal 500 soal per permintaan' })
  @IsUUID('all', { each: true, message: 'Soal tidak valid' })
  questionIds!: string[];
}

export class MoveQuestionsDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Pilih minimal satu soal' })
  @ArrayMaxSize(200)
  @IsUUID('all', { each: true, message: 'Soal tidak valid' })
  questionIds!: string[];

  @IsOptional()
  @BlankToNull()
  @IsUUID('all', { message: 'Folder tujuan tidak valid' })
  folderId?: string | null;
}

export class ExamDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Judul ujian wajib diisi' })
  @MaxLength(150)
  title!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Mapel wajib diisi' })
  @MaxLength(100)
  subject!: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Pilih minimal satu kelas' })
  @ArrayMaxSize(100)
  @IsUUID('all', { each: true, message: 'Kelas tidak valid' })
  classroomIds!: string[];

  @IsDateString({}, { message: 'Waktu mulai tidak valid' })
  startsAt!: string;

  @IsDateString({}, { message: 'Waktu selesai tidak valid' })
  endsAt!: string;

  @Type(() => Number)
  @IsInt({ message: 'Durasi harus bilangan bulat' })
  @Min(1, { message: 'Durasi minimal 1 menit' })
  @Max(600)
  durationMinutes!: number;

  @IsOptional()
  @IsBoolean()
  shuffleQuestions?: boolean;

  @IsOptional()
  @IsBoolean()
  shuffleOptions?: boolean;

  @IsOptional()
  @IsBoolean()
  showScore?: boolean;

  @IsOptional()
  @IsBoolean()
  partialCredit?: boolean;

  @IsOptional()
  @IsBoolean()
  requireToken?: boolean;

  @IsOptional()
  @IsBoolean()
  singleDevice?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Batas pelanggaran harus bilangan bulat' })
  @Min(0)
  @Max(50)
  maxViolations?: number;
}

export class ExamQuestionsDto {
  @IsArray()
  @ArrayMaxSize(200)
  @IsUUID('all', { each: true, message: 'Soal tidak valid' })
  questionIds!: string[];
}

export class ListExamsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(['ALL', 'DRAFT', 'UPCOMING', 'OPEN', 'CLOSED'])
  status?: 'ALL' | 'DRAFT' | 'UPCOMING' | 'OPEN' | 'CLOSED';
}

export class SaveAnswersDto {
  @IsOptional()
  @IsObject()
  answers?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(300)
  @IsUUID('all', { each: true })
  flagged?: string[];
}

export class StartExamDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(32)
  token?: string;
}

export class RecordViolationDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Jenis pelanggaran wajib diisi' })
  @MaxLength(50)
  type!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(200)
  detail?: string;
}

export class ExtendAttemptDto {
  @Type(() => Number)
  @IsInt({ message: 'Tambahan waktu harus bilangan bulat' })
  @Min(1, { message: 'Tambahan waktu minimal 1 menit' })
  @Max(120, { message: 'Tambahan waktu maksimal 120 menit' })
  minutes!: number;
}

export class RenameSubjectDto {
  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Mapel asal wajib diisi' })
  @MaxLength(100)
  from!: string;

  @Trim()
  @IsString()
  @IsNotEmpty({ message: 'Nama mapel baru wajib diisi' })
  @MaxLength(100)
  to!: string;
}

export class GradeEssaysDto {
  @IsObject()
  grades!: Record<string, unknown>;
}
