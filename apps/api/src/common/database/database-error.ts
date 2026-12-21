const UNAVAILABLE_CODES = new Set([
  'P1000',
  'P1001',
  'P1002',
  'P1003',
  'P1017',
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ECONNRESET',
]);

const UNAVAILABLE_MESSAGE_PATTERNS = [
  /can't reach database server/i,
  /connection refused/i,
  /timed out fetching a new connection/i,
  /server has closed the connection/i,
];

const ERROR_RELATED_KEYS = [
  'cause',
  'meta',
  'driverAdapterError',
  'originalError',
  'error',
  'errors',
] as const;

function collectErrorObjects(error: unknown): Record<string, unknown>[] {
  const result: Record<string, unknown>[] = [];
  const seen = new Set<unknown>();
  const queue: unknown[] = [error];

  while (queue.length > 0 && result.length < 50) {
    const current = queue.shift();
    if (current === null || typeof current !== 'object' || seen.has(current)) continue;
    seen.add(current);
    if (Array.isArray(current)) {
      for (const item of current as unknown[]) queue.push(item);
      continue;
    }

    const record = current as Record<string, unknown>;
    result.push(record);
    for (const key of ERROR_RELATED_KEYS) {
      const nested = record[key];
      if (nested !== undefined && nested !== null) queue.push(nested);
    }
  }

  return result;
}

export function isDatabaseUnavailableError(error: unknown): boolean {
  return collectErrorObjects(error).some((item) => {
    const name = typeof item.name === 'string' ? item.name : '';
    const code = typeof item.code === 'string' ? item.code : '';
    const message = typeof item.message === 'string' ? item.message : '';
    return (
      name === 'PrismaClientInitializationError' ||
      UNAVAILABLE_CODES.has(code) ||
      UNAVAILABLE_MESSAGE_PATTERNS.some((pattern) => pattern.test(message))
    );
  });
}

export function databaseTarget(databaseUrl: string | undefined): string | undefined {
  if (!databaseUrl) return undefined;
  try {
    const url = new URL(databaseUrl);
    if (!url.hostname) return undefined;
    return `${url.hostname}:${url.port || '5432'}`;
  } catch {
    return undefined;
  }
}

export function databaseUnavailableMessage(databaseUrl?: string): string {
  const target = databaseTarget(databaseUrl);
  const location = target ? ` di ${target}` : '';
  return `Database tidak dapat dihubungi${location}. Pastikan PostgreSQL berjalan dan DATABASE_URL benar.`;
}

export function conciseErrorMessage(error: unknown, maxLength = 300): string {
  const raw = error instanceof Error ? error.message : String(error);
  const singleLine = raw.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLength) return singleLine;
  return `${singleLine.slice(0, maxLength - 1)}…`;
}
