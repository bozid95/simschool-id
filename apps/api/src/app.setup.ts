import type { INestApplication } from '@nestjs/common';
import type { Application, NextFunction, Request, Response } from 'express';
import { errorBody, UNSUPPORTED_MEDIA_TYPE_MESSAGE } from './common/filters/error-body.js';
import { AllExceptionsFilter } from './common/filters/http-exception.filter.js';
import { httpLoggerMiddleware } from './common/http/http-logger.middleware.js';
import { requestContext } from './common/request-context/request-context.js';
import { createValidationPipe } from './common/pipes/validation.pipe.js';
import { env } from './config/env.js';

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function sameOriginGuard(req: Request, res: Response, next: NextFunction): void {
  if (MUTATING.has(req.method) && req.path.startsWith('/api/')) {
    const site = req.headers['sec-fetch-site'];
    const origin = req.headers.origin;
    let crossOrigin = site === 'cross-site' || site === 'same-site';
    if (!crossOrigin && origin && origin !== 'null') {
      try {
        crossOrigin = new URL(origin).host !== req.headers.host;
      } catch {
        crossOrigin = true;
      }
    }
    if (crossOrigin) {
      res.status(403).json(errorBody('FORBIDDEN', 'Permintaan lintas situs ditolak'));
      return;
    }
  }
  next();
}

export function jsonOnlyGuard(req: Request, res: Response, next: NextFunction): void {
  const hasBody =
    Number(req.headers['content-length'] ?? 0) > 0 ||
    req.headers['transfer-encoding'] !== undefined;
  if (MUTATING.has(req.method) && req.path.startsWith('/api/') && hasBody) {
    const type = (req.headers['content-type'] ?? '').split(';')[0]?.trim().toLowerCase();
    const isAllowedMultipart =
      type === 'multipart/form-data' &&
      (req.path.endsWith('/import') ||
        req.path.endsWith('/logo') ||
        req.path.endsWith('/photo') ||
        req.path.endsWith('/documents') ||
        req.path.endsWith('/media')) &&
      req.headers['x-requested-with'] === 'XMLHttpRequest';
    if (type !== 'application/json' && !isAllowedMultipart) {
      res.status(415).json(errorBody('UNSUPPORTED_MEDIA_TYPE', UNSUPPORTED_MEDIA_TYPE_MESSAGE));
      return;
    }
  }
  next();
}

export function configureApp(
  app: INestApplication,
  trustProxy: boolean | number | string = env.TRUST_PROXY,
): void {
  (app.getHttpAdapter().getInstance() as Application).set('trust proxy', trustProxy);
  app.use(requestContext);
  app.use(httpLoggerMiddleware);
  app.setGlobalPrefix('api');
  app.use(sameOriginGuard);
  app.use(jsonOnlyGuard);
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();
}
