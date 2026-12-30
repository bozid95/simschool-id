import 'reflect-metadata';
import { HttpException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PortalController } from '../../modules/portal/account/portal.controller.js';
import { RateLimitGuard } from './rate-limit.guard.js';

function makeContext(opts: {
  ip: string;
  identifier: string;
}): { context: ExecutionContext; headers: Record<string, string> } {
  const headers: Record<string, string> = {};
  const req = {
    method: 'POST',
    baseUrl: '/api/portal',
    path: '/auth/login',
    route: { path: '/auth/login' },
    ip: opts.ip,
    socket: { remoteAddress: opts.ip },
    headers: { 'x-test-enforce-rate-limit': '1' },
    body: { identifier: opts.identifier },
  };
  const res = {
    setHeader: (k: string, v: string) => {
      headers[k] = v;
    },
  };
  const loginHandler = Object.getOwnPropertyDescriptor(PortalController.prototype, 'login')?.value as
    | ((...args: unknown[]) => unknown)
    | undefined;
  const context = {
    getType: () => 'http',
    getHandler: () => loginHandler,
    getClass: () => PortalController,
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
  } as unknown as ExecutionContext;
  return { context, headers };
}

describe('Portal login RateLimitGuard (school NAT)', () => {
  it('allows many distinct students behind one school NAT IP without 429', () => {
    const guard = new RateLimitGuard(new Reflector());

    for (let i = 1; i <= 50; i++) {
      const { context } = makeContext({
        ip: '203.0.113.10',
        identifier: `siswa-${i}`,
      });
      expect(guard.canActivate(context)).toBe(true);
    }
  });

  it('still throttles brute-force attempts against a single student account across IPs', () => {
    const guard = new RateLimitGuard(new Reflector());

    for (let i = 1; i <= 10; i++) {
      const { context } = makeContext({
        ip: `198.51.100.${i}`,
        identifier: 'target-student-nisn',
      });
      expect(guard.canActivate(context)).toBe(true);
    }

    const { context } = makeContext({
      ip: '198.51.100.99',
      identifier: 'target-student-nisn',
    });
    expect(() => guard.canActivate(context)).toThrow(HttpException);
  });
});
