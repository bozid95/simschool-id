import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';

export const MAX_BLOG_IMAGE_BYTES = 2 * 1024 * 1024;

const STORAGE_ROOT = path.resolve(process.cwd(), 'storage', 'blog');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_FILENAME_RE = /^[0-9a-f-]{36}\.(webp|png|jpg)$/i;

const MIME_BY_EXT: Record<string, string> = {
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
};

export interface UploadedBlogImage {
  originalname: string;
  size: number;
  mimetype: string;
  buffer: Buffer;
}

export interface BlogMediaItem {
  filename: string;
  url: string;
  size: number;
  createdAt: string;
  inUse: boolean;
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

@Injectable()
export class BlogMediaService {
  constructor(private readonly prisma: PrismaService) {}

  async upload(
    access: Access,
    file: UploadedBlogImage | undefined,
  ): Promise<{ url: string; mimeType: string; size: number }> {
    if (!file || !file.buffer?.length) {
      throw new BadRequestException('File gambar wajib diunggah');
    }
    if (file.size > MAX_BLOG_IMAGE_BYTES) {
      throw new BadRequestException('Ukuran gambar maksimal 2 MB');
    }
    const ext = detectImageExt(file.buffer);
    if (!ext) {
      throw new UnsupportedMediaTypeException('Format gambar harus WebP, PNG, atau JPG');
    }

    const schoolDir = path.join(STORAGE_ROOT, access.schoolId);
    const filename = `${randomUUID()}.${ext}`;
    await mkdir(schoolDir, { recursive: true });
    await writeFile(path.join(schoolDir, filename), file.buffer);

    return {
      url: `/api/public/blog/media/${access.schoolId}/${filename}`,
      mimeType: MIME_BY_EXT[ext],
      size: file.buffer.length,
    };
  }

  async readPublicFile(
    schoolId: string,
    filename: string,
  ): Promise<{ buffer: Buffer; mimeType: string }> {
    if (!UUID_RE.test(schoolId) || !SAFE_FILENAME_RE.test(filename)) {
      throw new NotFoundException('Gambar tidak ditemukan');
    }
    const ext = filename.split('.').pop()?.toLowerCase() ?? '';
    const mimeType = MIME_BY_EXT[ext];
    if (!mimeType) throw new NotFoundException('Gambar tidak ditemukan');

    const fullPath = path.join(STORAGE_ROOT, schoolId, filename);
    try {
      const buffer = await readFile(fullPath);
      return { buffer, mimeType };
    } catch {
      throw new NotFoundException('Gambar tidak ditemukan');
    }
  }

  private async buildUsageCorpus(schoolId: string): Promise<string> {
    const [posts, mod] = await Promise.all([
      this.prisma.blogPost.findMany({
        where: { schoolId },
        select: { content: true, coverImageUrl: true },
      }),
      this.prisma.schoolModule.findUnique({
        where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
        select: { config: true },
      }),
    ]);

    return [
      JSON.stringify(mod?.config ?? {}),
      ...posts.map((p) => `${p.coverImageUrl ?? ''}\n${p.content}`),
    ].join('\n');
  }

  async listMedia(access: Access): Promise<{ items: BlogMediaItem[]; totalBytes: number }> {
    const schoolDir = path.join(STORAGE_ROOT, access.schoolId);
    let entries: string[];
    try {
      entries = await readdir(schoolDir);
    } catch {
      return { items: [], totalBytes: 0 };
    }

    const corpus = await this.buildUsageCorpus(access.schoolId);
    const items: BlogMediaItem[] = [];
    let totalBytes = 0;

    for (const filename of entries) {
      if (!SAFE_FILENAME_RE.test(filename)) continue;
      const fullPath = path.join(schoolDir, filename);
      try {
        const info = await stat(fullPath);
        if (!info.isFile()) continue;
        const createdAt = (info.birthtimeMs ? info.birthtime : info.mtime).toISOString();
        items.push({
          filename,
          url: `/api/public/blog/media/${access.schoolId}/${filename}`,
          size: info.size,
          createdAt,
          inUse: corpus.includes(filename),
        });
        totalBytes += info.size;
      } catch {
        // Abaikan jika file sudah terhapus saat pemindaian
      }
    }

    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { items, totalBytes };
  }

  async deleteMedia(access: Access, filename: string): Promise<{ ok: true }> {
    if (!SAFE_FILENAME_RE.test(filename)) {
      throw new BadRequestException('Nama file tidak valid');
    }
    const fullPath = path.join(STORAGE_ROOT, access.schoolId, filename);
    try {
      await unlink(fullPath);
      return { ok: true };
    } catch {
      throw new NotFoundException('Gambar tidak ditemukan');
    }
  }

  async cleanupUnused(access: Access): Promise<{ deletedCount: number; freedBytes: number }> {
    const schoolDir = path.join(STORAGE_ROOT, access.schoolId);
    let entries: string[];
    try {
      entries = await readdir(schoolDir);
    } catch {
      return { deletedCount: 0, freedBytes: 0 };
    }

    const corpus = await this.buildUsageCorpus(access.schoolId);

    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    let deletedCount = 0;
    let freedBytes = 0;

    for (const filename of entries) {
      if (!SAFE_FILENAME_RE.test(filename)) continue;
      if (corpus.includes(filename)) continue;
      const fullPath = path.join(schoolDir, filename);
      try {
        const info = await stat(fullPath);
        if (info.mtimeMs > oneHourAgo) continue;
        await unlink(fullPath);
        deletedCount += 1;
        freedBytes += info.size;
      } catch {
        // Abaikan jika file sudah terhapus atau sedang dipakai
      }
    }

    return { deletedCount, freedBytes };
  }
}
