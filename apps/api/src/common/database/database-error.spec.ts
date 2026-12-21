import { describe, expect, it } from '@jest/globals';
import {
  conciseErrorMessage,
  databaseTarget,
  databaseUnavailableMessage,
  isDatabaseUnavailableError,
} from './database-error.js';

describe('database-error', () => {
  it('detects Prisma initialization errors', () => {
    const error = Object.assign(new Error("Can't reach database server at 127.0.0.1:5433"), {
      name: 'PrismaClientInitializationError',
    });
    expect(isDatabaseUnavailableError(error)).toBe(true);
  });

  it('detects connection codes nested in the error cause', () => {
    const error = new Error('query failed', {
      cause: Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' }),
    });
    expect(isDatabaseUnavailableError(error)).toBe(true);
  });

  it('does not classify unrelated errors as database unavailable', () => {
    expect(isDatabaseUnavailableError(new Error('something else'))).toBe(false);
    expect(isDatabaseUnavailableError(null)).toBe(false);
  });

  it('formats the database target without credentials', () => {
    expect(databaseTarget('postgresql://user:secret@localhost:5433/school_erp')).toBe(
      'localhost:5433',
    );
    expect(databaseTarget('postgresql://user:secret@localhost/school_erp')).toBe('localhost:5432');
    expect(databaseTarget('not-a-url')).toBeUndefined();
    expect(databaseUnavailableMessage('postgresql://user:secret@localhost:5433/db')).toBe(
      'Database tidak dapat dihubungi di localhost:5433. Pastikan PostgreSQL berjalan dan DATABASE_URL benar.',
    );
  });

  it('collapses multiline error messages into one concise line', () => {
    const error = new Error('line one\n\n  line two  ');
    expect(conciseErrorMessage(error)).toBe('line one line two');
    expect(conciseErrorMessage(new Error('x'.repeat(20)), 10)).toBe('xxxxxxxxx…');
  });
});
