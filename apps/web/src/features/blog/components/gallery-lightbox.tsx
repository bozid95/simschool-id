import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type GalleryLightboxItem = {
  url: string;
  caption?: string;
  album?: string;
};

export function GalleryLightbox({
  items,
  activeIndex,
  onIndexChange,
  onClose,
}: {
  items: GalleryLightboxItem[];
  activeIndex: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const touchStartX = useRef<number | null>(null);
  const pointerStartX = useRef<number | null>(null);
  const total = items.length;
  const isOpen = activeIndex !== null && total > 0;

  const goPrev = useCallback(() => {
    if (activeIndex === null || total <= 1) return;
    onIndexChange((activeIndex - 1 + total) % total);
  }, [activeIndex, onIndexChange, total]);

  const goNext = useCallback(() => {
    if (activeIndex === null || total <= 1) return;
    onIndexChange((activeIndex + 1) % total);
  }, [activeIndex, onIndexChange, total]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [goNext, goPrev, isOpen, onClose]);

  if (!isOpen || activeIndex === null) return null;
  const current = items[activeIndex];
  if (!current) return null;

  const handleSwipeDelta = (deltaX: number) => {
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) goNext();
    else goPrev();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.album ? `Galeri ${current.album}` : 'Pratinjau foto galeri'}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/90 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      {/* Top bar: counter & close */}
      <div
        className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          {current.album && (
            <div className="truncate text-sm font-semibold text-white">{current.album}</div>
          )}
          <div className="text-xs text-white/70 tabular-nums">
            {activeIndex + 1} / {total}
          </div>
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label="Tutup pratinjau"
          className="rounded-full text-white hover:bg-white/15 hover:text-white"
          onClick={onClose}
        >
          <X className="size-5" aria-hidden="true" />
        </Button>
      </div>

      {/* Main swipeable stage */}
      <div
        className="relative mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center py-3 select-none"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          handleSwipeDelta(endX - touchStartX.current);
          touchStartX.current = null;
        }}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse') pointerStartX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== 'mouse' || pointerStartX.current === null) return;
          handleSwipeDelta(e.clientX - pointerStartX.current);
          pointerStartX.current = null;
        }}
      >
        {total > 1 && (
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label="Foto sebelumnya"
            className="absolute left-1 z-10 size-10 rounded-full bg-white/15 text-white backdrop-blur-xs hover:bg-white/25 sm:left-3"
            onClick={goPrev}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </Button>
        )}

        <div className="flex max-h-full max-w-full flex-col items-center justify-center px-10 sm:px-14">
          <img
            key={current.url}
            src={current.url}
            alt={current.caption || current.album || 'Foto galeri'}
            draggable={false}
            className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
          />
          {current.caption && (
            <p className="mt-3 max-w-2xl text-center text-sm text-white/90">{current.caption}</p>
          )}
        </div>

        {total > 1 && (
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label="Foto berikutnya"
            className="absolute right-1 z-10 size-10 rounded-full bg-white/15 text-white backdrop-blur-xs hover:bg-white/25 sm:right-3"
            onClick={goNext}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </Button>
        )}
      </div>

      {/* Bottom thumbnail strip */}
      {total > 1 && (
        <div
          className="mx-auto flex w-full max-w-4xl items-center justify-center gap-2 overflow-x-auto py-1"
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              aria-label={`Lihat foto ${idx + 1}`}
              onClick={() => onIndexChange(idx)}
              className={cn(
                'relative size-12 shrink-0 overflow-hidden rounded-md border-2 transition-all sm:size-14',
                idx === activeIndex
                  ? 'scale-105 border-white opacity-100'
                  : 'border-transparent opacity-55 hover:opacity-90',
              )}
            >
              <img
                src={item.url}
                alt={item.caption || `Thumbnail ${idx + 1}`}
                loading="lazy"
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
