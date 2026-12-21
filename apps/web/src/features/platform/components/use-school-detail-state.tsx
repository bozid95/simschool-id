import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { toast } from 'sonner';

import { api } from '@/lib/api';

import {
  SCHOOL_MODULE_LABELS,
  type PlatformSchoolDetail,
  type PlatformSchoolModule,
} from '../types';
import { useModuleColumns } from './use-module-columns';

export function useSchoolDetailState() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const [identityOpen, setIdentityOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['platform', 'school', id],
    queryFn: () => api.get<PlatformSchoolDetail>(`/platform/schools/${id}`),
    enabled: !!id,
  });

  const moduleMutation = useMutation({
    mutationFn: (payload: { moduleKey: string; enabled: boolean }) =>
      api.patch(`/platform/schools/${id}/modules/${payload.moduleKey}`, {
        enabled: payload.enabled,
      }),
    onSuccess: () => {
      toast.success('Modul sekolah berhasil diperbarui');
      void qc.invalidateQueries({ queryKey: ['platform', 'school', id] });
      void qc.invalidateQueries({ queryKey: ['platform', 'schools'] });
      void qc.invalidateQueries({ queryKey: ['platform', 'overview'] });
      void qc.invalidateQueries({ queryKey: ['platform', 'analytics'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui modul sekolah');
    },
  });

  const moduleRows = useMemo<PlatformSchoolModule[]>(() => {
    const existing = data?.modules ?? [];
    const byKey = new Map(existing.map((m) => [m.moduleKey, m]));
    const keys = Array.from(new Set([...Object.keys(SCHOOL_MODULE_LABELS), ...byKey.keys()]));
    return keys.map((moduleKey) => {
      const mod = byKey.get(moduleKey);
      return {
        moduleKey,
        enabled: mod?.enabled ?? moduleKey === 'core',
      };
    });
  }, [data?.modules]);

  const moduleColumns = useModuleColumns({
    mutateModule: moduleMutation.mutate,
    isMutating: moduleMutation.isPending,
  });

  return {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
    moduleRows,
    moduleColumns,
    identityOpen,
    setIdentityOpen,
    statusOpen,
    setStatusOpen,
  };
}

export type SchoolDetailState = ReturnType<typeof useSchoolDetailState>;
