import { useQuery } from '@tanstack/react-query';
import { Bug, Check, Copy, Download, ExternalLink, Info, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useMe } from '@/features/auth/use-me';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

interface UpdateStatusView {
  enabled: boolean;
  currentVersion: string;
  latestVersion: string;
  updateAvailable: boolean;
  releaseUrl: string;
  checkedAt: string | null;
}

const STORAGE_KEY = 'simschool:auto-update-check';
const UPDATE_CMD = 'sudo simschool update';

function readAutoCheck(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function UpdateAvailableButton({ aboutPath = '/about' }: { aboutPath?: string }) {
  const { data: me } = useMe();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [autoCheck, setAutoCheck] = useState<boolean>(readAutoCheck);

  const canCheck = !!me && (me.isPlatformAdmin || me.permissions.includes('system.module.manage'));

  const { data } = useQuery({
    queryKey: ['system', 'update-status'],
    queryFn: () => api.get<UpdateStatusView>('/system/update-status'),
    enabled: canCheck && (autoCheck || open),
    staleTime: 30 * 60 * 1000,
    retry: false,
  });

  if (!canCheck) return null;

  const currentVersion = data?.currentVersion ?? __APP_VERSION__;
  const latestVersion = data?.latestVersion ?? currentVersion;
  const updateAvailable = autoCheck && Boolean(data?.updateAvailable);
  const releaseUrl = data?.releaseUrl ?? 'https://github.com/bozid95/simschool-id/releases';

  const toggleAutoCheck = () => {
    const next = !autoCheck;
    setAutoCheck(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // abaikan jika storage dibatasi
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(UPDATE_CMD);
      setCopied(true);
      toast.success('Perintah pembaruan disalin');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Gagal menyalin perintah');
    }
  };

  return (
    <>
      {updateAvailable && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mb-1.5 flex w-full items-center justify-between gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/40 px-3 py-2 text-left text-xs font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
        >
          <span className="flex items-center gap-2 truncate">
            <Download className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Pembaruan Tersedia</span>
          </span>
          <span
            className="size-2 shrink-0 rounded-full bg-emerald-500"
            aria-label="Versi baru tersedia"
          />
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2 pr-6">
              <DialogTitle>Pembaruan Aplikasi</DialogTitle>
              <Badge variant="outline" className="font-mono text-xs">
                v{currentVersion}
              </Badge>
            </div>
          </DialogHeader>

          <div className="flex flex-col gap-4 text-sm">
            {data?.updateAvailable ? (
              <>
                <div className="flex items-center gap-2 rounded-lg bg-emerald-700 px-3.5 py-2.5 text-sm font-medium text-white">
                  <Download className="size-4 shrink-0" aria-hidden="true" />
                  <span>Versi baru tersedia: v{latestVersion}</span>
                </div>

                <div className="flex flex-col gap-2 text-muted-foreground">
                  <p>Versi terbaru SIMSchool sudah tersedia. Pertimbangkan memperbarui untuk:</p>
                  <ul className="flex flex-col gap-1.5 text-xs sm:text-sm">
                    <li className="flex items-start gap-2">
                      <Sparkles
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>Mendapatkan fitur dan penyempurnaan terbaru</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Bug className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>Memperbaiki kendala yang ditemukan pada versi sebelumnya</span>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <div className="rounded-lg border bg-muted/40 px-3.5 py-2.5 text-sm text-muted-foreground">
                Aplikasi sudah menggunakan versi terbaru (
                <span className="font-mono">v{currentVersion}</span>).
              </div>
            )}

            <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs leading-relaxed text-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                Disarankan membaca{' '}
                <a
                  href={releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium underline underline-offset-2"
                >
                  catatan rilis
                </a>{' '}
                atau halaman{' '}
                <Link
                  to={aboutPath}
                  onClick={() => setOpen(false)}
                  className="font-medium underline underline-offset-2"
                >
                  Tentang aplikasi
                </Link>{' '}
                sebelum memperbarui server.
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Jalankan perintah ini di terminal server VPS Anda:
              </span>
              <div className="flex items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2">
                <code className="flex-1 truncate font-mono text-xs">{UPDATE_CMD}</code>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 shrink-0 px-2 text-xs"
                  onClick={() => void handleCopy()}
                >
                  {copied ? (
                    <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                  {copied ? 'Disalin' : 'Salin'}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs font-medium text-foreground">Cek pembaruan otomatis</span>
              <button
                type="button"
                role="switch"
                aria-checked={autoCheck}
                onClick={toggleAutoCheck}
                className={cn(
                  'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors',
                  autoCheck ? 'bg-primary' : 'bg-muted-foreground/30',
                )}
              >
                <span
                  className={cn(
                    'pointer-events-none block size-4 rounded-full bg-background shadow transition-transform',
                    autoCheck ? 'translate-x-4.5' : 'translate-x-0.5',
                  )}
                />
              </button>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Tutup
            </Button>
            <Button asChild>
              <a href={releaseUrl} target="_blank" rel="noreferrer">
                Catatan Rilis
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SidebarVersionBadge({ onOpen }: { onOpen?: () => void }) {
  return (
    <div className="mt-1 text-center text-[11px] text-sidebar-foreground/50">
      {onOpen ? (
        <button type="button" onClick={onOpen} className="hover:underline">
          Versi v{__APP_VERSION__}
        </button>
      ) : (
        <span>Versi v{__APP_VERSION__}</span>
      )}
    </div>
  );
}
