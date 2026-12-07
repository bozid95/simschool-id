import { Ban, CreditCard, Printer } from 'lucide-react';
import { RowActions, RowActionButton } from '@/components/row-actions';
import { useMemo } from 'react';
import { type DataTableColumn } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { formatDateId } from '@/features/core/types';
import { INVOICE_STATUS_LABELS } from '@/features/finance/types';
import { formatRupiah } from '@/lib/format';
import { printPlatformInvoice } from '../print-platform-invoice';
import {
  type PlatformInvoice,
  SCHOOL_MODULE_LABELS,
  type PlatformSchoolDetail,
  type PlatformPaymentMethod,
} from '../types';

export function usePlatformInvoiceColumns({
  data,
  setActivateSubs,
  setPayAmount,
  setPayMethod,
  setPayNotes,
  setPayRef,
  setPayTarget,
  setVoidReason,
  setVoidTarget,
}: {
  data: PlatformSchoolDetail | undefined;
  setActivateSubs: React.Dispatch<React.SetStateAction<boolean>>;
  setPayAmount: React.Dispatch<React.SetStateAction<string>>;
  setPayMethod: React.Dispatch<React.SetStateAction<PlatformPaymentMethod>>;
  setPayNotes: React.Dispatch<React.SetStateAction<string>>;
  setPayRef: React.Dispatch<React.SetStateAction<string>>;
  setPayTarget: React.Dispatch<React.SetStateAction<PlatformInvoice | null>>;
  setVoidReason: React.Dispatch<React.SetStateAction<string>>;
  setVoidTarget: React.Dispatch<React.SetStateAction<PlatformInvoice | null>>;
}) {
  const invoiceColumns = useMemo<DataTableColumn<PlatformInvoice>[]>(
    () => [
      {
        id: 'number',
        header: 'No. Invoice',
        className: 'font-mono text-xs',
        hideable: false,
        cell: (inv) => inv.number,
      },
      {
        id: 'items',
        mobile: 'full',
        header: 'Modul / Item',
        cell: (inv) => (
          <div className="flex flex-wrap gap-1">
            {inv.items.map((it) => (
              <Badge key={it.id} variant="secondary" className="text-2xs">
                {SCHOOL_MODULE_LABELS[it.moduleKey] ?? it.moduleKey}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        id: 'period',
        header: 'Periode',
        className: 'whitespace-nowrap text-xs text-muted-foreground',
        cell: (inv) => `${formatDateId(inv.periodStart)} – ${formatDateId(inv.periodEnd)}`,
      },
      {
        id: 'dueDate',
        header: 'Jatuh Tempo',
        className: 'whitespace-nowrap text-xs text-muted-foreground',
        cell: (inv) => formatDateId(inv.dueDate),
      },
      {
        id: 'amount',
        header: 'Total',
        align: 'right',
        className: 'tabular-nums',
        cell: (inv) => formatRupiah(inv.amount),
      },
      {
        id: 'paidAmount',
        header: 'Terbayar',
        align: 'right',
        className: 'tabular-nums',
        cell: (inv) => formatRupiah(inv.paidAmount),
      },
      {
        id: 'status',
        header: 'Status',
        cell: (inv) => (
          <Badge variant={inv.status === 'PAID' ? 'default' : 'outline'}>
            {INVOICE_STATUS_LABELS[inv.status]}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        align: 'right',
        hideable: false,
        cell: (inv) => {
          const canPay = inv.status === 'UNPAID' || inv.status === 'PARTIAL';
          const canVoid = inv.status === 'UNPAID' && Number(inv.paidAmount) === 0;
          return (
            <RowActions
              label={inv.number}
              items={[
                {
                  label: 'Catat bayar',
                  icon: CreditCard,
                  hidden: !canPay,
                  onSelect: () => {
                    const rem = Math.max(0, Number(inv.amount) - Number(inv.paidAmount));
                    setPayTarget(inv);
                    setPayAmount(String(rem));
                    setPayMethod('TRANSFER');
                    setPayRef('');
                    setPayNotes('');
                    setActivateSubs(true);
                  },
                },
                {
                  label: 'Batalkan',
                  icon: Ban,
                  destructive: true,
                  hidden: !canVoid,
                  onSelect: () => {
                    setVoidTarget(inv);
                    setVoidReason('');
                  },
                },
              ]}
            >
              {data && (
                <RowActionButton
                  icon={Printer}
                  onClick={() =>
                    printPlatformInvoice({
                      invoice: inv,
                      schoolName: data.name,
                      schoolNpsn: data.npsn,
                      schoolSlug: data.slug,
                      schoolTimezone: data.timezone,
                      payments: data.platformPayments,
                    })
                  }
                >
                  Cetak
                </RowActionButton>
              )}
            </RowActions>
          );
        },
      },
    ],
    [
      data,
      setActivateSubs,
      setPayAmount,
      setPayMethod,
      setPayNotes,
      setPayRef,
      setPayTarget,
      setVoidReason,
      setVoidTarget,
    ],
  );

  return invoiceColumns;
}
