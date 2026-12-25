import crypto from 'node:crypto';
import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { buildWorkbookBuffer } from '../../../common/excel/excel.util.js';
import { Prisma } from '../../../generated/prisma/client.js';
import type { Access } from '../../access/permissions/access.js';
import {
  CLASSROOM_SCOPABLE_PERMISSIONS,
  type PermissionCode,
} from '../../access/permissions/permissions.js';
import type { TeacherRoleAssignmentDto } from './dto/teacher.dto.js';

export const MAX_TEACHER_EXPORT_ROWS = 5000;

export interface TeacherView {
  id: string;
  nip: string | null;
  nuptk: string | null;
  nik: string | null;
  pegId: string | null;
  name: string;
  gender: 'MALE' | 'FEMALE';
  phone: string | null;
  email: string | null;
  employmentType: string | null;
  ptkType: string | null;
  subjectSpecialty: string | null;
  photoUrl: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  userId: string | null;
  accountEmail: string | null;
  roles: {
    roleId: string;
    roleName: string;
    scopeType: string;
    classroomId: string | null;
    classroomName: string | null;
  }[];
  homeroomClassrooms: { id: string; name: string }[];
}

export async function validateProvisionRoles(
  tx: Prisma.TransactionClient,
  access: Access,
  roleIds: string[],
  assignments: TeacherRoleAssignmentDto[],
): Promise<void> {
  const schoolId = access.schoolId;
  const isSuperRoleAdmin = access.has('system.user.manage') && access.has('system.role.manage');
  const allRoleIds = [...new Set([...roleIds, ...assignments.map((a) => a.roleId)])];

  if (allRoleIds.length > 0) {
    const dbRoles = await tx.role.findMany({
      where: { schoolId, id: { in: allRoleIds } },
      include: { permissions: { select: { permission: { select: { code: true } } } } },
    });
    if (dbRoles.length !== allRoleIds.length) {
      throw new BadRequestException('Sebagian role tidak ditemukan');
    }
    if (!isSuperRoleAdmin) {
      const escalates = dbRoles.some((role) =>
        role.permissions.some((p) => !access.permissions.has(p.permission.code as PermissionCode)),
      );
      if (escalates) {
        throw new ForbiddenException(
          'Anda tidak memiliki izin untuk memberikan peran dengan hak akses lebih tinggi.',
        );
      }
    }
    const roleMap = new Map(dbRoles.map((r) => [r.id, r]));
    for (const a of assignments) {
      const role = roleMap.get(a.roleId)!;
      const scopable =
        role.permissions.length > 0 &&
        role.permissions.every((p) => CLASSROOM_SCOPABLE_PERMISSIONS.has(p.permission.code));
      if (!scopable) {
        throw new BadRequestException(
          `Role "${role.name}" memiliki izin tingkat sekolah dan tidak dapat dibatasi per kelas`,
        );
      }
    }
  }

  if (assignments.length > 0) {
    const classroomIds = [...new Set(assignments.map((a) => a.classroomId))];
    const count = await tx.classroom.count({
      where: { schoolId, id: { in: classroomIds } },
    });
    if (count !== classroomIds.length) {
      throw new BadRequestException('Kelas pada cakupan role tidak valid');
    }
  }
}

export function randomTempPassword(): string {
  return `Guru${crypto.randomInt(10, 100)}-${crypto.randomBytes(5).toString('hex')}`;
}

export function translateTeacherConflict(err: unknown, nip?: string | null): unknown {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== 'P2002') {
    return err;
  }
  const meta = JSON.stringify(err.meta ?? {});
  if (/nip/i.test(meta)) {
    return new ConflictException(
      nip ? `NIP ${nip} sudah digunakan oleh guru lain` : 'NIP sudah digunakan oleh guru lain',
    );
  }
  if (/user_id|userId/i.test(meta)) {
    return new ConflictException('Akun pengguna sudah tertaut ke guru lain');
  }
  return new ConflictException('Data guru sudah terdaftar');
}

export interface TeacherExportRow {
  nip: string | null;
  nuptk: string | null;
  nik: string | null;
  pegId: string | null;
  name: string;
  gender: 'MALE' | 'FEMALE';
  ptkType: string | null;
  employmentType: string | null;
  subjectSpecialty: string | null;
  phone: string | null;
  email: string | null;
  status: 'ACTIVE' | 'INACTIVE';
}

export function buildTeachersWorkbook(rows: TeacherExportRow[]): Promise<Buffer> {
  return buildWorkbookBuffer([
    {
      name: 'Data PTK',
      columns: [
        { header: 'NIP', key: 'nip', width: 22 },
        { header: 'NUPTK', key: 'nuptk', width: 20 },
        { header: 'NIK', key: 'nik', width: 20 },
        { header: 'PegID', key: 'pegId', width: 20 },
        { header: 'Nama', key: 'name', width: 28 },
        { header: 'JK', key: 'gender', width: 8 },
        { header: 'Jenis PTK', key: 'ptkType', width: 22 },
        { header: 'Status Kepegawaian', key: 'employmentType', width: 20 },
        { header: 'Mapel', key: 'subjectSpecialty', width: 22 },
        { header: 'Telepon', key: 'phone', width: 16 },
        { header: 'Email', key: 'email', width: 26 },
        { header: 'Status', key: 'status', width: 12 },
      ],
      rows: rows.map((t) => ({
        nip: t.nip ?? '',
        nuptk: t.nuptk ?? '',
        nik: t.nik ?? '',
        pegId: t.pegId ?? '',
        name: t.name,
        gender: t.gender === 'MALE' ? 'L' : 'P',
        ptkType: t.ptkType ?? '',
        employmentType: t.employmentType ?? '',
        subjectSpecialty: t.subjectSpecialty ?? '',
        phone: t.phone ?? '',
        email: t.email ?? '',
        status: t.status === 'ACTIVE' ? 'Aktif' : 'Nonaktif',
      })),
    },
  ]);
}
