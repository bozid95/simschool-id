import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import argon2 from 'argon2';
import { resolveCustomDomainSchoolId } from '../../../common/http/request-host.js';
import { env } from '../../../config/env.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import type { AuthSession } from '../session/auth-session.js';
import { hashPassword, passwordPolicyError } from '../session/password.js';
import { generateSessionToken, hashSessionToken } from '../session/session-token.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const TOUCH_INTERVAL_MS = 15 * 60 * 1000;
const LOGIN_FAILED = 'Email atau kata sandi salah';

export interface LoginResult {
  token: string;
  expiresAt: Date;
  user: { id: string; name: string; email: string };
  school: { id: string; name: string };
}

export interface ValidatedSession {
  sessionId: string;
  userId: string;
  schoolId: string;
  schoolUserId: string;
  expiresAt: Date;
  refreshed: boolean;
  mustChangePassword: boolean;
}

let dummyHash: Promise<string> | undefined;
function getDummyHash(): Promise<string> {
  dummyHash ??= argon2.hash('dummy-password-for-timing', { type: argon2.argon2id });
  return dummyHash;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async login(
    email: string,
    password: string,
    meta: { ip?: string; userAgent?: string; host?: string },
  ): Promise<LoginResult> {
    const hostSchoolId = await resolveCustomDomainSchoolId(this.prisma, meta.host);
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    const hash = user?.passwordHash ?? (await getDummyHash());
    const passwordOk = await argon2.verify(hash, password).catch(() => false);
    if (!user || !passwordOk || user.status !== 'ACTIVE' || hostSchoolId === null) {
      throw new UnauthorizedException(LOGIN_FAILED);
    }

    const membership = await this.prisma.schoolUser.findFirst({
      where: {
        userId: user.id,
        status: 'ACTIVE',
        ...(hostSchoolId ? { schoolId: hostSchoolId } : {}),
      },
      orderBy: { createdAt: 'asc' },
      include: { school: true },
    });
    if (!membership) throw new UnauthorizedException(LOGIN_FAILED);

    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * DAY_MS);
    await this.prisma.$transaction(async (tx) => {
      await tx.session.create({
        data: {
          tokenHash: hashSessionToken(token),
          userId: user.id,
          schoolId: membership.schoolId,
          expiresAt,
          ip: meta.ip?.slice(0, 500),
          userAgent: meta.userAgent?.slice(0, 500),
        },
      });
      await this.audit.log(tx, {
        schoolId: membership.schoolId,
        userId: user.id,
        action: 'auth.login',
        entity: 'user',
        entityId: user.id,
        ip: meta.ip,
      });
    });
    return {
      token,
      expiresAt,
      user: { id: user.id, name: user.name, email: user.email },
      school: { id: membership.school.id, name: membership.school.name },
    };
  }

  async validateSession(token: string): Promise<ValidatedSession | null> {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: true },
    });
    if (!session) return null;
    const now = Date.now();
    if (session.expiresAt.getTime() <= now) {
      await this.prisma.session.deleteMany({ where: { id: session.id } });
      return null;
    }
    if (session.user.status !== 'ACTIVE') return null;
    const membership = await this.prisma.schoolUser.findUnique({
      where: { schoolId_userId: { schoolId: session.schoolId, userId: session.userId } },
    });
    if (!membership || membership.status !== 'ACTIVE') return null;

    let expiresAt = session.expiresAt;
    let refreshed = false;
    if (now - session.lastSeenAt.getTime() > TOUCH_INTERVAL_MS) {
      const absoluteEnd = session.createdAt.getTime() + Math.max(30, env.SESSION_TTL_DAYS) * DAY_MS;
      expiresAt = new Date(Math.min(now + env.SESSION_TTL_DAYS * DAY_MS, absoluteEnd));
      await this.prisma.session.update({
        where: { id: session.id },
        data: { lastSeenAt: new Date(now), expiresAt },
      });
      refreshed = true;
    }
    return {
      sessionId: session.id,
      userId: session.userId,
      schoolId: session.schoolId,
      schoolUserId: membership.id,
      expiresAt,
      refreshed,
      mustChangePassword: session.user.mustChangePassword,
    };
  }

  async logout(token: string, session: AuthSession, ip?: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
      await this.audit.log(tx, {
        schoolId: session.schoolId,
        userId: session.userId,
        action: 'auth.logout',
        entity: 'user',
        entityId: session.userId,
        ip,
      });
    });
  }

  async changePassword(
    session: AuthSession,
    input: { currentPassword: string; newPassword: string },
    ip?: string,
  ): Promise<void> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: session.userId } });
    const currentOk = await argon2
      .verify(user.passwordHash, input.currentPassword)
      .catch(() => false);
    if (!currentOk) {
      throw new BadRequestException({
        code: 'INVALID_CURRENT_PASSWORD',
        message: 'Kata sandi saat ini salah',
        details: [{ field: 'currentPassword', messages: ['Kata sandi saat ini salah'] }],
      });
    }
    const policy = passwordPolicyError(input.newPassword, {
      email: user.email,
      currentPassword: input.currentPassword,
    });
    if (policy) {
      throw new BadRequestException({
        code: 'WEAK_PASSWORD',
        message: policy,
        details: [{ field: 'newPassword', messages: [policy] }],
      });
    }

    const passwordHash = await hashPassword(input.newPassword);
    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { passwordHash, mustChangePassword: false },
      });
      const revoked = await tx.session.deleteMany({
        where: { userId: user.id, id: { not: session.sessionId } },
      });
      await this.audit.log(tx, {
        schoolId: session.schoolId,
        userId: user.id,
        action: 'auth.password.change',
        entity: 'user',
        entityId: user.id,
        before: { mustChangePassword: user.mustChangePassword },
        after: { mustChangePassword: false, revokedSessions: revoked.count },
        ip,
      });
    });
  }
}
