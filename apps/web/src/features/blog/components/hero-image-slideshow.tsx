import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FocusEvent, type TouchEvent } from 'react';
import { cn } from '@/lib/utils';

export interface HeroImageSlideshowProps {
  slides: string[];
  alt: string;
  variant?: 'background' | 'framed';
  className?: string;
  imageClassName?: string;
  intervalMs?: number;
  showControls?: boolean;
  controlsClassName?: string;
}

export function HeroImageSlideshow({
  slides,
  alt,
  variant = 'background',
  className,
  imageClassName,
  intervalMs = 3800,
  showControls = true,
  controlsClassName,
}: HeroImageSlideshowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const goTo = useCallback(
    (index: number) => {
      if (count <= 1) return;
      setActiveIndex((prev) => {
        const next = ((index % count) + count) % count;
        if (next !== prev) setPrevIndex(prev);
        return next;
      });
    },
    [count],
  );
  const goNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);
  const goPrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);

  useEffect(() => {
    const onVis = () => setIsHidden(document.hidden);
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (count <= 1 || isPaused || isHidden || intervalMs <= 0) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        setPrevIndex(prev);
        return (prev + 1) % count;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, isPaused, isHidden, intervalMs]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (count > 1) touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (count <= 1 || startX === null || typeof endX !== 'number') return;
    const delta = endX - startX;
    if (Math.abs(delta) >= 40) (delta < 0 ? goNext : goPrev)();
  };
  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsPaused(false);
  };

  if (count === 0) return null;

  if (count === 1) {
    return (
      <div className={cn('relative overflow-hidden', className)}>
        <img
          src={slides[0]}
          alt={alt}
          loading="eager"
          decoding="async"
          className={cn('size-full object-cover', imageClassName)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn('group/slideshow relative overflow-hidden', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Galeri hero ${alt}`}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={handleBlur}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {slides.map((src, idx) => {
        const isActive = idx === safeIndex;
        const isPrev = idx === prevIndex && !isActive;
        const shouldBlend = isActive && prevIndex !== null;
        return (
          <div
            key={`${src}-${idx}`}
            aria-hidden={!isActive}
            className={cn(
              'absolute inset-0 size-full overflow-hidden will-change-[opacity,transform]',
              isActive
                ? shouldBlend
                  ? 'sim-slide-blend-in z-[2]'
                  : 'z-[2] opacity-100'
                : isPrev
                  ? 'pointer-events-none z-[1] opacity-100'
                  : 'pointer-events-none z-0 opacity-0',
            )}
          >
            <img
              src={src}
              alt={isActive ? alt : ''}
              loading={idx <= 2 ? 'eager' : 'lazy'}
              decoding="async"
              className={cn('size-full object-cover', imageClassName)}
            />
          </div>
        );
      })}

      {showControls && variant === 'framed' && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Foto sebelumnya"
            className="absolute top-1/2 left-3 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition-opacity hover:bg-black/60 focus-visible:opacity-100 sm:opacity-0 sm:group-hover/slideshow:opacity-100"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Foto berikutnya"
            className="absolute top-1/2 right-3 z-20 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition-opacity hover:bg-black/60 focus-visible:opacity-100 sm:opacity-0 sm:group-hover/slideshow:opacity-100"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
          <div
            className={cn(
              'absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1.5 backdrop-blur-xs',
              controlsClassName,
            )}
          >
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Tampilkan foto ${idx + 1} dari ${count}`}
                aria-current={idx === safeIndex ? 'true' : undefined}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  idx === safeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80',
                )}
              />
            ))}
          </div>
        </>
      )}

      {showControls && variant === 'background' && (
        <div
          className={cn(
            'absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-white backdrop-blur-xs sm:top-auto sm:right-4 sm:bottom-4 sm:gap-1.5',
            controlsClassName,
          )}
        >
          <button
            type="button"
            onClick={goPrev}
            aria-label="Foto sebelumnya"
            className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-white/20"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-1 px-0.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Tampilkan foto ${idx + 1} dari ${count}`}
                aria-current={idx === safeIndex ? 'true' : undefined}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  idx === safeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={goNext}
            aria-label="Foto berikutnya"
            className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-white/20"
          >
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
