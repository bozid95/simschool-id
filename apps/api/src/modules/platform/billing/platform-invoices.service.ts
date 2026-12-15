import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { paginated, toPrismaPage, type Paginated } from '../../../common/pagination/index.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import { PlatformInvoiceListItem } from '../shared/platform.types.js';
import { logPlatform } from '../shared/platform-audit.js';
import {
  ListPlatformInvoicesDto,
  CreatePlatformInvoiceDto,
  RecordPlatformPaymentDto,
  VoidPlatformInvoiceDto,
} from './dto/platform-billing.dto.js';

@Injectable()
export class PlatformInvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listInvoices(q: ListPlatformInvoicesDto): Promise<Paginated<PlatformInvoiceListItem>> {
    const where: Prisma.PlatformInvoiceWhereInput = {};
    if (q.schoolId) where.schoolId = q.schoolId;
    if (q.status) where.status = q.status;
    if (q.search?.trim()) {
      const term = q.search.trim();
      where.OR = [
        { number: { contains: term, mode: 'insensitive' } },
        { school: { name: { contains: term, mode: 'insensitive' } } },
        { school: { slug: { contains: term, mode: 'insensitive' } } },
      ];
    }

    const { skip, take } = toPrismaPage(q);
    const [invoices, total] = await Promise.all([
      this.prisma.platformInvoice.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          school: { select: { name: true, slug: true } },
          items: { select: { id: true, moduleKey: true, description: true, amount: true } },
        },
      }),
      this.prisma.platformInvoice.count({ where }),
    ]);

    return paginated(
      invoices.map((inv) => ({
        id: inv.id,
        schoolId: inv.schoolId,
        schoolName: inv.school.name,
        schoolSlug: inv.school.slug,
        number: inv.number,
        periodStart: inv.periodStart.toISOString().slice(0, 10),
        periodEnd: inv.periodEnd.toISOString().slice(0, 10),
        dueDate: inv.dueDate.toISOString().slice(0, 10),
        amount: inv.amount.toString(),
        paidAmount: inv.paidAmount.toString(),
        status: inv.status,
        notes: inv.notes,
        createdAt: inv.createdAt.toISOString(),
        items: inv.items.map((it) => ({
          id: it.id,
          moduleKey: it.moduleKey,
          description: it.description,
          amount: it.amount.toString(),
        })),
      })),
      total,
      q,
    );
  }

  async createInvoice(
    dto: CreatePlatformInvoiceDto,
    actor: Access,
  ): Promise<PlatformInvoiceListItem> {
    const school = await this.prisma.school.findUnique({
      where: { id: dto.schoolId },
      select: { id: true, name: true, slug: true },
    });
    if (!school) throw new NotFoundException('Sekolah tidak ditemukan');

    const periodStart = new Date(dto.periodStart);
    const periodEnd = new Date(dto.periodEnd);
    if (periodEnd < periodStart) {
      throw new BadRequestException('Tanggal akhir periode tidak boleh sebelum tanggal mulai');
    }

    const totalAmount = dto.items.reduce((sum, item) => sum + item.amount, 0);
    const ym = dto.periodStart.slice(0, 7).replace('-', '');

    const created = await this.prisma.$transaction(async (tx) => {
      const countThisMonth = await tx.platformInvoice.count({
        where: { number: { startsWith: `PLT-${ym}-` } },
      });
      const seq = String(countThisMonth + 1).padStart(4, '0');
      const number = `PLT-${ym}-${seq}`;

      const inv = await tx.platformInvoice.create({
        data: {
          schoolId: dto.schoolId,
          number,
          periodStart,
          periodEnd,
          dueDate: new Date(dto.dueDate),
          amount: totalAmount,
          notes: dto.notes ?? null,
          items: {
            create: dto.items.map((item) => ({
              moduleKey: item.moduleKey,
              description: item.description,
              amount: item.amount,
            })),
          },
        },
        include: {
          items: { select: { id: true, moduleKey: true, description: true, amount: true } },
        },
      });
      await logPlatform(this.audit, tx, actor, {
        schoolId: dto.schoolId,
        action: 'platform.invoice.create',
        entity: 'platform_invoice',
        entityId: inv.id,
        after: { number: inv.number, amount: inv.amount.toString(), dueDate: dto.dueDate },
      });
      return inv;
    });

    return {
      id: created.id,
      schoolId: created.schoolId,
      schoolName: school.name,
      schoolSlug: school.slug,
      number: created.number,
      periodStart: created.periodStart.toISOString().slice(0, 10),
      periodEnd: created.periodEnd.toISOString().slice(0, 10),
      dueDate: created.dueDate.toISOString().slice(0, 10),
      amount: created.amount.toString(),
      paidAmount: created.paidAmount.toString(),
      status: created.status,
      notes: created.notes,
      createdAt: created.createdAt.toISOString(),
      items: created.items.map((it) => ({
        id: it.id,
        moduleKey: it.moduleKey,
        description: it.description,
        amount: it.amount.toString(),
      })),
    };
  }

  async recordPayment(
    invoiceId: string,
    dto: RecordPlatformPaymentDto,
    actor: Access,
  ): Promise<{ paymentId: string; invoiceStatus: string; paidAmount: string }> {
    const recordedById = actor.userId;
    return this.prisma.$transaction(async (tx) => {
      const invoice = await tx.platformInvoice.findUnique({
        where: { id: invoiceId },
        include: { items: { select: { moduleKey: true } } },
      });
      if (!invoice) throw new NotFoundException('Invoice langganan tidak ditemukan');
      if (invoice.status === 'VOID') {
        throw new BadRequestException('Invoice yang dibatalkan tidak dapat dibayar');
      }
      if (invoice.status === 'PAID') {
        throw new BadRequestException('Invoice ini sudah lunas');
      }

      const remaining = Number(invoice.amount) - Number(invoice.paidAmount);
      if (dto.amount > remaining) {
        throw new BadRequestException(`Nominal pembayaran melebihi sisa tagihan (${remaining})`);
      }

      const payment = await tx.platformPayment.create({
        data: {
          invoiceId: invoice.id,
          schoolId: invoice.schoolId,
          amount: dto.amount,
          method: dto.method,
          referenceNo: dto.referenceNo ?? null,
          paidAt: dto.paidAt ? new Date(dto.paidAt) : new Date(),
          notes: dto.notes ?? null,
          recordedById,
        },
      });

      const newPaidAmount = Number(invoice.paidAmount) + dto.amount;
      const newStatus = newPaidAmount >= Number(invoice.amount) ? 'PAID' : 'PARTIAL';

      await tx.platformInvoice.update({
        where: { id: invoice.id },
        data: {
          paidAmount: newPaidAmount,
          status: newStatus,
        },
      });

      if (dto.activateSubscriptions && newStatus === 'PAID') {
        const paidModules = [...new Set(invoice.items.map((it) => it.moduleKey))];
        for (const moduleKey of paidModules) {
          if (moduleKey === 'core') continue;
          const existingSub = await tx.schoolSubscription.findFirst({
            where: { schoolId: invoice.schoolId, moduleKey },
            orderBy: { createdAt: 'desc' },
          });
          if (existingSub) {
            await tx.schoolSubscription.update({
              where: { id: existingSub.id },
              data: {
                status: 'ACTIVE',
                endsAt: invoice.periodEnd,
              },
            });
          } else {
            await tx.schoolSubscription.create({
              data: {
                schoolId: invoice.schoolId,
                moduleKey,
                status: 'ACTIVE',
                startsAt: invoice.periodStart,
                endsAt: invoice.periodEnd,
              },
            });
          }
          await tx.schoolModule.upsert({
            where: { schoolId_moduleKey: { schoolId: invoice.schoolId, moduleKey } },
            create: { schoolId: invoice.schoolId, moduleKey, enabled: true },
            update: { enabled: true },
          });
        }
      }

      await logPlatform(this.audit, tx, actor, {
        schoolId: invoice.schoolId,
        action: 'platform.payment.create',
        entity: 'platform_payment',
        entityId: payment.id,
        after: {
          invoiceNumber: invoice.number,
          amount: String(dto.amount),
          method: dto.method,
          invoiceStatus: newStatus,
          activateSubscriptions: dto.activateSubscriptions ?? false,
        },
      });

      return {
        paymentId: payment.id,
        invoiceStatus: newStatus,
        paidAmount: newPaidAmount.toString(),
      };
    });
  }

  async voidInvoice(
    invoiceId: string,
    dto: VoidPlatformInvoiceDto,
    actor: Access,
  ): Promise<{ status: string }> {
    const invoice = await this.prisma.platformInvoice.findUnique({
      where: { id: invoiceId },
      select: { id: true, status: true, paidAmount: true, schoolId: true, number: true },
    });
    if (!invoice) throw new NotFoundException('Invoice langganan tidak ditemukan');
    if (invoice.status === 'VOID') {
      throw new BadRequestException('Invoice sudah dibatalkan sebelumnya');
    }
    if (Number(invoice.paidAmount) > 0) {
      throw new BadRequestException(
        'Invoice yang sudah memiliki pembayaran tidak dapat dibatalkan',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.platformInvoice.update({
        where: { id: invoiceId },
        data: {
          status: 'VOID',
          voidReason: dto.reason,
          voidedAt: new Date(),
        },
      });
      await logPlatform(this.audit, tx, actor, {
        schoolId: invoice.schoolId,
        action: 'platform.invoice.void',
        entity: 'platform_invoice',
        entityId: invoice.id,
        before: { status: invoice.status },
        after: { status: 'VOID', number: invoice.number, reason: dto.reason },
      });
    });
    return { status: 'VOID' };
  }
}
