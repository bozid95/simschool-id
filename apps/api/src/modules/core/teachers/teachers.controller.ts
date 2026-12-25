import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { excelStream } from '../../../common/excel/excel.util.js';
import { CurrentAccess } from '../../../common/decorators/current-access.decorator.js';
import { Public } from '../../../common/decorators/public.decorator.js';
import { RequireModule } from '../../../common/decorators/require-module.decorator.js';
import { RequirePermission } from '../../../common/decorators/require-permission.decorator.js';
import { UuidParam } from '../../../common/pipes/uuid-param.pipe.js';
import { RateLimit } from '../../../common/rate-limit/rate-limit.decorator.js';
import type { Access } from '../../access/permissions/access.js';
import {
  CreateTeacherDto,
  ListTeachersQueryDto,
  ProvisionTeacherAccountDto,
  UpdateTeacherDto,
} from './dto/teacher.dto.js';
import {
  MAX_TEACHER_PHOTO_BYTES,
  TeacherPhotoService,
  type UploadedTeacherPhoto,
} from './teacher-photo.service.js';
import { TeachersService } from './teachers.service.js';

@RequireModule('core')
@Controller('core/teachers')
export class TeachersController {
  constructor(
    private readonly service: TeachersService,
    private readonly photoService: TeacherPhotoService,
  ) {}

  @RequirePermission('core.teacher.read')
  @Get()
  list(@CurrentAccess() access: Access, @Query() query: ListTeachersQueryDto) {
    return this.service.list(access, query);
  }

  @RequirePermission('core.teacher.manage')
  @Get('options')
  listOptions(@CurrentAccess() access: Access) {
    return this.service.listOptions(access);
  }

  @RequirePermission('core.teacher.read')
  @RateLimit({ limit: 20, ttlSeconds: 300, keyBy: 'user' })
  @Get('export')
  async export(
    @CurrentAccess() access: Access,
    @Query() query: ListTeachersQueryDto,
  ): Promise<StreamableFile> {
    return excelStream(await this.service.export(access, query), 'data-ptk-dapodik.xlsx');
  }

  @RequirePermission('core.teacher.manage')
  @Post()
  create(@CurrentAccess() access: Access, @Body() dto: CreateTeacherDto) {
    return this.service.create(access, dto);
  }

  @RequirePermission('core.teacher.manage')
  @Patch(':id')
  update(@CurrentAccess() access: Access, @UuidParam() id: string, @Body() dto: UpdateTeacherDto) {
    return this.service.update(access, id, dto);
  }

  @RequirePermission('core.teacher.manage')
  @Post(':id/provision-account')
  provisionAccount(
    @CurrentAccess() access: Access,
    @UuidParam() id: string,
    @Body() dto: ProvisionTeacherAccountDto,
  ) {
    return this.service.provisionAccount(access, id, dto);
  }

  @RequirePermission('core.teacher.manage')
  @Post(':id/photo')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_TEACHER_PHOTO_BYTES } }))
  uploadPhoto(
    @CurrentAccess() access: Access,
    @UuidParam() id: string,
    @UploadedFile() file: UploadedTeacherPhoto | undefined,
  ) {
    return this.photoService.upload(access, id, file);
  }

  @RequirePermission('core.teacher.manage')
  @Delete(':id/photo')
  deletePhoto(@CurrentAccess() access: Access, @UuidParam() id: string) {
    return this.photoService.remove(access, id);
  }
}

@Public()
@Controller('public/teachers/photo')
export class PublicTeacherPhotoController {
  constructor(private readonly photoService: TeacherPhotoService) {}

  @Get(':schoolId/:filename')
  @RateLimit({ limit: 120, ttlSeconds: 60, keyBy: 'ip' })
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async file(
    @Param('schoolId') schoolId: string,
    @Param('filename') filename: string,
  ): Promise<StreamableFile> {
    const { buffer, mimeType } = await this.photoService.readPublicFile(schoolId, filename);
    return new StreamableFile(buffer, { type: mimeType, disposition: 'inline' });
  }
}
