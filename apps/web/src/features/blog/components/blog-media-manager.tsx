import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Image as ImageIcon, Loader2, RefreshCw, Sparkles, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';

import {
  deleteBlogMedia,
  listBlogMedia,
  uploadBlogImageFile,
  type BlogMediaItem,
} from '../blog-media';

type MediaFilter = 'all' | 'used' | 'unused';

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

export function BlogMediaManager({ canManage }: { canManage: boolean }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<MediaFilter>('all');
  const [uploading, setUploading] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['blog-media-library'],
    queryFn: listBlogMedia,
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

  const cleanupMut = useMutation({
    mutationFn: () => api.post<{ deletedCount: number; freedBytes: number }>('/blog/media/cleanup'),
    onSuccess: (res) => {
      if (res.deletedCount === 0) {
        toast.info('Penyimpanan media website sudah bersih (tidak ada file yatim).');
      } else {
        const kb = Math.max(1, Math.round(res.freedBytes / 1024));
        toast.success(
          `${res.deletedCount} file media tidak terpakai dihapus (~${kb} KB dibebaskan).`,
        );
      }
      void queryClient.invalidateQueries({ queryKey: ['blog-media-library'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal membersihkan media.');
    },
  });

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const totalBytes = data?.totalBytes ?? 0;
  const usedCount = useMemo(() => items.filter((item) => item.inUse).length, [items]);
  const unusedCount = items.length - usedCount;

  const filteredItems = useMemo(() => {
    if (filter === 'used') return items.filter((item) => item.inUse);
    if (filter === 'unused') return items.filter((item) => !item.inUse);
    return items;
  }, [items, filter]);

  const handleUploadFiles = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (images.length === 0) return;
    setUploading(true);
    let successCount = 0;
    try {
      for (const file of images) {
        await uploadBlogImageFile(file);
        successCount += 1;
      }
      toast.success(`${successCount} foto berhasil diunggah ke pustaka media.`);
      void queryClient.invalidateQueries({ queryKey: ['blog-media-library'] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('URL gambar disalin ke clipboard.');
    } catch {
      toast.error('Gagal menyalin URL gambar.');
    }
  };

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
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Pustaka Media Website</CardTitle>
          <CardDescription>
            {isLoading
              ? 'Memuat daftar gambar yang sudah diunggah...'
              : `${items.length} file · ${formatBytes(totalBytes)} total (${usedCount} digunakan, ${unusedCount} belum dipakai)`}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          {canManage && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={cleanupMut.isPending || unusedCount === 0}
                onClick={() => cleanupMut.mutate()}
              >
                {cleanupMut.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="size-3.5" aria-hidden="true" />
                )}
                Bersihkan Media Tidak Terpakai
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="size-3.5" aria-hidden="true" />
                )}
                {uploading ? 'Mengunggah...' : 'Unggah Foto'}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  e.target.value = '';
                  void handleUploadFiles(files);
                }}
              />
            </>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: `Semua (${items.length})` },
              { key: 'used', label: `Digunakan (${usedCount})` },
              { key: 'unused', label: `Belum dipakai (${unusedCount})` },
            ] as const
          ).map((pill) => (
            <Button
              key={pill.key}
              type="button"
              size="sm"
              variant={filter === pill.key ? 'default' : 'outline'}
              className="h-8 rounded-full px-3 text-xs"
              onClick={() => setFilter(pill.key)}
            >
              {pill.label}
            </Button>
          ))}
        </div>

        {error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-8 text-center text-sm text-destructive">
            {error instanceof Error ? error.message : 'Gagal memuat pustaka media.'}
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2 rounded-lg border p-2">
                <Skeleton className="aspect-16/10 w-full rounded" />
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-14 text-center">
            <ImageIcon className="size-8 text-muted-foreground/60" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">
              {items.length === 0
                ? 'Belum ada media tersimpan'
                : 'Tidak ada file sesuai filter yang dipilih'}
            </p>
            <p className="text-xs text-muted-foreground">
              {items.length === 0
                ? 'Klik "Unggah Foto" atau unggah gambar dari berita dan pengaturan website.'
                : 'Coba ubah filter status penggunaan media di atas.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredItems.map((item) => {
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
                    <Badge
                      variant={item.inUse ? 'secondary' : 'outline'}
                      className="absolute top-1.5 left-1.5 bg-background/90 text-[10px] font-medium shadow-sm backdrop-blur"
                    >
                      {item.inUse ? 'Digunakan' : 'Belum dipakai'}
                    </Badge>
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
                        variant="outline"
                        className="h-7 flex-1 text-xs"
                        onClick={() => void handleCopyUrl(item.url)}
                      >
                        <Copy className="size-3" aria-hidden="true" />
                        Salin URL
                      </Button>
                      {canManage && (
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
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
