import { ImageUp, Images, Loader2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';

import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl, type WebsiteGalleryAlbum } from '../types';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

export function GalleryTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { albums, setAlbums } = settings;
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const addAlbum = () => {
    const next: WebsiteGalleryAlbum = {
      id: `album-${Date.now()}`,
      title: `Album Kegiatan ${albums.length + 1}`,
      description: '',
      date: new Date().toISOString().slice(0, 10),
      photos: [],
    };
    setAlbums((prev) => [next, ...prev]);
  };

  const updateAlbum = (idx: number, patch: Partial<WebsiteGalleryAlbum>) => {
    setAlbums((prev) => prev.map((a, i) => (i === idx ? { ...a, ...patch } : a)));
  };

  const removeAlbum = (idx: number) => {
    setAlbums((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUploadPhotos = async (idx: number, album: WebsiteGalleryAlbum, files: File[]) => {
    const remaining = 12 - album.photos.length;
    if (remaining <= 0) {
      toast.error('Maksimal 12 foto per album.');
      return;
    }
    const picked = files.filter((f) => f.type.startsWith('image/')).slice(0, remaining);
    if (picked.length === 0) return;

    setUploadingId(album.id);
    try {
      const uploaded: { url: string; caption: string }[] = [];
      for (const file of picked) {
        const url = await uploadBlogImageFile(file);
        uploaded.push({ url, caption: '' });
      }
      updateAlbum(idx, { photos: [...album.photos, ...uploaded] });
      toast.success(`${uploaded.length} foto berhasil diunggah ke album.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <TabsContent value="gallery" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Galeri Foto &amp; Album Kegiatan</CardTitle>
            <CardDescription>
              Tampilkan dokumentasi kegiatan di halaman /galeri website publik (maks. 12 album, 12
              foto per album, otomatis kompres WebP).
            </CardDescription>
          </div>
          {canManage && albums.length < 12 && (
            <Button type="button" size="sm" variant="outline" onClick={addAlbum}>
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Album
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {albums.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              <Images className="size-8 opacity-40" aria-hidden="true" />
              <p>Belum ada album foto. Klik &ldquo;Tambah Album&rdquo; untuk memulai galeri.</p>
            </div>
          ) : (
            albums.map((album, idx) => (
              <div key={album.id} className="flex flex-col gap-4 rounded-xl border bg-muted/15 p-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="flex flex-col gap-1 md:col-span-5">
                    <Label className="text-xs">Judul Album</Label>
                    <Input
                      value={album.title}
                      maxLength={100}
                      disabled={!canManage}
                      placeholder="Misal: Wisuda & Pelepasan 2026"
                      onChange={(e) => updateAlbum(idx, { title: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1 md:col-span-4">
                    <Label className="text-xs">Deskripsi Singkat</Label>
                    <Input
                      value={album.description}
                      maxLength={300}
                      disabled={!canManage}
                      placeholder="Keterangan kegiatan..."
                      onChange={(e) => updateAlbum(idx, { description: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <Label className="text-xs">Tanggal</Label>
                    <Input
                      type="date"
                      value={album.date}
                      disabled={!canManage}
                      onChange={(e) => updateAlbum(idx, { date: e.target.value })}
                    />
                  </div>
                  <div className="flex items-end justify-end md:col-span-1">
                    {canManage && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="text-muted-foreground hover:text-destructive"
                        aria-label={`Hapus album ${album.title}`}
                        onClick={() => removeAlbum(idx)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Foto ({album.photos.length}/12)
                  </span>
                  {canManage && album.photos.length < 12 && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted">
                      {uploadingId === album.id ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImageUp className="size-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {uploadingId === album.id ? 'Mengunggah...' : 'Unggah Foto (Bisa Banyak)'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="hidden"
                        disabled={uploadingId !== null}
                        onChange={(e) => {
                          const list = Array.from(e.target.files ?? []);
                          e.target.value = '';
                          void handleUploadPhotos(idx, album, list);
                        }}
                      />
                    </label>
                  )}
                </div>

                {album.photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {album.photos.map((photo, pIdx) => (
                      <div
                        key={`${photo.url}-${pIdx}`}
                        className="flex flex-col gap-1.5 rounded-lg border bg-background p-2"
                      >
                        <div className="relative aspect-4/3 overflow-hidden rounded bg-muted/30">
                          <img
                            src={normalizeImageUrl(photo.url)}
                            alt={photo.caption || album.title}
                            className="size-full object-cover"
                          />
                          {canManage && (
                            <Button
                              type="button"
                              size="icon"
                              variant="destructive"
                              className="absolute top-1 right-1 size-6"
                              aria-label="Hapus foto"
                              onClick={() =>
                                updateAlbum(idx, {
                                  photos: album.photos.filter((_, i) => i !== pIdx),
                                })
                              }
                            >
                              <Trash2 className="size-3" aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                        <Input
                          value={photo.caption}
                          maxLength={160}
                          disabled={!canManage}
                          placeholder="Keterangan foto..."
                          className="h-7 text-xs"
                          onChange={(e) =>
                            updateAlbum(idx, {
                              photos: album.photos.map((ph, i) =>
                                i === pIdx ? { ...ph, caption: e.target.value } : ph,
                              ),
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
