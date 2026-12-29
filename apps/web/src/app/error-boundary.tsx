import { useEffect, useState } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router';

import { ErrorView } from '@/components/error-view';
import { Button } from '@/components/ui/button';

import { isChunkLoadError, tryChunkReloadOnce } from './chunk-recovery';

export function AppHydrateFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-svh items-center justify-center bg-background px-4 text-muted-foreground"
    >
      <div className="flex flex-col items-center gap-3">
        <div
          aria-hidden="true"
          className="size-8 animate-spin rounded-full border-2 border-primary/25 border-t-primary"
        />
        <span className="text-xs font-medium tracking-wide">Memuat halaman...</span>
      </div>
    </div>
  );
}

export function RouteErrorBoundary() {
  const error = useRouteError();
  const isChunkError = isChunkLoadError(error);
  const [reloading, setReloading] = useState(isChunkError);

  useEffect(() => {
    if (!isChunkError) return;
    const triggered = tryChunkReloadOnce();
    const timer = window.setTimeout(() => setReloading(false), triggered ? 4000 : 0);
    return () => window.clearTimeout(timer);
  }, [isChunkError]);

  if (isChunkError && reloading) {
    return <AppHydrateFallback />;
  }

  if (isChunkError) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background px-4 text-center">
        <p className="text-sm font-medium text-foreground">Gagal memuat halaman</p>
        <p className="max-w-sm text-xs text-muted-foreground">
          Koneksi terganggu atau aplikasi baru saja diperbarui. Klik tombol di bawah untuk memuat
          ulang.
        </p>
        <Button type="button" size="sm" onClick={() => window.location.reload()}>
          Muat Ulang Halaman
        </Button>
      </div>
    );
  }

  const code = isRouteErrorResponse(error) ? String(error.status) : '500';
  return <ErrorView code={code} fullScreen />;
}
