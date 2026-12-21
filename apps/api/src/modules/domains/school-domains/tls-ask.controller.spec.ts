import { ForbiddenException } from '@nestjs/common';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { TlsAskController } from './tls-ask.controller.js';

function makeController(foundSchool: { id: string } | null) {
  const prisma = {
    school: {
      findFirst: () => Promise.resolve(foundSchool),
    },
  } as unknown as PrismaService;
  return new TlsAskController(prisma);
}

describe('TlsAskController', () => {
  it('menolak domain kosong atau format tidak valid', async () => {
    const ctrl = makeController(null);
    await expect(ctrl.ask(undefined)).rejects.toThrow(ForbiddenException);
    await expect(ctrl.ask('')).rejects.toThrow(ForbiddenException);
    await expect(ctrl.ask('localhost')).rejects.toThrow(ForbiddenException);
    await expect(ctrl.ask('bad domain!')).rejects.toThrow(ForbiddenException);
  });

  it('menolak domain yang tidak terdaftar di sekolah aktif', async () => {
    const ctrl = makeController(null);
    await expect(ctrl.ask('asing.example.com')).rejects.toThrow(ForbiddenException);
  });

  it('mengizinkan domain kustom yang terdaftar di sekolah aktif', async () => {
    const ctrl = makeController({ id: 'school-1' });
    await expect(ctrl.ask('SMP.Yayasan.sch.id.')).resolves.toEqual({ allowed: true });
  });
});
