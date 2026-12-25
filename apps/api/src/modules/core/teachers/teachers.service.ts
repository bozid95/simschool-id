import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import argon2 from 'argon2';
import { paginated, toPrismaPage, type Paginated } from '../../../common/pagination/pagination.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import {
  CLASSROOM_SCOPABLE_PERMISSIONS,
  type PermissionCode,
} from '../../access/permissions/permissions.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import type {
  CreateTeacherDto,
  ListTeachersQueryDto,
  ProvisionTeacherAccountDto,
  UpdateTeacherDto,
} from './dto/teacher.dto.js';
import {
  buildTeachersWorkbook,
  MAX_TEACHER_EXPORT_ROWS,
  randomTempPassword,
  translateTeacherConflict,
  validateProvisionRoles,
  type TeacherView,
} from './teacher-helpers.js';

export type { TeacherView };

@Injectable()
export class TeachersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private async getActiveAcademicYearId(schoolId: string): Promise<string | null> {
    const active = await this.prisma.academicYear.findFirst({
      where: { schoolId, isActive: true },
      select: { id: true },
    });
    if (active) return active.id;
    const latest = await this.prisma.academicYear.findFirst({
      where: { schoolId },
      orderBy: [{ startDate: 'desc' }, { id: 'desc' }],
      select: { id: true },
    });
    return latest?.id ?? null;
  }

  private buildWhere(access: Access, q: ListTeachersQueryDto): Prisma.TeacherWhereInput {
    const search = q.search?.trim();
    return {
      schoolId: access.schoolId,
      ...(q.status ? { status: q.status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { nip: { contains: search, mode: 'insensitive' } },
              { nuptk: { contains: search, mode: 'insensitive' } },
              { nik: { contains: search, mode: 'insensitive' } },
              { pegId: { contains: search, mode: 'insensitive' } },
              { subjectSpecialty: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }

  async list(access: Access, q: ListTeachersQueryDto): Promise<Paginated<TeacherView>> {
    const where = this.buildWhere(access, q);
    const { skip, take } = toPrismaPage(q);
    const activeYearId = await this.getActiveAcademicYearId(access.schoolId);

    const [rows, total] = await Promise.all([
      this.prisma.teacher.findMany({
        where,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip,
        take,
        include: {
          homeroomClassrooms: {
            ...(activeYearId ? { where: { academicYearId: activeYearId } } : {}),
            select: { id: true, name: true },
            orderBy: { name: 'asc' },
          },
          user: {
            select: {
              id: true,
              email: true,
              memberships: {
                where: { schoolId: access.schoolId },
                select: {
                  roles: {
                    select: {
                      roleId: true,
                      scopeType: true,
                      scopeId: true,
                      role: { select: { name: true } },
                    },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.teacher.count({ where }),
    ]);

    const scopeClassroomIds = [
      ...new Set(
        rows.flatMap((t) =>
          (t.user?.memberships[0]?.roles ?? [])
            .filter((mr) => mr.scopeType === 'CLASSROOM' && mr.scopeId)
            .map((mr) => mr.scopeId!),
        ),
      ),
    ];
    const classrooms =
      scopeClassroomIds.length > 0
        ? await this.prisma.classroom.findMany({
            where: { schoolId: access.schoolId, id: { in: scopeClassroomIds } },
            select: { id: true, name: true },
          })
        : [];

    const classroomMap = new Map(classrooms.map((c) => [c.id, c.name]));

    return paginated(
      rows.map((t) => {
        const memberRoles = t.user?.memberships[0]?.roles ?? [];
        return {
          id: t.id,
          nip: t.nip,
          nuptk: t.nuptk,
          nik: t.nik,
          pegId: t.pegId,
          name: t.name,
          gender: t.gender,
          phone: t.phone,
          email: t.email,
          employmentType: t.employmentType,
          ptkType: t.ptkType,
          subjectSpecialty: t.subjectSpecialty,
          photoUrl: t.photoUrl,
          status: t.status,
          userId: t.userId,
          accountEmail: t.user?.email ?? null,
          roles: memberRoles.map((mr) => ({
            roleId: mr.roleId,
            roleName: mr.role.name,
            scopeType: mr.scopeType,
            classroomId: mr.scopeType === 'CLASSROOM' ? mr.scopeId : null,
            classroomName:
              mr.scopeType === 'CLASSROOM' && mr.scopeId
                ? (classroomMap.get(mr.scopeId) ?? null)
                : null,
          })),
          homeroomClassrooms: t.homeroomClassrooms,
        };
      }),
      total,
      q,
    );
  }

  async export(access: Access, q: ListTeachersQueryDto): Promise<Buffer> {
    const rows = await this.prisma.teacher.findMany({
      where: this.buildWhere(access, q),
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: MAX_TEACHER_EXPORT_ROWS,
      select: {
        nip: true,
        nuptk: true,
        nik: true,
        pegId: true,
        name: true,
        gender: true,
        ptkType: true,
        employmentType: true,
        subjectSpecialty: true,
        phone: true,
        email: true,
        status: true,
      },
    });
    return buildTeachersWorkbook(rows);
  }

  async create(access: Access, dto: CreateTeacherDto) {
    if (dto.nip) {
      const dup = await this.prisma.teacher.findUnique({
        where: { schoolId_nip: { schoolId: access.schoolId, nip: dto.nip } },
        select: { id: true },
      });
      if (dup) throw new ConflictException(`NIP ${dto.nip} sudah digunakan oleh guru lain`);
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const created = await tx.teacher.create({
          data: {
            schoolId: access.schoolId,
            name: dto.name,
            gender: dto.gender,
            nip: dto.nip || null,
            nuptk: dto.nuptk || null,
            nik: dto.nik || null,
            pegId: dto.pegId || null,
            phone: dto.phone || null,
            email: dto.email ? dto.email.toLowerCase() : null,
            employmentType: dto.employmentType || null,
            ptkType: dto.ptkType || null,
            subjectSpecialty: dto.subjectSpecialty || null,
            status: dto.status ?? 'ACTIVE',
          },
        });
        await this.audit.logAccess(tx, access, {
          action: 'core.teacher.create',
          entity: 'teacher',
          entityId: created.id,
          after: created,
        });
        return created;
      });
    } catch (err) {
      throw translateTeacherConflict(err, dto.nip);
    }
  }

  async update(access: Access, id: string, dto: UpdateTeacherDto) {
    const existing = await this.prisma.teacher.findFirst({
      where: { id, schoolId: access.schoolId },
    });
    if (!existing) throw new NotFoundException('Data guru tidak ditemukan');

    if (dto.nip && dto.nip !== existing.nip) {
      const dup = await this.prisma.teacher.findUnique({
        where: { schoolId_nip: { schoolId: access.schoolId, nip: dto.nip } },
        select: { id: true },
      });
      if (dup && dup.id !== id) {
        throw new ConflictException(`NIP ${dto.nip} sudah digunakan oleh guru lain`);
      }
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const updated = await tx.teacher.update({
          where: { id },
          data: {
            ...(dto.name !== undefined && { name: dto.name }),
            ...(dto.gender !== undefined && { gender: dto.gender }),
            ...(dto.nip !== undefined && { nip: dto.nip || null }),
            ...(dto.nuptk !== undefined && { nuptk: dto.nuptk || null }),
            ...(dto.nik !== undefined && { nik: dto.nik || null }),
            ...(dto.pegId !== undefined && { pegId: dto.pegId || null }),
            ...(dto.phone !== undefined && { phone: dto.phone || null }),
            ...(dto.email !== undefined && { email: dto.email ? dto.email.toLowerCase() : null }),
            ...(dto.employmentType !== undefined && { employmentType: dto.employmentType || null }),
            ...(dto.ptkType !== undefined && { ptkType: dto.ptkType || null }),
            ...(dto.subjectSpecialty !== undefined && {
              subjectSpecialty: dto.subjectSpecialty || null,
            }),
            ...(dto.status !== undefined && { status: dto.status }),
          },
        });
        await this.audit.logAccess(tx, access, {
          action: 'core.teacher.update',
          entity: 'teacher',
          entityId: updated.id,
          before: existing,
          after: updated,
        });
        return updated;
      });
    } catch (err) {
      throw translateTeacherConflict(err, dto.nip);
    }
  }

  async listOptions(access: Access) {
    const activeYearId = await this.getActiveAcademicYearId(access.schoolId);
    const [roles, classrooms] = await Promise.all([
      this.prisma.role.findMany({
        where: { schoolId: access.schoolId },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          permissions: { select: { permission: { select: { code: true } } } },
        },
      }),
      this.prisma.classroom.findMany({
        where: {
          schoolId: access.schoolId,
          ...(activeYearId ? { academicYearId: activeYearId } : {}),
        },
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
      }),
    ]);

    return {
      roles: roles.map((r) => ({
        id: r.id,
        name: r.name,
        classroomScopable:
          r.permissions.length > 0 &&
          r.permissions.every((p) => CLASSROOM_SCOPABLE_PERMISSIONS.has(p.permission.code)),
      })),
      classrooms,
    };
  }

  async provisionAccount(access: Access, teacherId: string, dto: ProvisionTeacherAccountDto) {
    const schoolId = access.schoolId;

    return this.prisma.$transaction(async (tx) => {
      const teacher = await tx.teacher.findFirst({
        where: { id: teacherId, schoolId },
      });
      if (!teacher) throw new NotFoundException('Data guru tidak ditemukan');

      const rawEmail = (dto.email ?? teacher.email ?? '').trim().toLowerCase();
      if (!rawEmail) {
        throw new BadRequestException('Email wajib diisi untuk membuat/menautkan akun login');
      }

      const roleIds = dto.roleIds ?? [];
      const assignments = dto.assignments ?? [];
      await validateProvisionRoles(tx, access, roleIds, assignments);

      let user = await tx.user.findUnique({ where: { email: rawEmail } });
      let temporaryPassword: string | null = null;
      let existingSchoolUser: {
        id: string;
        roles: { role: { permissions: { permission: { code: string } }[] } }[];
      } | null = null;

      if (user) {
        existingSchoolUser = await tx.schoolUser.findUnique({
          where: { schoolId_userId: { schoolId, userId: user.id } },
          select: {
            id: true,
            roles: {
              select: {
                role: {
                  select: {
                    permissions: { select: { permission: { select: { code: true } } } },
                  },
                },
              },
            },
          },
        });
        if (!existingSchoolUser) {
          throw new ConflictException(
            'Email sudah terdaftar pada akun sekolah lain. Gunakan email lain.',
          );
        }
      } else {
        temporaryPassword = dto.password ?? randomTempPassword();
        const passwordHash = await argon2.hash(temporaryPassword);
        user = await tx.user.create({
          data: {
            email: rawEmail,
            name: teacher.name,
            passwordHash,
            status: 'ACTIVE',
            mustChangePassword: true,
          },
        });
      }

      const linkedOther = await tx.teacher.findFirst({
        where: { schoolId, userId: user.id, id: { not: teacher.id } },
        select: { id: true, name: true },
      });
      if (linkedOther) {
        throw new ConflictException(
          `Akun ${rawEmail} sudah tertaut ke guru lain (${linkedOther.name})`,
        );
      }

      const modifyingRoles = dto.roleIds !== undefined || dto.assignments !== undefined;
      if (modifyingRoles && existingSchoolUser) {
        const holdsHigherPrivileges = existingSchoolUser.roles.some((r) =>
          r.role.permissions.some(
            (p) => !access.permissions.has(p.permission.code as PermissionCode),
          ),
        );
        if (holdsHigherPrivileges) {
          throw new ForbiddenException(
            'Tidak dapat mengubah peran akun dengan hak akses lebih tinggi.',
          );
        }
      }

      const schoolUser = existingSchoolUser
        ? await tx.schoolUser.update({
            where: { id: existingSchoolUser.id },
            data: { status: 'ACTIVE' },
          })
        : await tx.schoolUser.create({
            data: { schoolId, userId: user.id, status: 'ACTIVE' },
          });

      await tx.teacher.update({
        where: { id: teacher.id },
        data: {
          userId: user.id,
          ...(teacher.email ? {} : { email: rawEmail }),
        },
      });

      if (modifyingRoles) {
        await tx.schoolUserRole.deleteMany({ where: { schoolUserId: schoolUser.id } });
        const toInsert: {
          schoolId: string;
          schoolUserId: string;
          roleId: string;
          scopeType: 'SCHOOL' | 'CLASSROOM';
          scopeId: string | null;
        }[] = [
          ...roleIds.map((roleId) => ({
            schoolId: access.schoolId,
            schoolUserId: schoolUser.id,
            roleId,
            scopeType: 'SCHOOL' as const,
            scopeId: null,
          })),
          ...assignments.map((a) => ({
            schoolId: access.schoolId,
            schoolUserId: schoolUser.id,
            roleId: a.roleId,
            scopeType: 'CLASSROOM' as const,
            scopeId: a.classroomId,
          })),
        ];
        if (toInsert.length > 0) {
          await tx.schoolUserRole.createMany({ data: toInsert, skipDuplicates: true });
        }
      }

      await this.audit.logAccess(tx, access, {
        action: 'core.teacher.provision_account',
        entity: 'teacher',
        entityId: teacher.id,
        after: {
          userId: user.id,
          email: user.email,
          createdUser: temporaryPassword !== null,
          roleIds: dto.roleIds,
          assignments: dto.assignments,
        },
      });

      return {
        userId: user.id,
        email: user.email,
        temporaryPassword,
      };
    });
  }
}
