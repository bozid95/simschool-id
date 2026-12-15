import { useQuery } from '@tanstack/react-query';
import { useUrlNumber, useUrlSearch, useUrlState } from '@/hooks/use-url-state';
import { RowActions, RowActionButton } from '@/components/row-actions';
import { FilterBar, SearchFilter, SelectFilter } from '@/components/filter-bar';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatDateId } from '@/features/core/types';
import {
  INVOICE_STATUS_LABELS,
  invoiceBadgeVariant,
  type InvoiceStatus,
} from '@/features/finance/types';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { api } from '@/lib/api';
import { formatRupiah } from '@/lib/format';

import { PLATFORM_MODULE_LABELS, type PlatformInvoiceListItem } from '../types';

type PaginatedInvoices = {
  data: PlatformInvoiceListItem[];
  meta: { page: number; pageSize: number; total: number };
};

const ALL = 'all';
const STATUSES: InvoiceStatus[] = ['UNPAID', 'PARTIAL', 'PAID', 'VOID'];

export function Component() {
  const navigate = useNavigate();
  const [search, setSearch] = useUrlSearch();
  const [status, setStatus] = useUrlState('status', ALL);
  const [page, setPage] = useUrlNumber('page', 1);
  const [pageSize, setPageSize] = useUrlNumber('size', 20);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['platform', 'invoices', page, pageSize, debouncedSearch, status],
    queryFn: () => {
      const qs = new URLSearchParams();
      qs.set('page', String(page));
      qs.set('pageSize', String(pageSize));
      if (debouncedSearch) qs.set('search', debouncedSearch);
      if (status !== ALL) qs.set('status', status);
      return api.get<PaginatedInvoices>(`/platform/invoices?${qs.toString()}`);
    },
  });

  const rows = data?.data ?? [];
  const meta = data?.meta ?? { page: 1, pageSize, total: 0 };
  const today = new Date().toISOString().slice(0, 10);

  const columns = useMemo<DataTableColumn<PlatformInvoiceListItem>[]>(
    () => [
      {
        id: 'number',
        header: 'Invoice',
        hideable: false,
        sortValue: (r) => r.number,
        cell: (r) => (
          <div>
            <div className="font-mono text-sm font-medium">{r.number}</div>
            <div className="text-xs text-muted-foreground">
              {r.items.map((it) => PLATFORM_MODULE_LABELS[it.moduleKey] ?? it.moduleKey).join(', ')}
            </div>
          </div>
        ),
      },
      {
        id: 'school',
        header: 'Sekolah',
        sortValue: (r) => r.schoolName,
        cell: (r) => <span className="font-medium">{r.schoolName}</span>,
      },
      {
        id: 'period',
        header: 'Periode',
        sortValue: (r) => r.periodStart,
        cell: (r) => (
          <span className="text-sm whitespace-nowrap">
            {formatDateId(r.periodStart)} – {formatDateId(r.periodEnd)}
          </span>
        ),
      },
      {
        id: 'due',
        header: 'Jatuh Tempo',
        sortValue: (r) => r.dueDate,
        cell: (r) => {
          const overdue = (r.status === 'UNPAID' || r.status === 'PARTIAL') && r.dueDate < today;
          return (
            <span className={overdue ? 'font-medium text-rose-600' : undefined}>
              {formatDateId(r.dueDate)}
              {overdue ? ' · lewat' : ''}
            </span>
          );
        },
      },
      {
        id: 'amount',
        header: 'Nominal',
        align: 'right',
        sortValue: (r) => Number(r.amount),
        cell: (r) => (
          <div className="text-right tabular-nums">
            <div className="font-medium">{formatRupiah(r.amount)}</div>
            {Number(r.paidAmount) > 0 && r.status !== 'PAID' && (
              <div className="text-xs text-muted-foreground">
                dibayar {formatRupiah(r.paidAmount)}
              </div>
            )}
          </div>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        sortValue: (r) => r.status,
        cell: (r) => (
          <Badge variant={invoiceBadgeVariant(r.status)}>{INVOICE_STATUS_LABELS[r.status]}</Badge>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        align: 'right',
        hideable: false,
        cell: (r) => (
          <RowActions label={r.number}>
            <RowActionButton to={`/platform/schools/${r.schoolId}`}>Kelola</RowActionButton>
          </RowActions>
        ),
      },
    ],
    [today],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tagihan Langganan"
        description="Semua invoice langganan dari seluruh sekolah. Catat pembayaran atau batalkan invoice dari halaman sekolah."
      />
      <Card>
        <CardContent className="pt-6 max-md:pt-0">
          <DataTable
            data={rows}
            columns={columns}
            getRowId={(r) => r.id}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            onRefresh={() => void refetch()}
            isRefreshing={isFetching && !isLoading}
            hasActiveFilters={search.trim() !== '' || status !== ALL}
            onResetFilters={() => {
              setSearch('');
              setStatus(ALL);
              setPage(1);
            }}
            emptyMessage="Belum ada tagihan langganan."
            emptyFilteredMessage="Tidak ada tagihan yang sesuai filter."
            onRowClick={(r) => void navigate(`/platform/schools/${r.schoolId}`)}
            toolbar={
              <FilterBar>
                <SearchFilter
                  id="platform-invoice-search"
                  label="Cari tagihan"
                  value={search}
                  onChange={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  placeholder="Nomor invoice atau nama sekolah"
                />
                <SelectFilter
                  id="platform-invoice-status"
                  label="Status"
                  value={status}
                  onChange={(v) => {
                    setStatus(v);
                    setPage(1);
                  }}
                  options={[
                    { value: ALL, label: 'Semua status' },
                    ...STATUSES.map((s) => ({ value: s, label: INVOICE_STATUS_LABELS[s] })),
                  ]}
                />
              </FilterBar>
            }
            pagination={{
              page: meta.page,
              pageSize: meta.pageSize,
              total: meta.total,
              onPageChange: setPage,
              onPageSizeChange: (next) => {
                setPageSize(next);
                setPage(1);
              },
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
