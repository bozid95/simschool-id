import { useUrlNumber, useUrlSearch } from '@/hooks/use-url-state';
import { RowActions, RowActionButton } from '@/components/row-actions';
import { FilterBar, SearchFilter } from '@/components/filter-bar';
import { Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMe } from '@/features/auth/use-me';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { GuardianFormSheet } from '../components/guardian-form-dialog';
import { useGuardians } from '../hooks';
import { RELATION_LABELS, type Guardian } from '../types';

export function Component() {
  const { data: me } = useMe();
  const canUpdate = (me?.permissions ?? []).includes('core.student.update');

  const [search, setSearch] = useUrlSearch();
  const [page, setPage] = useUrlNumber('page', 1);
  const [pageSize, setPageSize] = useUrlNumber('size', 20);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingGuardian, setEditingGuardian] = useState<Guardian | null>(null);

  const {
    data: guardiansRes,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGuardians({
    page,
    pageSize,
    search: debouncedSearch || undefined,
  });

  const guardians = guardiansRes?.data ?? [];
  const meta = guardiansRes?.meta ?? { page: 1, pageSize, total: 0 };
  const hasActiveFilters = !!debouncedSearch;

  const resetFilters = () => {
    setSearch('');
    setPage(1);
  };

  const columns = useMemo<DataTableColumn<Guardian>[]>(
    () => [
      {
        id: 'name',
        header: 'Nama',
        sortValue: (g) => g.name,
        className: 'font-medium',
        hideable: false,
        cell: (g) => g.name,
      },
      {
        id: 'phone',
        header: 'Nomor HP',
        sortValue: (g) => g.phone ?? '',
        cell: (g) => g.phone ?? '—',
      },
      {
        id: 'email',
        mobile: 'full',
        header: 'Email',
        sortValue: (g) => g.email ?? '',
        cell: (g) => g.email ?? '—',
      },
      {
        id: 'students',
        mobile: 'full',
        header: 'Siswa tertaut',
        cell: (g) =>
          g.students.length === 0 ? (
            <span className="text-muted-foreground">—</span>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {g.students.map((s) => (
                <Badge key={s.id} variant="outline">
                  {s.name} ({RELATION_LABELS[s.relation]})
                </Badge>
              ))}
            </div>
          ),
      },
      ...(canUpdate
        ? [
            {
              id: 'actions',
              header: 'Aksi',
              align: 'right' as const,
              hideable: false,
              cell: (g: Guardian) => (
                <RowActions label={g.name}>
                  <RowActionButton
                    icon={Pencil}
                    onClick={() => {
                      setEditingGuardian(g);
                      setSheetOpen(true);
                    }}
                  >
                    Ubah
                  </RowActionButton>
                </RowActions>
              ),
            },
          ]
        : []),
    ],
    [canUpdate],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Wali murid"
        description="Data orang tua dan wali siswa"
        actions={
          canUpdate ? (
            <Button
              type="button"
              onClick={() => {
                setEditingGuardian(null);
                setSheetOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              Tambah wali
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardContent className="pt-6 max-md:pt-0">
          <DataTable
            data={guardians}
            columns={columns}
            getRowId={(g) => g.id}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            onRefresh={() => void refetch()}
            isRefreshing={isFetching && !isLoading}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            emptyAction={
              canUpdate ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setEditingGuardian(null);
                    setSheetOpen(true);
                  }}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Tambah wali
                </Button>
              ) : undefined
            }
            emptyMessage="Belum ada data wali murid."
            emptyFilteredMessage="Tidak ada wali murid yang sesuai dengan pencarian."
            toolbar={
              <FilterBar>
                <SearchFilter
                  id="guardians-search"
                  label="Cari wali murid"
                  value={search}
                  onChange={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  placeholder="Nama, nomor HP, atau email"
                />
              </FilterBar>
            }
            renderMobileCard={(g) => (
              <div className="flex items-start justify-between gap-3 rounded-lg border p-3.5">
                <div className="min-w-0">
                  <div className="font-semibold">{g.name}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {[g.phone, g.email].filter(Boolean).join(' · ') || 'Tanpa kontak'}
                  </div>
                  {g.students.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {g.students.map((s) => (
                        <Badge key={s.id} variant="outline">
                          {s.name} ({RELATION_LABELS[s.relation]})
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                {canUpdate && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingGuardian(g);
                      setSheetOpen(true);
                    }}
                  >
                    Ubah
                  </Button>
                )}
              </div>
            )}
            pagination={{
              page: meta.page,
              pageSize: meta.pageSize,
              total: meta.total,
              onPageChange: setPage,
              onPageSizeChange: setPageSize,
            }}
          />
        </CardContent>
      </Card>

      <GuardianFormSheet open={sheetOpen} onOpenChange={setSheetOpen} guardian={editingGuardian} />
    </div>
  );
}
