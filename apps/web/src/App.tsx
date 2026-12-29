import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { toast } from 'sonner';

import { ConfirmProvider } from '@/components/confirm-dialog';
import { GlobalLoadingBar } from '@/components/global-loading-bar';
import { Toaster } from '@/components/ui/sonner';
import { queryClient } from '@/lib/query-client';
import { subscribeSchoolContextMismatch } from '@/lib/school-context';

export default function App({ router }: { router: ReturnType<typeof createBrowserRouter> }) {
  useEffect(() => {
    return subscribeSchoolContextMismatch((nextSchoolName) => {
      toast.warning(
        nextSchoolName
          ? `Sekolah aktif berpindah ke ${nextSchoolName} di tab lain.`
          : 'Sekolah aktif berubah di tab lain.',
        {
          id: 'school-context-mismatch',
          description:
            'Penyimpanan di tab ini dikunci agar data sekolah tidak saling tertimpa. Muat ulang halaman untuk menyinkronkan.',
          duration: Infinity,
          action: {
            label: 'Muat ulang',
            onClick: () => window.location.reload(),
          },
        },
      );
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GlobalLoadingBar router={router} />
      <ConfirmProvider>
        <RouterProvider router={router} />
      </ConfirmProvider>
      <Toaster theme="light" position="top-right" mobileOffset={{ top: 72 }} richColors />
    </QueryClientProvider>
  );
}
