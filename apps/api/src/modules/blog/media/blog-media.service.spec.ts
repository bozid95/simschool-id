import { jest } from '@jest/globals';
import { randomUUID } from 'node:crypto';
import { mkdir, rm, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { BlogMediaService } from './blog-media.service.js';

describe('BlogMediaService', () => {
  const schoolId = randomUUID();
  const schoolDir = path.resolve(process.cwd(), 'storage', 'blog', schoolId);
  const access = { schoolId } as Access;

  const usedFile = `${randomUUID()}.webp`;
  const unusedFile = `${randomUUID()}.png`;

  const makeService = () =>
    new BlogMediaService({
      blogPost: {
        findMany: jest.fn<() => Promise<unknown>>().mockResolvedValue([
          {
            coverImageUrl: `/api/public/blog/media/${schoolId}/${usedFile}`,
            content: 'Artikel menggunakan gambar',
          },
        ]),
      },
      schoolModule: {
        findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue({ config: {} }),
      },
    } as unknown as PrismaService);

  beforeEach(async () => {
    await mkdir(schoolDir, { recursive: true });
    await writeFile(path.join(schoolDir, usedFile), Buffer.from('used-image-bytes'));
    await writeFile(path.join(schoolDir, unusedFile), Buffer.from('unused-bytes'));
    await writeFile(path.join(schoolDir, 'ignore-me.txt'), Buffer.from('not-an-image'));

    const older = new Date('2026-01-01T00:00:00Z');
    const newer = new Date('2026-02-01T00:00:00Z');
    await utimes(path.join(schoolDir, usedFile), older, older);
    await utimes(path.join(schoolDir, unusedFile), newer, newer);
  });

  afterEach(async () => {
    await rm(schoolDir, { recursive: true, force: true });
  });

  it('lists valid media files with inUse status and totalBytes', async () => {
    const service = makeService();
    const result = await service.listMedia(access);

    expect(result.items).toHaveLength(2);
    expect(result.totalBytes).toBe(
      Buffer.byteLength('used-image-bytes') + Buffer.byteLength('unused-bytes'),
    );

    const byName = new Map(result.items.map((item) => [item.filename, item]));
    expect(byName.get(usedFile)).toMatchObject({
      filename: usedFile,
      url: `/api/public/blog/media/${schoolId}/${usedFile}`,
      inUse: true,
      size: Buffer.byteLength('used-image-bytes'),
    });
    expect(byName.get(unusedFile)).toMatchObject({
      filename: unusedFile,
      url: `/api/public/blog/media/${schoolId}/${unusedFile}`,
      inUse: false,
      size: Buffer.byteLength('unused-bytes'),
    });
  });

  it('deletes an existing valid file and throws NotFoundException if deleted again', async () => {
    const service = makeService();
    await expect(service.deleteMedia(access, unusedFile)).resolves.toEqual({ ok: true });
    await expect(service.deleteMedia(access, unusedFile)).rejects.toThrow(NotFoundException);
  });

  it('rejects path traversal and invalid filenames in deleteMedia', async () => {
    const service = makeService();
    await expect(service.deleteMedia(access, '../secret.webp')).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.deleteMedia(access, 'not-a-uuid.png')).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.deleteMedia(access, `${usedFile}/../x`)).rejects.toThrow(
      BadRequestException,
    );
  });
});
