import { Power, PowerOff } from 'lucide-react';
import { useMemo } from 'react';

import { type DataTableColumn } from '@/components/data-table';
import { RowActionButton } from '@/components/row-actions';
import { Badge } from '@/components/ui/badge';

import { SCHOOL_MODULE_LABELS, type PlatformSchoolModule } from '../types';

export function useModuleColumns({
  isMutating,
  mutateModule,
}: {
  isMutating: boolean;
  mutateModule: (payload: { moduleKey: string; enabled: boolean }) => void;
}) {
  const moduleColumns = useMemo<DataTableColumn<PlatformSchoolModule>[]>(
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
        header: 'Status',
        cell: (r) => (
          <Badge variant={r.enabled ? 'default' : 'secondary'}>
            {r.enabled ? 'Aktif' : 'Nonaktif'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        align: 'right',
        hideable: false,
        cell: (r) => {
          if (r.moduleKey === 'core') {
            return <span className="text-xs text-muted-foreground">Selalu aktif</span>;
          }
          return r.enabled ? (
            <RowActionButton
              icon={PowerOff}
              disabled={isMutating}
              onClick={() => mutateModule({ moduleKey: r.moduleKey, enabled: false })}
            >
              Nonaktifkan
            </RowActionButton>
          ) : (
            <RowActionButton
              icon={Power}
              disabled={isMutating}
              onClick={() => mutateModule({ moduleKey: r.moduleKey, enabled: true })}
            >
              Aktifkan
            </RowActionButton>
          );
        },
      },
    ],
    [isMutating, mutateModule],
  );

  return moduleColumns;
}
