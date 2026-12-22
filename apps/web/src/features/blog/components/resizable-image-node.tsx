import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react';
import { AlignCenter, AlignLeft, AlignRight, Trash2 } from 'lucide-react';
import { useRef, type PointerEvent as ReactPointerEvent } from 'react';

import { Button } from '@/components/ui/button';

import { normalizeImageUrl } from '../types';

type ImageAlign = 'left' | 'center' | 'right';

const WIDTH_PRESETS = ['25%', '50%', '75%', '100%'] as const;

export function ResizableImageView({
  node,
  updateAttributes,
  deleteNode,
  selected,
}: NodeViewProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const src = normalizeImageUrl(String(node.attrs.src ?? '')) || String(node.attrs.src ?? '');
  const alt = String(node.attrs.alt ?? '');
  const width = (node.attrs.width as string | null) || '25%';
  const align = ((node.attrs.align as ImageAlign | null) || 'center') as ImageAlign;

  const alignClass = align === 'left' ? 'mr-auto' : align === 'right' ? 'ml-auto' : 'mx-auto';

  const startResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const img = imgRef.current;
    const parent = img?.closest('.ProseMirror') as HTMLElement | null;
    if (!img || !parent) return;

    const startX = e.clientX;
    const startWidth = img.getBoundingClientRect().width;
    const maxWidth = Math.max(200, parent.getBoundingClientRect().width - 32);

    const onMove = (ev: PointerEvent) => {
      const delta = ev.clientX - startX;
      const nextPx = Math.min(maxWidth, Math.max(120, startWidth + delta));
      const pct = Math.min(100, Math.max(15, Math.round((nextPx / maxWidth) * 100)));
      updateAttributes({ width: `${pct}%` });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <NodeViewWrapper className="my-4" data-align={align}>
      {selected && (
        <div
          contentEditable={false}
          className={`mb-2 flex w-fit flex-wrap items-center gap-1 rounded-lg border bg-popover p-1 text-xs shadow-md ${alignClass}`}
        >
          {WIDTH_PRESETS.map((preset) => (
            <Button
              key={preset}
              type="button"
              size="sm"
              variant={width === preset ? 'secondary' : 'ghost'}
              className="h-6 px-2 text-xs"
              onClick={() => updateAttributes({ width: preset })}
            >
              {preset}
            </Button>
          ))}
          <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
          <Button
            type="button"
            size="icon"
            variant={align === 'left' ? 'secondary' : 'ghost'}
            className="size-6"
            title="Rata kiri"
            onClick={() => updateAttributes({ align: 'left' })}
          >
            <AlignLeft className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant={align === 'center' ? 'secondary' : 'ghost'}
            className="size-6"
            title="Rata tengah"
            onClick={() => updateAttributes({ align: 'center' })}
          >
            <AlignCenter className="size-3.5" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant={align === 'right' ? 'secondary' : 'ghost'}
            className="size-6"
            title="Rata kanan"
            onClick={() => updateAttributes({ align: 'right' })}
          >
            <AlignRight className="size-3.5" />
          </Button>
          <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-6 text-muted-foreground hover:text-destructive"
            title="Hapus gambar"
            onClick={() => deleteNode()}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      )}

      <div className={`group relative max-w-full ${alignClass}`} style={{ width }}>
        <div
          className={`relative overflow-hidden rounded-lg border ${
            selected ? 'ring-2 ring-primary ring-offset-2' : 'border-border'
          }`}
        >
          <img
            ref={imgRef}
            src={src}
            alt={alt || 'Gambar artikel'}
            className="block h-auto w-full"
            draggable={false}
          />
          <div
            contentEditable={false}
            role="separator"
            aria-orientation="vertical"
            title="Tarik untuk mengubah ukuran gambar"
            onPointerDown={startResize}
            className="absolute top-1/2 right-1.5 h-10 w-2 -translate-y-1/2 cursor-ew-resize rounded-full bg-primary/80 opacity-0 shadow transition-opacity group-hover:opacity-100"
          />
        </div>
      </div>
    </NodeViewWrapper>
  );
}
