import { ExternalLink, Monitor, RefreshCw, Smartphone } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function WebsitePreviewDialog({
  href,
  external,
}: {
  href: string;
  external: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [reloadKey, setReloadKey] = useState(0);

  const iframeSrc = `${href}${href.includes('?') ? '&' : '?'}preview=${reloadKey}`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          <Monitor className="size-4" aria-hidden="true" />
          Pratinjau
        </Button>
      </DialogTrigger>
      <DialogContent className="flex h-[88vh] max-w-[95vw] flex-col gap-3 p-4 sm:max-w-6xl">
        <DialogHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 border-b pb-3 pr-8">
          <div>
            <DialogTitle className="text-base">Pratinjau Website Sekolah</DialogTitle>
            <DialogDescription className="text-xs">
              Pastikan perubahan sudah disimpan agar tampil di pratinjau.
            </DialogDescription>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg border bg-muted/40 p-0.5">
              <Button
                type="button"
                size="sm"
                variant={viewport === 'desktop' ? 'secondary' : 'ghost'}
                className="h-7 gap-1 px-2.5 text-xs"
                onClick={() => setViewport('desktop')}
              >
                <Monitor className="size-3.5" aria-hidden="true" />
                Desktop
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewport === 'mobile' ? 'secondary' : 'ghost'}
                className="h-7 gap-1 px-2.5 text-xs"
                onClick={() => setViewport('mobile')}
              >
                <Smartphone className="size-3.5" aria-hidden="true" />
                HP
              </Button>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 gap-1 text-xs"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Muat Ulang
            </Button>
            <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs">
              <a
                href={href}
                target="_blank"
                rel={external ? 'noopener noreferrer' : 'noreferrer'}
              >
                <ExternalLink className="size-3.5" aria-hidden="true" />
                Tab Baru
              </a>
            </Button>
          </div>
        </DialogHeader>
        <div className="flex flex-1 items-center justify-center overflow-hidden rounded-lg border bg-muted/40 p-2">
          {open && (
            <iframe
              key={`${reloadKey}-${viewport}`}
              src={iframeSrc}
              title="Pratinjau website publik"
              className={`h-full rounded-md border bg-background shadow-sm transition-all duration-200 ${
                viewport === 'mobile' ? 'w-[390px] max-w-full' : 'w-full'
              }`}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

