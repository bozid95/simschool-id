import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';

export type NotificationClient = Pick<PrismaService, 'notification'> | Prisma.TransactionClient;

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  schoolId: string;
  schoolName: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationList {
  unreadCount: number;
  items: NotificationItem[];
}

const LIST_LIMIT = 20;

const select = {
  id: true,
  type: true,
  title: true,
  body: true,
  link: true,
  schoolId: true,
  readAt: true,
  createdAt: true,
  school: { select: { name: true } },
} as const;

type Row = Prisma.NotificationGetPayload<{ select: typeof select }>;

const toItem = (n: Row): NotificationItem => ({
  id: n.id,
  type: n.type,
  title: n.title,
  body: n.body,
  link: n.link,
  schoolId: n.schoolId,
  schoolName: n.school.name,
  read: n.readAt !== null,
  createdAt: n.createdAt.toISOString(),
});

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  notifyPlatform(
    client: NotificationClient,
    data: { schoolId: string; type: string; title: string; body: string; link?: string },
  ) {
    return client.notification.create({ data: { ...data, audience: 'PLATFORM' } });
  }

  notifySchool(
    client: NotificationClient,
    data: {
      schoolId: string;
      type: string;
      title: string;
      body: string;
      link?: string;
      permission?: string;
    },
  ) {
    return client.notification.create({ data: { ...data, audience: 'SCHOOL' } });
  }

  private schoolWhere(access: Access): Prisma.NotificationWhereInput {
    return {
      schoolId: access.schoolId,
      audience: 'SCHOOL',
      OR: [{ permission: null }, { permission: { in: [...access.permissions] } }],
    };
  }

  private async list(where: Prisma.NotificationWhereInput): Promise<NotificationList> {
    const [unreadCount, rows] = await Promise.all([
      this.prisma.notification.count({ where: { ...where, readAt: null } }),
      this.prisma.notification.findMany({
        where,
        select,
        orderBy: { createdAt: 'desc' },
        take: LIST_LIMIT,
      }),
    ]);
    return { unreadCount, items: rows.map(toItem) };
  }

  listForPlatform(schoolIds?: string[]): Promise<NotificationList> {
    return this.list({
      audience: 'PLATFORM',
      ...(schoolIds ? { schoolId: { in: schoolIds } } : {}),
    });
  }

  listForSchool(access: Access): Promise<NotificationList> {
    return this.list(this.schoolWhere(access));
  }

  async markPlatformRead(ids?: string[], schoolIds?: string[]): Promise<void> {
    await this.prisma.notification.updateMany({
      where: {
        audience: 'PLATFORM',
        readAt: null,
        ...(schoolIds ? { schoolId: { in: schoolIds } } : {}),
        ...(ids?.length ? { id: { in: ids } } : {}),
      },
      data: { readAt: new Date() },
    });
  }

  async markSchoolRead(access: Access, ids?: string[]): Promise<void> {
    await this.prisma.notification.updateMany({
      where: {
        ...this.schoolWhere(access),
        readAt: null,
        ...(ids?.length ? { id: { in: ids } } : {}),
      },
      data: { readAt: new Date() },
    });
  }
}
