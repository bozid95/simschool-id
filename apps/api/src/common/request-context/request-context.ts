import { AsyncLocalStorage } from 'node:async_hooks';
import type { NextFunction, Request, Response } from 'express';

export interface RequestMeta {
  ip: string | null;
  userAgent: string | null;
}

const storage = new AsyncLocalStorage<RequestMeta>();

export function requestContext(req: Request, _res: Response, next: NextFunction): void {
  storage.run(
    {
      ip: req.ip ?? null,
      userAgent: req.get('user-agent')?.slice(0, 500) ?? null,
    },
    next,
  );
}

export function currentRequestMeta(): RequestMeta | undefined {
  return storage.getStore();
}
