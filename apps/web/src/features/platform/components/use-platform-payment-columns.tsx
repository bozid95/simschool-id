import { useMemo } from 'react';
import { type DataTableColumn } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { formatDateTimeWib } from '@/features/core/types';
import { PAYMENT_STATUS_LABELS } from '@/features/finance/types';
import { formatRupiah } from '@/lib/format';
import { PLATFORM_PAYMENT_METHOD_LABELS, type PlatformPayment } from '../types';

export function usePlatformPaymentColumns({ schoolTz }: { schoolTz: string | undefined }) {
  const paymentColumns = useMemo<DataTableColumn<PlatformPayment>[]>(
    () => [
      {
        id: 'invoiceNumber',
        header: 'No. Invoice',
        className: 'font-mono text-xs',
        hideable: false,
        cell: (p) => p.invoiceNumber,
      },
      {
        id: 'paidAt',
        header: 'Waktu Bayar',
        className: 'whitespace-nowrap text-xs text-muted-foreground tabular-nums',
        cell: (p) => formatDateTimeWib(p.paidAt, schoolTz),
      },
      {
        id: 'method',
        header: 'Metode',
        cell: (p) => PLATFORM_PAYMENT_METHOD_LABELS[p.method] ?? p.method,
      },
      {
        id: 'referenceNo',
        header: 'Referensi',
        className: 'text-xs text-muted-foreground',
        cell: (p) => p.referenceNo ?? '—',
      },
      {
        id: 'recordedBy',
        header: 'Dicatat Oleh',
        className: 'text-sm',
        cell: (p) => p.recordedByName,
      },
      {
        id: 'amount',
        header: 'Nominal',
        align: 'right',
        className: 'font-medium tabular-nums',
        cell: (p) => formatRupiah(p.amount),
      },
      {
        id: 'status',
        header: 'Status',
        cell: (p) => (
          <Badge variant={p.status === 'VALID' ? 'default' : 'destructive'}>
            {PAYMENT_STATUS_LABELS[p.status]}
          </Badge>
        ),
      },
    ],
    [schoolTz],
  );

  return paymentColumns;
}
