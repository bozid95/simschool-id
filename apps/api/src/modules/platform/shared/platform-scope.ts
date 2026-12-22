import { NotFoundException } from '@nestjs/common';
import { env } from '../../../config/env.js';
import { parsePlatformAdminEmails } from '../../../config/parse-env.js';
import type { Prisma } from '../../../generated/prisma/client.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';

/**
 * Cakupan akses Panel Pengelola.
 * - global: boleh melihat dan mengelola semua sekolah (akun di PLATFORM_ADMIN_EMAILS).
 * - terbatas: hanya sekolah yang pengguna menjadi admin-nya (khusus instalasi self-hosted).
 */
export type PlatformScope = { global: true } | { global: false; schoolIds: string[] };

export const GLOBAL_SCOPE: PlatformScope = { global: true };

type ScopeClient = Pick<PrismaService, 'user' | 'schoolUser'>;

export async function resolvePlatformScope(
  prisma: ScopeClient,
  userId: string,
  options: { selfHosted: boolean; adminEmails: string },
): Promise<PlatformScope | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, status: true },
  });
  if (!user || user.status !== 'ACTIVE') return null;

  const allowed = parsePlatformAdminEmails(options.adminEmails);
  if (allowed.size > 0) {
    return allowed.has(user.email.toLowerCase()) ? GLOBAL_SCOPE : null;
  }
  if (!options.selfHosted) return null;

  // Backward-compatibility untuk VPS self-hosted lama yang belum mengisi PLATFORM_ADMIN_EMAILS:
  // hanya akun admin pertama paling awal di server yang menjadi Pengelola Utama.
  const firstAdmin = await prisma.schoolUser.findFirst({
    where: {
      status: 'ACTIVE',
      user: { status: 'ACTIVE' },
      roles: { some: { role: { systemKey: 'admin' } } },
    },
    orderBy: { createdAt: 'asc' },
    select: { userId: true },
  });
  return firstAdmin?.userId === userId ? GLOBAL_SCOPE : null;
}

export function resolveScopeForUser(
  prisma: ScopeClient,
  userId: string,
): Promise<PlatformScope | null> {
  return resolvePlatformScope(prisma, userId, {
    selfHosted: env.SELF_HOSTED,
    adminEmails: env.PLATFORM_ADMIN_EMAILS,
  });
}

/** Kondisi Prisma untuk tabel School. */
export function schoolWhere(scope: PlatformScope): Prisma.SchoolWhereInput {
  return scope.global ? {} : { id: { in: scope.schoolIds } };
}

/** Daftar schoolId yang boleh diakses, atau undefined bila tanpa batas. */
export function scopedSchoolIds(scope: PlatformScope): string[] | undefined {
  return scope.global ? undefined : scope.schoolIds;
}

export function isInScope(scope: PlatformScope, schoolId: string): boolean {
  return scope.global || scope.schoolIds.includes(schoolId);
}

export function assertInScope(scope: PlatformScope, schoolId: string): void {
  if (!isInScope(scope, schoolId)) throw new NotFoundException('Sekolah tidak ditemukan');
}
