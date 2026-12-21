import { jest } from '@jest/globals';
import { Logger, type ArgumentsHost } from '@nestjs/common';
import { AllExceptionsFilter } from './http-exception.filter.js';

function createHost() {
  const json = jest.fn();
  const status = jest.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  return { host, status, json };
}

describe('AllExceptionsFilter', () => {
  it('maps database unavailable errors to 503 with a clear message', () => {
    const loggerSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const filter = new AllExceptionsFilter();
    const { host, status, json } = createHost();
    const error = Object.assign(new Error("Can't reach database server at 127.0.0.1:5433"), {
      name: 'PrismaClientInitializationError',
    });

    filter.catch(error, host);

    expect(status).toHaveBeenCalledWith(503);
    expect(json).toHaveBeenCalledWith({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database tidak dapat dihubungi. Coba lagi beberapa saat lagi.',
      },
    });
    expect(loggerSpy).toHaveBeenCalled();
    loggerSpy.mockRestore();
  });
});
