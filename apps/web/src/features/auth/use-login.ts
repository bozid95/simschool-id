import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';

import { ME_KEY } from '@/lib/query-client';

import { login } from './api';

export function useLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationKey: ['login'],
    mutationFn: login,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ME_KEY });
      const from = (location.state as { from?: unknown } | null)?.from;
      const target =
        typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') && from !== '/'
          ? from
          : '/app';
      void navigate(target, { replace: true });
    },
  });
}
