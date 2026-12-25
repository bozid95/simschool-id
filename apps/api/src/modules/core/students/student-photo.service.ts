import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';

export const MAX_STUDENT_PHOTO_BYTES = 2 * 1024 * 1024;

const STORAGE_ROOT = path.resolve(process.cwd(), 'storage', 'students');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_FILENAME_RE = /^[0-9a-f-]{36}\.(webp|png|jpg)$/i;
const STUDENT_PHOTO_URL_PREFIX = '/api/public/students/photo/';

const MIME_BY_EXT: Record<string, string> = {
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
};

export interface UploadedStudentPhoto {
  originalname: string;
  size: number;
  mimetype: string;
  buffer: Buffer;
}

function detectImageExt(buf: Buffer): 'webp' | 'png' | 'jpg' | null {
  if (buf.length < 12) return null;
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'webp';
  }
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'png';
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  return null;
}

function extractLocalFilename(schoolId: string, photoUrl: string | null): string | null {
  if (!photoUrl) return null;
  const expectedPrefix = `${STUDENT_PHOTO_URL_PREFIX}${schoolId}/`;
  if (!photoUrl.startsWith(expectedPrefix)) return null;
  const filename = photoUrl.slice(expectedPrefix.length);
  return SAFE_FILENAME_RE.test(filename) ? filename : null;
}

@Injectable()
export class StudentPhotoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private async tryRemoveLocalFile(schoolId: string, photoUrl: string | null): Promise<void> {
    const filename = extractLocalFilename(schoolId, photoUrl);
    if (!filename) return;
    try {
      await unlink(path.join(STORAGE_ROOT, schoolId, filename));
    } catch {
      // Abaikan jika file sudah tidak ada
    }
  }

  async upload(
    access: Access,
    studentId: string,
    file: UploadedStudentPhoto | undefined,
  ): Promise<{ photoUrl: string }> {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, schoolId: access.schoolId },
      select: { id: true, photoUrl: true },
    });
    if (!student) throw new NotFoundException('Siswa tidak ditemukan');

    if (!file || !file.buffer?.length) {
      throw new BadRequestException('File foto wajib diunggah');
    }
    if (file.size > MAX_STUDENT_PHOTO_BYTES) {
      throw new BadRequestException('Ukuran foto maksimal 2 MB');
    }
    const ext = detectImageExt(file.buffer);
    if (!ext) {
      throw new UnsupportedMediaTypeException('Format foto harus WebP, PNG, atau JPG');
    }

    const schoolDir = path.join(STORAGE_ROOT, access.schoolId);
    const filename = `${randomUUID()}.${ext}`;
    const filePath = path.join(schoolDir, filename);
    await mkdir(schoolDir, { recursive: true });
    await writeFile(filePath, file.buffer);

    const photoUrl = `${STUDENT_PHOTO_URL_PREFIX}${access.schoolId}/${filename}`;
    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.student.update({
          where: { id: student.id },
          data: { photoUrl },
        });
        await this.audit.logAccess(tx, access, {
          action: 'core.student.photo.upload',
          entity: 'student',
          entityId: student.id,
          before: { photoUrl: student.photoUrl },
          after: { photoUrl },
        });
      });
    } catch (err) {
      await unlink(filePath).catch(() => {});
      throw err;
    }

    await this.tryRemoveLocalFile(access.schoolId, student.photoUrl);

    return { photoUrl };
  }

  async remove(access: Access, studentId: string): Promise<{ ok: true }> {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, schoolId: access.schoolId },
      select: { id: true, photoUrl: true },
    });
    if (!student) throw new NotFoundException('Siswa tidak ditemukan');

    await this.prisma.$transaction(async (tx) => {
      await tx.student.update({
        where: { id: student.id },
        data: { photoUrl: null },
      });
      await this.audit.logAccess(tx, access, {
        action: 'core.student.photo.remove',
        entity: 'student',
        entityId: student.id,
        before: { photoUrl: student.photoUrl },
        after: { photoUrl: null },
      });
    });

    await this.tryRemoveLocalFile(access.schoolId, student.photoUrl);

    return { ok: true };
  }

  async readPublicFile(
    schoolId: string,
    filename: string,
  ): Promise<{ buffer: Buffer; mimeType: string }> {
    if (!UUID_RE.test(schoolId) || !SAFE_FILENAME_RE.test(filename)) {
      throw new NotFoundException('Foto siswa tidak ditemukan');
    }
    const ext = filename.split('.').pop()?.toLowerCase() ?? '';
    const mimeType = MIME_BY_EXT[ext];
    if (!mimeType) throw new NotFoundException('Foto siswa tidak ditemukan');

    const fullPath = path.join(STORAGE_ROOT, schoolId, filename);
    try {
      const buffer = await readFile(fullPath);
      return { buffer, mimeType };
    } catch {
      throw new NotFoundException('Foto siswa tidak ditemukan');
    }
  }
}
