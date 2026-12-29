import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const httpLogger = new Logger('HTTP');

const NOISE_WINDOW_MS = 10_000;
const NOISE_LIMIT_PER_IP = 20;
const MAX_TRACKED_IPS = 2_000;
const noiseTracker = new Map<string, { count: number; resetAt: number }>();

function shouldLogNoise(ip: string, now: number): 'log' | 'summary' | 'skip' {
  if (noiseTracker.size > MAX_TRACKED_IPS) {
    for (const [key, entry] of noiseTracker) {
      if (entry.resetAt <= now) noiseTracker.delete(key);
    }
    if (noiseTracker.size > MAX_TRACKED_IPS) noiseTracker.clear();
  }

  const cur = noiseTracker.get(ip);
  if (!cur || cur.resetAt <= now) {
    noiseTracker.set(ip, { count: 1, resetAt: now + NOISE_WINDOW_MS });
    return 'log';
  }
  cur.count += 1;
  if (cur.count <= NOISE_LIMIT_PER_IP) return 'log';
  if (cur.count === NOISE_LIMIT_PER_IP + 1) return 'summary';
  return 'skip';
}

function resolveClientIp(req: Request): string {
  const cfIp = req.headers['cf-connecting-ip'];
  if (typeof cfIp === 'string' && cfIp.trim()) return cfIp.trim();
  return req.ip || req.socket.remoteAddress || '-';
}

export function httpLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (process.env.NODE_ENV === 'test' || process.env.LOG_HTTP === 'false') {
    next();
    return;
  }

  const pathname = (req.originalUrl || req.url).split('?')[0];
  if (pathname === '/api/health') {
    next();
    return;
  }

  const startNs = process.hrtime.bigint();
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
    const status = res.statusCode;
    const ip = resolveClientIp(req);

    if (status === 404 || status === 429) {
      const decision = shouldLogNoise(ip, Date.now());
      if (decision === 'skip') return;
      if (decision === 'summary') {
        httpLogger.warn(
          `Spam ${status} dari ${ip} diredam sementara (> ${NOISE_LIMIT_PER_IP}x dalam 10 detik)`,
        );
        return;
      }
    }

    const message = `${req.method} ${pathname} ${status} ${durationMs.toFixed(1)}ms (${ip})`;

    if (status >= 500) {
      httpLogger.error(message);
    } else if (status >= 400) {
      httpLogger.warn(message);
    } else {
      httpLogger.log(message);
    }
  });

  next();
}
