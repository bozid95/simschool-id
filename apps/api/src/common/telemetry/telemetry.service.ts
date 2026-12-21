import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { env, type Env } from '../../config/env.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const API_ROOT = path.resolve(import.meta.dirname, '../../..');
const DEFAULT_INSTANCE_ID_FILE = path.join(API_ROOT, 'storage', 'telemetry-instance-id');
const INITIAL_DELAY_MS = 30_000;
const REQUEST_TIMEOUT_MS = 10_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface HeartbeatPayload {
  instanceId: string;
  schoolName: string;
  institutionType: string;
  domain?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface SchoolTelemetrySource {
  name: string;
  institutionType: string;
  customDomain: string | null;
  latitude: unknown;
  longitude: unknown;
  letterhead?: { address: string | null } | null;
}

export function isTelemetryEnabled(
  cfg: Pick<Env, 'NODE_ENV' | 'SIMSCHOOL_TELEMETRY_ENABLED'>,
): boolean {
  return cfg.NODE_ENV !== 'test' && cfg.SIMSCHOOL_TELEMETRY_ENABLED;
}

export function buildHeartbeatPayload(
  instanceId: string,
  school: SchoolTelemetrySource,
  fallbackDomain?: string,
): HeartbeatPayload {
  const payload: HeartbeatPayload = {
    instanceId,
    schoolName: school.name,
    institutionType: school.institutionType,
  };

  const domain = school.customDomain?.trim() || fallbackDomain?.trim() || '';
  if (domain) payload.domain = domain;

  const address = school.letterhead?.address?.trim() || '';
  if (address) payload.address = address;

  const lat =
    school.latitude !== null && school.latitude !== undefined ? Number(school.latitude) : NaN;
  const lng =
    school.longitude !== null && school.longitude !== undefined ? Number(school.longitude) : NaN;
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    payload.latitude = lat;
    payload.longitude = lng;
  }

  return payload;
}

export async function getOrCreateInstanceId(filePath = DEFAULT_INSTANCE_ID_FILE): Promise<string> {
  try {
    const existing = (await fs.readFile(filePath, 'utf8')).trim();
    if (UUID_RE.test(existing)) return existing;
  } catch {
    // file does not exist yet
  }
  const id = randomUUID();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${id}\n`, 'utf8');
  return id;
}

@Injectable()
export class TelemetryService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelemetryService.name);
  private initialTimer: NodeJS.Timeout | null = null;
  private intervalTimer: NodeJS.Timeout | null = null;
  private sending = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit(): void {
    if (!isTelemetryEnabled(env)) return;

    const hours = env.SIMSCHOOL_TELEMETRY_INTERVAL_HOURS;
    const intervalMs = hours * 60 * 60 * 1000;
    this.logger.log(
      `Heartbeat direktori publik (opt-in, tanpa PII) aktif ke ${env.SIMSCHOOL_TELEMETRY_URL} setiap ${hours} jam.`,
    );

    this.initialTimer = setTimeout(() => {
      void this.sendHeartbeat();
    }, INITIAL_DELAY_MS);
    this.initialTimer.unref();

    this.intervalTimer = setInterval(() => {
      void this.sendHeartbeat();
    }, intervalMs);
    this.intervalTimer.unref();
  }

  onModuleDestroy(): void {
    if (this.initialTimer) {
      clearTimeout(this.initialTimer);
      this.initialTimer = null;
    }
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
    }
  }

  async sendHeartbeat(): Promise<boolean> {
    if (this.sending || !isTelemetryEnabled(env)) return false;
    this.sending = true;
    try {
      const school = await this.prisma.school.findFirst({
        where: { status: 'ACTIVE' },
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          name: true,
          institutionType: true,
          customDomain: true,
          latitude: true,
          longitude: true,
          letterhead: { select: { address: true } },
        },
      });
      if (!school) return false;

      // Gunakan school.id (UUID permanen di PostgreSQL) agar instanceId tidak berubah saat container di-recreate.
      const instanceId = UUID_RE.test(school.id) ? school.id : await getOrCreateInstanceId();
      const payload = buildHeartbeatPayload(instanceId, school, env.PUBLIC_APP_DOMAIN);

      const res = await fetch(env.SIMSCHOOL_TELEMETRY_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (!res.ok) {
        this.logger.warn(`Heartbeat gagal dikirim (HTTP ${res.status}).`);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.warn(
        `Heartbeat gagal dikirim: ${err instanceof Error ? err.message : String(err)}`,
      );
      return false;
    } finally {
      this.sending = false;
    }
  }
}
