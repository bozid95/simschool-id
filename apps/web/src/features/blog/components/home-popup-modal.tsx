import { ArrowRight, ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { normalizeImageUrl, type WebsitePopup } from '../types';

export function HomePopupModal({
  schoolId,
  base,
  popup,
}: {
  schoolId: string;
  base: string;
  popup?: WebsitePopup;
}) {
  const [open, setOpen] = useState(false);

  const todayYmd = new Date().toLocaleDateString('sv-SE');
  const title = popup?.title?.trim() ?? '';
  const imageSrc = normalizeImageUrl(popup?.imageUrl);
  const linkUrl = popup?.linkUrl?.trim() ?? '';
  const linkLabel = popup?.linkLabel?.trim() || 'Selengkapnya';
  const startsAt = popup?.startsAt?.trim() ?? '';
  const endsAt = popup?.endsAt?.trim() ?? '';

  const isActive =
    !!popup?.enabled &&
    (Boolean(imageSrc) || Boolean(title)) &&
    (!startsAt || startsAt <= todayYmd) &&
    (!endsAt || endsAt >= todayYmd);

  const popupKey = `${title}|${imageSrc}|${linkUrl}|${startsAt}|${endsAt}`;
  const storageKey = `simschool_popup_seen:${schoolId}:${popupKey}`;

  useEffect(() => {
    if (!isActive || typeof window === 'undefined') return;
    try {
      if (window.sessionStorage.getItem(storageKey)) return;
    } catch {
      // sessionStorage may be unavailable; still show popup
    }
    const timer = window.setTimeout(() => setOpen(true), 350);
    return () => window.clearTimeout(timer);
  }, [isActive, storageKey]);

  const handleClose = () => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(storageKey, '1');
    } catch {}
  };

  if (!isActive) return null;

  const isExternal = /^https?:\/\//i.test(linkUrl);
  const resolvedInternal =
    linkUrl && !isExternal
      ? `${base}${linkUrl.startsWith('/') ? linkUrl : `/${linkUrl}`}`
      : '';

  return (
    <Dialog open={open} onOpenChange={(next) => !next && handleClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-md overflow-hidden p-0 sm:max-w-lg"
      >
        <div className="relative flex flex-col">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup popup"
            className="absolute top-3 right-3 z-10 inline-flex size-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
          >
            <X className="size-4" aria-hidden="true" />
          </button>

          {imageSrc && (
            <div className="flex max-h-[65vh] w-full items-center justify-center overflow-hidden bg-muted/40">
              <img
                src={imageSrc}
                alt={title || 'Poster informasi sekolah'}
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
          )}

          {(title || linkUrl) && (
            <div className="flex flex-col gap-3 p-5">
              {title ? (
                <DialogTitle className="text-lg font-bold leading-snug text-foreground">
                  {title}
                </DialogTitle>
              ) : (
                <DialogTitle className="sr-only">Informasi Sekolah</DialogTitle>
              )}
              <DialogDescription className="sr-only">
                Informasi terbaru dari sekolah
              </DialogDescription>
              {linkUrl &&
                (isExternal ? (
                  <Button asChild className="w-full" onClick={handleClose}>
                    <a href={linkUrl} target="_blank" rel="noopener noreferrer">
                      {linkLabel}
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  </Button>
                ) : (
                  <Button asChild className="w-full" onClick={handleClose}>
                    <Link to={resolvedInternal}>
                      {linkLabel}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                ))}
            </div>
          )}
          {!title && !linkUrl && (
            <>
              <DialogTitle className="sr-only">Poster Informasi Sekolah</DialogTitle>
              <DialogDescription className="sr-only">
                Poster informasi terbaru dari sekolah
              </DialogDescription>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
