import fs from 'node:fs';
import path from 'node:path';
import { Injectable } from '@nestjs/common';
import { env } from '../../../config/env.js';
import { isNewerVersion } from './update-check.util.js';

const CACHE_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 5000;
const DEFAULT_RELEASE_URL = 'https://github.com/bozid95/simschool-id/releases';

export interface UpdateStatusView {
  enabled: boolean;
  currentVersion: string;
  latestVersion: string;
  updateAvailable: boolean;
  releaseUrl: string;
  checkedAt: string | null;
}

function readCurrentVersion(): string {
  try {
    const pkgPath = path.resolve(import.meta.dirname, '../../../../package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version?: string };
    return pkg.version?.trim().replace(/^v/, '') || '0.1.0-beta.7';
  } catch {
    return '0.1.0-beta.7';
  }
}

@Injectable()
export class SystemUpdatesService {
  private readonly currentVersion = readCurrentVersion();
  private cache: {
    latestVersion: string;
    releaseUrl: string;
    checkedAt: string;
    expiresAt: number;
  } | null = null;

  async getUpdateStatus(): Promise<UpdateStatusView> {
    if (!env.SIMSCHOOL_UPDATE_CHECK || env.NODE_ENV === 'test') {
      return {
        enabled: false,
        currentVersion: this.currentVersion,
        latestVersion: this.currentVersion,
        updateAvailable: false,
        releaseUrl: DEFAULT_RELEASE_URL,
        checkedAt: null,
      };
    }

    const now = Date.now();
    if (this.cache && now < this.cache.expiresAt) {
      return {
        enabled: true,
        currentVersion: this.currentVersion,
        latestVersion: this.cache.latestVersion,
        updateAvailable: isNewerVersion(this.currentVersion, this.cache.latestVersion),
        releaseUrl: this.cache.releaseUrl,
        checkedAt: this.cache.checkedAt,
      };
    }

    let latestVersion = this.cache?.latestVersion ?? this.currentVersion;
    let releaseUrl = this.cache?.releaseUrl ?? DEFAULT_RELEASE_URL;

    try {
      const res = await fetch(env.SIMSCHOOL_UPDATE_CHECK_URL, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (res.ok) {
        const body = (await res.json()) as { version?: unknown; tag?: unknown; url?: unknown };
        const rawVer =
          typeof body.version === 'string'
            ? body.version
            : typeof body.tag === 'string'
              ? body.tag
              : '';
        const cleaned = rawVer.trim().replace(/^v/, '');
        if (cleaned) {
          latestVersion = cleaned;
        }
        if (typeof body.url === 'string' && body.url.startsWith('https://')) {
          releaseUrl = body.url;
        }
      }
    } catch {
      // Server offline atau timeout: abaikan diam-diam tanpa mengganggu pengguna.
    }

    const checkedAt = new Date(now).toISOString();
    this.cache = {
      latestVersion,
      releaseUrl,
      checkedAt,
      expiresAt: now + CACHE_TTL_MS,
    };

    return {
      enabled: true,
      currentVersion: this.currentVersion,
      latestVersion,
      updateAvailable: isNewerVersion(this.currentVersion, latestVersion),
      releaseUrl,
      checkedAt,
    };
  }
}
