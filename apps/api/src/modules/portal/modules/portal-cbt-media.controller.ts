import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Public } from '../../../common/decorators/public.decorator.js';
import { UuidParam } from '../../../common/pipes/uuid-param.pipe.js';
import { CbtMediaService, streamMediaFile } from '../../cbt/media/cbt-media.service.js';
import {
  CurrentStudent,
  RequirePortalModule,
  type StudentSessionContext,
} from '../auth/portal-session.js';
import { StudentSessionGuard } from '../auth/student-session.guard.js';

@Public()
@UseGuards(StudentSessionGuard)
@Controller('portal/exams/:id/media')
export class PortalCbtMediaController {
  constructor(private readonly media: CbtMediaService) {}

  @RequirePortalModule('cbt')
  @Get(':mediaId')
  async file(
    @CurrentStudent() student: StudentSessionContext,
    @UuidParam() id: string,
    @Param('mediaId', new ParseUUIDPipe()) mediaId: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile | undefined> {
    const info = await this.media.portalFile(student.schoolId, student.studentId, id, mediaId);
    return streamMediaFile(req, res, info);
  }

  @RequirePortalModule('cbt')
  @Post(':mediaId/play')
  play(
    @CurrentStudent() student: StudentSessionContext,
    @UuidParam() id: string,
    @Param('mediaId', new ParseUUIDPipe()) mediaId: string,
  ) {
    return this.media.play(student.schoolId, student.studentId, id, mediaId);
  }
}
