import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { ME_KEY } from '@/lib/query-client';

import { fetchMe } from './api';

export interface SwitchableSchool {
  id: string;
  name: string;
  slug: string | null;
  institutionType: string;
}

export function useMySchools(enabled = true) {
  return useQuery({
    queryKey: ['auth', 'schools'],
    queryFn: () => api.get<SwitchableSchool[]>('/auth/schools'),
    enabled,
    staleTime: 60_000,
  });
}

export function useSwitchSchool() {
  const qc = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (schoolId: string) => {
      const res = await api.post<{ school: SwitchableSchool }>('/auth/switch-school', { schoolId });
      const me = await fetchMe();
      return { school: res.school, me };
    },
    onSuccess: ({ school, me }) => {
      qc.removeQueries({
        predicate: (q) => q.queryKey[0] !== ME_KEY[0] && q.queryKey[0] !== 'auth',
      });
      qc.setQueryData(ME_KEY, me);
      toast.success(`Beralih ke ${school.name}`);
      void navigate('/modules');
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal beralih sekolah');
    },
  });
}
