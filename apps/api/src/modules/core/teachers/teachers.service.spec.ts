import { jest } from '@jest/globals';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import type { Access } from '../../access/permissions/access.js';
import type { PermissionCode } from '../../access/permissions/permissions.js';
import type { AuditService } from '../../audit/logs/audit.service.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { TeachersService } from './teachers.service.js';

function makeAccess(perms: PermissionCode[]): Access {
  const set = new Set<PermissionCode>(perms);
  return {
    userId: 'caller-user-id',
    schoolId: 'school-1',
    schoolUserId: 'caller-su-id',
    permissions: set,
    modules: new Set(['core']),
    schoolSuspended: false,
    scopes: [{ type: 'SCHOOL', id: null }],
    has: (code) => set.has(code),
    scopeFor: () => ({ all: true, classroomIds: new Set() }),
    canAccessClassroom: () => true,
  };
}

describe('TeachersService.provisionAccount security', () => {
  const teacherRow = {
    id: 'teacher-1',
    schoolId: 'school-1',
    name: 'Budi',
    email: 'budi@school.id',
  };

  function setup(txOverrides: Record<string, unknown>) {
    const tx = {
      teacher: {
        findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(teacherRow),
        update: jest.fn<() => Promise<unknown>>().mockResolvedValue(teacherRow),
      },
      role: {
        findMany: jest.fn<() => Promise<unknown>>().mockResolvedValue([]),
      },
      classroom: {
        count: jest.fn<() => Promise<number>>().mockResolvedValue(0),
      },
      user: {
        findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue(null),
        create: jest.fn<() => Promise<unknown>>(),
      },
      schoolUser: {
        findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue(null),
        create: jest.fn<() => Promise<unknown>>(),
        update: jest.fn<() => Promise<unknown>>(),
      },
      schoolUserRole: {
        deleteMany: jest.fn<() => Promise<unknown>>(),
        createMany: jest.fn<() => Promise<unknown>>(),
      },
      ...txOverrides,
    };

    const prisma = {
      $transaction: jest.fn(async (cb: (client: typeof tx) => Promise<unknown>) => cb(tx)),
    } as unknown as PrismaService;

    const audit = {
      logAccess: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
    } as unknown as AuditService;

    return { service: new TeachersService(prisma, audit), tx, audit };
  }

  it('rejects cross-tenant email hijacking when user exists without membership in this school', async () => {
    const { service } = setup({
      user: {
        findUnique: jest
          .fn<() => Promise<unknown>>()
          .mockResolvedValue({ id: 'other-school-user', email: 'budi@school.id' }),
      },
      schoolUser: {
        findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue(null),
      },
    });

    await expect(
      service.provisionAccount(makeAccess(['core.teacher.manage']), 'teacher-1', {}),
    ).rejects.toThrow(ConflictException);
  });

  it('forbids assigning a role with permissions the caller does not hold', async () => {
    const { service } = setup({
      role: {
        findMany: jest.fn<() => Promise<unknown>>().mockResolvedValue([
          {
            id: 'role-admin',
            name: 'Admin',
            permissions: [{ permission: { code: 'system.role.manage' } }],
          },
        ]),
      },
    });

    await expect(
      service.provisionAccount(makeAccess(['core.teacher.manage']), 'teacher-1', {
        roleIds: ['role-admin'],
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('forbids modifying roles of an existing same-tenant user who holds higher privileges', async () => {
    const findFirst = jest
      .fn<() => Promise<unknown>>()
      .mockResolvedValueOnce(teacherRow)
      .mockResolvedValueOnce(null);

    const { service } = setup({
      teacher: {
        findFirst,
        update: jest.fn<() => Promise<unknown>>(),
      },
      user: {
        findUnique: jest
          .fn<() => Promise<unknown>>()
          .mockResolvedValue({ id: 'admin-user', email: 'budi@school.id' }),
      },
      schoolUser: {
        findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          id: 'su-admin',
          roles: [
            {
              role: {
                permissions: [{ permission: { code: 'system.role.manage' } }],
              },
            },
          ],
        }),
      },
    });

    await expect(
      service.provisionAccount(makeAccess(['core.teacher.manage']), 'teacher-1', {
        roleIds: [],
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
