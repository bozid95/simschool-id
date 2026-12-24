import { cn } from '@/lib/utils';

export type MosaicPhoto = {
  url: string;
  alt: string;
  caption?: string;
  album?: string;
};

export function TelegramGalleryMosaic({
  photos,
  radiusClass,
  onSelect,
}: {
  photos: MosaicPhoto[];
  radiusClass: string;
  onSelect: (index: number) => void;
}) {
  if (photos.length === 0) return null;

  const visible = photos.slice(0, 5);
  const extraCount = photos.length - visible.length;

  const renderTile = (photo: MosaicPhoto, index: number, className: string, showExtra = false) => (
    <button
      key={`${photo.url}-${index}`}
      type="button"
      onClick={() => onSelect(index)}
      className={cn(
        'group relative overflow-hidden bg-muted/40 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        className,
      )}
    >
      <img
        src={photo.url}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      {showExtra && extraCount > 0 && (
        <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-bold text-white backdrop-blur-[1px]">
          +{extraCount}
        </span>
      )}
    </button>
  );

  const frameClass = cn(
    'overflow-hidden border border-border/90 bg-border/60 shadow-xs',
    radiusClass,
  );

  if (visible.length === 1) {
    return (
      <div className={frameClass}>{renderTile(visible[0], 0, 'block aspect-[16/10] w-full')}</div>
    );
  }

  if (visible.length === 2) {
    return (
      <div className={cn('grid grid-cols-2 gap-1', frameClass)}>
        {visible.map((p, i) => renderTile(p, i, 'aspect-[4/3] w-full'))}
      </div>
    );
  }

  if (visible.length === 3) {
    return (
      <div className={cn('grid h-56 grid-cols-3 grid-rows-2 gap-1 sm:h-64', frameClass)}>
        {renderTile(visible[0], 0, 'col-span-2 row-span-2 size-full')}
        {renderTile(visible[1], 1, 'size-full')}
        {renderTile(visible[2], 2, 'size-full')}
      </div>
    );
  }

  if (visible.length === 4) {
    return (
      <div className={cn('flex flex-col gap-1', frameClass)}>
        {renderTile(visible[0], 0, 'h-40 w-full sm:h-48')}
        <div className="grid grid-cols-3 gap-1">
          {visible.slice(1).map((p, i) => renderTile(p, i + 1, 'h-20 w-full sm:h-24'))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-1', frameClass)}>
      <div className="grid grid-cols-2 gap-1">
        {renderTile(visible[0], 0, 'h-32 w-full sm:h-40')}
        {renderTile(visible[1], 1, 'h-32 w-full sm:h-40')}
      </div>
      <div className="grid grid-cols-3 gap-1">
        {renderTile(visible[2], 2, 'h-20 w-full sm:h-24')}
        {renderTile(visible[3], 3, 'h-20 w-full sm:h-24')}
        {renderTile(visible[4], 4, 'h-20 w-full sm:h-24', true)}
      </div>
    </div>
  );
}
