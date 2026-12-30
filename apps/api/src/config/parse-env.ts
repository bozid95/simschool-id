import { z } from 'zod';

export const DEFAULT_TRUST_PROXY = 'loopback, linklocal, uniquelocal';

export function parseTrustProxy(raw: string): boolean | number | string {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.url(),
  DATABASE_POOL_MAX: z.preprocess(
    (v) =>
      v === undefined || v === null || (typeof v === 'string' && v.trim() === '') ? 30 : v,
    z.coerce
      .number()
      .int()
      .transform((v) => Math.min(200, Math.max(5, v))),
  ),
  TRUST_PROXY: z
    .string()
    .trim()
    .optional()
    .transform((v) => parseTrustProxy(v && v.length > 0 ? v : DEFAULT_TRUST_PROXY)),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  PLATFORM_ADMIN_EMAILS: z.string().optional().default(''),
  GEOCODER_URL: z.url().default('https://nominatim.openstreetmap.org/search'),
  PUBLIC_APP_DOMAIN: z.string().trim().toLowerCase().default('simschool.web.id'),
  SELF_HOSTED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  DEMO_MODE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  DEMO_RESET_INTERVAL_HOURS: z.coerce.number().int().min(0).max(168).default(0),
  GEOIP_DB_PATH: z.string().trim().min(1).optional(),
  GEOIP_AUTO_UPDATE: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  SIMSCHOOL_TELEMETRY_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  SIMSCHOOL_TELEMETRY_URL: z.url().default('https://simschool.web.id/api/heartbeat'),
  SIMSCHOOL_TELEMETRY_INTERVAL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
  SIMSCHOOL_UPDATE_CHECK: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
  SIMSCHOOL_UPDATE_CHECK_URL: z.url().default('https://simschool.web.id/api/latest-release'),
});

export type Env = Readonly<z.infer<typeof envSchema>>;

export function parsePlatformAdminEmails(raw: string): Set<string> {
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function parseEnv(raw: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment variables: ${details}`);
  }
  return Object.freeze(result.data);
}
