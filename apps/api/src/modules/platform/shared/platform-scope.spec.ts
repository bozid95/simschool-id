import { NotFoundException } from '@nestjs/common';
import {
  GLOBAL_SCOPE,
  assertInScope,
  isInScope,
  resolvePlatformScope,
  schoolWhere,
  scopedSchoolIds,
} from './platform-scope.js';

type FakeUser = { email: string; status: 'ACTIVE' | 'INACTIVE' } | null;

function fakePrisma(user: FakeUser, adminSchoolIds: string[]) {
  return {
    user: { findUnique: () => Promise.resolve(user) },
    schoolUser: {
      findMany: () => Promise.resolve(adminSchoolIds.map((schoolId) => ({ schoolId }))),
    },
  } as unknown as Parameters<typeof resolvePlatformScope>[0];
}

const active = { email: 'Admin@Yayasan.sch.id', status: 'ACTIVE' as const };

describe('resolvePlatformScope', () => {
  it('memberi akses global untuk email di PLATFORM_ADMIN_EMAILS', async () => {
    const scope = await resolvePlatformScope(fakePrisma(active, []), 'u1', {
      selfHosted: false,
      adminEmails: 'admin@yayasan.sch.id',
    });
    expect(scope).toEqual(GLOBAL_SCOPE);
  });

  it('menolak admin sekolah bila bukan self-hosted', async () => {
    const scope = await resolvePlatformScope(fakePrisma(active, ['s1']), 'u1', {
      selfHosted: false,
      adminEmails: '',
    });
    expect(scope).toBeNull();
  });

  it('self-hosted: admin sekolah dibatasi ke sekolah yang ia kelola (tanpa duplikat)', async () => {
    const scope = await resolvePlatformScope(fakePrisma(active, ['s1', 's2', 's1']), 'u1', {
      selfHosted: true,
      adminEmails: '',
    });
    expect(scope).toEqual({ global: false, schoolIds: ['s1', 's2'] });
  });

  it('self-hosted: bukan admin di sekolah mana pun tidak mendapat akses', async () => {
    const scope = await resolvePlatformScope(fakePrisma(active, []), 'u1', {
      selfHosted: true,
      adminEmails: '',
    });
    expect(scope).toBeNull();
  });

  it('menolak pengguna nonaktif atau tidak ditemukan', async () => {
    const options = { selfHosted: true, adminEmails: 'admin@yayasan.sch.id' };
    expect(
      await resolvePlatformScope(
        fakePrisma({ email: 'admin@yayasan.sch.id', status: 'INACTIVE' }, ['s1']),
        'u1',
        options,
      ),
    ).toBeNull();
    expect(await resolvePlatformScope(fakePrisma(null, ['s1']), 'u1', options)).toBeNull();
  });
});

describe('cakupan sekolah', () => {
  const limited = { global: false as const, schoolIds: ['s1', 's2'] };

  it('schoolWhere dan scopedSchoolIds mengikuti cakupan', () => {
    expect(schoolWhere(GLOBAL_SCOPE)).toEqual({});
    expect(scopedSchoolIds(GLOBAL_SCOPE)).toBeUndefined();
    expect(schoolWhere(limited)).toEqual({ id: { in: ['s1', 's2'] } });
    expect(scopedSchoolIds(limited)).toEqual(['s1', 's2']);
  });

  it('assertInScope menolak sekolah di luar cakupan dengan 404', () => {
    expect(isInScope(limited, 's1')).toBe(true);
    expect(isInScope(limited, 's9')).toBe(false);
    expect(() => assertInScope(limited, 's9')).toThrow(NotFoundException);
    expect(() => assertInScope(limited, 's2')).not.toThrow();
    expect(() => assertInScope(GLOBAL_SCOPE, 'apa-saja')).not.toThrow();
  });
});
