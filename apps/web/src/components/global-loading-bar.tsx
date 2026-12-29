import { useIsFetching, useIsMutating } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { createBrowserRouter } from 'react-router';

type AppRouter = ReturnType<typeof createBrowserRouter>;

/**
 * Garis progress global di bagian paling atas layar.
 * - Langsung tampil saat React Router mengunduh lazy chunk / berpindah halaman.
 * - Tampil setelah jeda singkat (~180ms) saat ada request API lambat agar tidak berkedip di jaringan cepat.
 */
export function GlobalLoadingBar({ router }: { router: AppRouter }) {
  const fetching = useIsFetching();
  const mutating = useIsMutating();
  const [navigating, setNavigating] = useState(() => router.state.navigation.state !== 'idle');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    return router.subscribe((state) => {
      setNavigating(state.navigation.state !== 'idle');
    });
  }, [router]);

  const busy = navigating || fetching > 0 || mutating > 0;

  useEffect(() => {
    if (!busy) {
      const hideTimer = window.setTimeout(() => setVisible(false), 120);
      return () => window.clearTimeout(hideTimer);
    }
    const delay = navigating ? 0 : 180;
    const showTimer = window.setTimeout(() => setVisible(true), delay);
    return () => window.clearTimeout(showTimer);
  }, [busy, navigating]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label="Memuat data"
      aria-busy="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-100 h-1 overflow-hidden bg-primary/15"
    >
      <div
        className="h-full w-2/5 rounded-full bg-primary shadow-sm"
        style={{
          animation: 'simschool-progress-slide 1.1s ease-in-out infinite',
        }}
      />
      <style>{`
        @keyframes simschool-progress-slide {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(120%); }
          100% { transform: translateX(260%); }
        }
      `}</style>
    </div>
  );
}
