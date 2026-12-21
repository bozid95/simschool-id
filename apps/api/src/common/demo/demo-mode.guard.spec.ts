import { isBlockedInDemoMode } from './demo-mode.guard.js';

describe('isBlockedInDemoMode', () => {
  it('mengizinkan GET platform dan tambah sekolah di mode demo, memblokir mutasi berbahaya', () => {
    expect(isBlockedInDemoMode('GET', '/api/platform/overview')).toBe(false);
    expect(isBlockedInDemoMode('GET', '/api/platform/schools')).toBe(false);
    expect(isBlockedInDemoMode('POST', '/api/platform/schools')).toBe(false);
    expect(isBlockedInDemoMode('POST', '/api/platform/notifications/read')).toBe(false);
    expect(isBlockedInDemoMode('PATCH', '/api/platform/schools/123')).toBe(true);
    expect(isBlockedInDemoMode('POST', '/api/platform/schools/123/suspend')).toBe(true);
    expect(isBlockedInDemoMode('POST', '/api/platform/schools/123/activate')).toBe(true);
    expect(isBlockedInDemoMode('PUT', '/api/platform/schools/123/domain')).toBe(true);
    expect(isBlockedInDemoMode('PATCH', '/api/platform/schools/123/modules/finance')).toBe(true);
    expect(isBlockedInDemoMode('POST', '/api/platform/schools/123/users/456/reset-password')).toBe(
      true,
    );
  });

  it('memblokir ubah sandi staf maupun portal siswa', () => {
    expect(isBlockedInDemoMode('POST', '/api/auth/change-password')).toBe(true);
    expect(isBlockedInDemoMode('POST', '/api/portal/auth/change-password')).toBe(true);
  });

  it('memblokir mutasi user, role, modul, dan domain sistem', () => {
    expect(isBlockedInDemoMode('POST', '/api/system/users')).toBe(true);
    expect(isBlockedInDemoMode('PATCH', '/api/system/users/123')).toBe(true);
    expect(isBlockedInDemoMode('DELETE', '/api/system/users/123')).toBe(true);
    expect(isBlockedInDemoMode('POST', '/api/system/users/123/reset-password')).toBe(true);
    expect(isBlockedInDemoMode('PATCH', '/api/system/roles/123')).toBe(true);
    expect(isBlockedInDemoMode('PATCH', '/api/system/modules/finance')).toBe(true);
    expect(isBlockedInDemoMode('POST', '/api/domains/request')).toBe(true);
  });

  it('tetap mengizinkan GET daftar user/role/modul sistem', () => {
    expect(isBlockedInDemoMode('GET', '/api/system/users')).toBe(false);
    expect(isBlockedInDemoMode('GET', '/api/system/roles')).toBe(false);
    expect(isBlockedInDemoMode('GET', '/api/system/modules')).toBe(false);
  });

  it('tetap mengizinkan login dan seluruh mutasi modul operasional', () => {
    expect(isBlockedInDemoMode('POST', '/api/auth/login')).toBe(false);
    expect(isBlockedInDemoMode('POST', '/api/portal/auth/login')).toBe(false);
    expect(isBlockedInDemoMode('POST', '/api/core/students')).toBe(false);
    expect(isBlockedInDemoMode('POST', '/api/finance/payments')).toBe(false);
    expect(isBlockedInDemoMode('POST', '/api/attendance/records')).toBe(false);
    expect(isBlockedInDemoMode('POST', '/api/cbt/exams')).toBe(false);
  });
});
