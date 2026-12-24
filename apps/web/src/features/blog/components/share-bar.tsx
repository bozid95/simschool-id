import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ShareBar({
  title,
  url,
  label = 'Bagikan:',
  className,
}: {
  title: string;
  url?: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const shareUrl = url ?? (typeof window !== 'undefined' ? window.location.href : '');
  const waShareHref = `https://wa.me/?text=${encodeURIComponent(
    shareUrl ? `${title}\n${shareUrl}` : title,
  )}`;

  const handleCopy = async () => {
    if (!shareUrl || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Tautan disalin');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Gagal menyalin tautan');
    }
  };

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <a href={waShareHref} target="_blank" rel="noopener noreferrer">
            <Share2 className="size-3.5 text-emerald-600" aria-hidden="true" />
            Bagikan ke WhatsApp
          </a>
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1.5"
          onClick={() => void handleCopy()}
        >
          {copied ? (
            <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
          Salin Tautan
        </Button>
      </div>
    </div>
  );
}
