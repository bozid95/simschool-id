import { type UseMutateFunction } from '@tanstack/react-query';
import { RowActions, RowActionButton } from '@/components/row-actions';
import { CalendarClock } from 'lucide-react';
import { useMemo } from 'react';
import { type DataTableColumn } from '@/components/data-table';
import { Badge } from '@/components/ui/badge';
import { formatDateId } from '@/features/core/types';
import { SUB_STATUS_LABELS, SCHOOL_MODULE_LABELS, type SubscriptionRow } from '../types';

export function useSubscriptionColumns({
  isMutatingSub,
  mutateSub,
  setExtendDate,
  setExtendTarget,
}: {
  isMutatingSub: boolean;
  mutateSub: UseMutateFunction<
    unknown,
    Error,
    { moduleKey: string; action: 'activate' | 'extend' | 'suspend' | 'cancel'; to?: string },
    unknown
  >;
  setExtendDate: React.Dispatch<React.SetStateAction<string>>;
  setExtendTarget: React.Dispatch<React.SetStateAction<string | null>>;
}) {
  const subColumns = useMemo<DataTableColumn<SubscriptionRow>[]>(
    () => [
      {
        id: 'module',
        header: 'Modul',
        hideable: false,
        className: 'font-medium',
        cell: (r) => SCHOOL_MODULE_LABELS[r.moduleKey] ?? r.moduleKey,
      },
      {
        id: 'status',
        header: 'Status Langganan',
        cell: (r) => (
          <Badge variant={r.status === 'ACTIVE' ? 'default' : 'secondary'}>
            {SUB_STATUS_LABELS[r.status] ?? 'Belum Berlangganan'}
          </Badge>
        ),
      },
      {
        id: 'endsAt',
        header: 'Berlaku s/d',
        cell: (r) =>
          r.status === 'NOT_SUBSCRIBED'
            ? '—'
            : r.endsAt
              ? formatDateId(r.endsAt.slice(0, 10))
              : 'Tanpa batas',
      },
      {
        id: 'enabled',
        header: 'Status di Sekolah',
        cell: (r) => (
          <Badge variant={r.moduleEnabled ? 'outline' : 'secondary'}>
            {r.moduleEnabled ? 'Aktif di Menu' : 'Nonaktif'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        align: 'right',
        hideable: false,
        cell: (r) => (
          <RowActions
            label={r.moduleKey}
            items={[
              {
                label: 'Aktifkan',
                hidden: r.status === 'ACTIVE',
                disabled: isMutatingSub,
                onSelect: () => mutateSub({ moduleKey: r.moduleKey, action: 'activate' }),
              },
              {
                label: 'Tangguhkan',
                destructive: true,
                confirm: {
                  title: `Tangguhkan modul ${r.moduleKey}?`,
                  description: 'Sekolah tidak bisa memakai modul ini sampai diaktifkan lagi.',
                  confirmLabel: 'Tangguhkan',
                  destructive: true,
                },
                hidden: r.status !== 'ACTIVE',
                disabled: isMutatingSub,
                onSelect: () => mutateSub({ moduleKey: r.moduleKey, action: 'suspend' }),
              },
            ]}
          >
            <RowActionButton
              icon={CalendarClock}
              disabled={isMutatingSub}
              onClick={() => {
                setExtendTarget(r.moduleKey);
                setExtendDate(r.endsAt ? r.endsAt.slice(0, 10) : '');
              }}
            >
              Masa berlaku
            </RowActionButton>
          </RowActions>
        ),
      },
    ],
    [isMutatingSub, mutateSub, setExtendDate, setExtendTarget],
  );

  return subColumns;
}
