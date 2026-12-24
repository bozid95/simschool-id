import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Image as ImageIcon, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

import { deleteBlogMedia, listBlogMedia, type BlogMediaItem } from '../blog-media';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function BlogMediaLibraryDialog({
  open,
  onOpenChange,
  onSelect,
  title = 'Pustaka Media',
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (url: string) => void;
  title?: string;
}) {
  const queryClient = useQueryClient();
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['blog-media-library'],
    queryFn: listBlogMedia,
    enabled: open,
  });

  const deleteMut = useMutation({
    mutationFn: (filename: string) => deleteBlogMedia(filename),
    onSuccess: () => {
      toast.success('Gambar berhasil dihapus dari pustaka.');
      void queryClient.invalidateQueries({ queryKey: ['blog-media-library'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menghapus gambar.');
    },
  });

  const items = data?.items ?? [];
  const totalBytes = data?.totalBytes ?? 0;

  const handleDelete = (item: BlogMediaItem) => {
    if (item.inUse) {
      toast.warning('Gambar sedang digunakan di berita atau pengaturan website.');
      return;
    }
    const ok = window.confirm(`Hapus gambar "${item.filename}" dari pustaka media?`);
    if (!ok) return;
    deleteMut.mutate(item.filename);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-4xl flex-col overflow-hidden">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>
                {isLoading
                  ? 'Memuat daftar gambar yang sudah diunggah...'
                  : `${items.length} file · ${formatBytes(totalBytes)} total`}
              </DialogDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              <RefreshCw
                className={`size-3.5 ${isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Muat Ulang
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1">
          {error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-8 text-center text-sm text-destructive">
              {error instanceof Error ? error.message : 'Gagal memuat pustaka media.'}
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2 rounded-lg border p-2">
                  <Skeleton className="aspect-16/10 w-full rounded" />
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-16 text-center">
              <ImageIcon className="size-8 text-muted-foreground/60" aria-hidden="true" />
              <p className="text-sm font-medium text-foreground">Belum ada media tersimpan</p>
              <p className="text-xs text-muted-foreground">
                Unggah gambar dari berita atau pengaturan website untuk melihatnya di sini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => {
                const deletingThis = deleteMut.isPending && deleteMut.variables === item.filename;
                return (
                  <div
                    key={item.filename}
                    className="group flex flex-col overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-sm"
                  >
                    <div className="relative aspect-16/10 overflow-hidden bg-muted/40">
                      <img
                        src={item.url}
                        alt={item.filename}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                      {item.inUse && (
                        <Badge
                          variant="secondary"
                          className="absolute top-1.5 left-1.5 bg-background/90 text-[10px] font-medium shadow-sm backdrop-blur"
                        >
                          Digunakan
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5 p-2.5">
                      <p
                        className="truncate text-xs font-medium text-foreground"
                        title={item.filename}
                      >
                        {item.filename}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {formatDate(item.createdAt)} · {formatBytes(item.size)}
                      </p>
                      <div className="mt-auto flex items-center gap-1.5 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          className="h-7 flex-1 text-xs"
                          onClick={() => {
                            onSelect(item.url);
                            onOpenChange(false);
                          }}
                        >
                          <Check className="size-3" aria-hidden="true" />
                          Pilih
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="size-7 shrink-0 text-muted-foreground hover:text-destructive disabled:opacity-40"
                          disabled={item.inUse || deleteMut.isPending}
                          title={
                            item.inUse
                              ? 'Tidak dapat dihapus karena sedang digunakan'
                              : 'Hapus gambar'
                          }
                          aria-label={`Hapus ${item.filename}`}
                          onClick={() => handleDelete(item)}
                        >
                          {deletingThis ? (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
