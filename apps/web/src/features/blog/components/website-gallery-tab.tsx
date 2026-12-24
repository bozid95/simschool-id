import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  FolderOpen,
  ImageUp,
  Images,
  Link2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl, type WebsiteGalleryAlbum } from '../types';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

function createEmptyAlbum(count: number): WebsiteGalleryAlbum {
  return {
    id: `album-${Date.now()}`,
    title: `Album Kegiatan ${count + 1}`,
    description: '',
    date: new Date().toISOString().slice(0, 10),
    photos: [],
  };
}

function formatDateId(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${dateStr}T00:00:00`));
  } catch {
    return dateStr;
  }
}

export function GalleryTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { albums, setAlbums } = settings;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState<WebsiteGalleryAlbum>(() => createEmptyAlbum(0));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const openCreateDialog = () => {
    setEditingIdx(null);
    setDraft(createEmptyAlbum(albums.length));
    setUrlInput('');
    setDialogOpen(true);
  };

  const openEditDialog = (idx: number) => {
    const album = albums[idx];
    if (!album) return;
    setEditingIdx(idx);
    setDraft({
      ...album,
      photos: album.photos.map((p) => ({ ...p })),
    });
    setUrlInput('');
    setDialogOpen(true);
  };

  const removeAlbum = async (idx: number) => {
    const next = albums.filter((_, i) => i !== idx);
    setSaving(true);
    try {
      await settings.savePatch({ albums: next }, 'Album berhasil dihapus.');
      setAlbums(next);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhotos = async (files: File[]) => {
    const remaining = 12 - draft.photos.length;
    if (remaining <= 0) {
      toast.error('Maksimal 12 foto per album.');
      return;
    }
    const picked = files.filter((f) => f.type.startsWith('image/')).slice(0, remaining);
    if (picked.length === 0) return;

    setUploading(true);
    try {
      const uploaded: { url: string; caption: string }[] = [];
      for (const file of picked) {
        const url = await uploadBlogImageFile(file);
        uploaded.push({ url, caption: '' });
      }
      setDraft((prev) => ({
        ...prev,
        photos: [...prev.photos, ...uploaded].slice(0, 12),
      }));
      toast.success(`${uploaded.length} foto berhasil diunggah ke album.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddByUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (draft.photos.length >= 12) {
      toast.error('Maksimal 12 foto per album.');
      return;
    }
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/')) {
      toast.error('Masukkan URL gambar yang valid (https://... atau path /...).');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      photos: [...prev.photos, { url: trimmed, caption: '' }],
    }));
    setUrlInput('');
  };

  const handleSelectFromLibrary = (url: string) => {
    if (draft.photos.length >= 12) {
      toast.error('Maksimal 12 foto per album.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      photos: [...prev.photos, { url, caption: '' }],
    }));
    toast.success('Foto ditambahkan dari pustaka media.');
  };

  const movePhoto = (pIdx: number, direction: -1 | 1) => {
    setDraft((prev) => {
      const target = pIdx + direction;
      if (target < 0 || target >= prev.photos.length) return prev;
      const next = [...prev.photos];
      const [moved] = next.splice(pIdx, 1);
      if (!moved) return prev;
      next.splice(target, 0, moved);
      return { ...prev, photos: next };
    });
  };

  const handleSave = async () => {
    const title = draft.title.trim();
    if (!title) {
      toast.error('Judul album wajib diisi.');
      return;
    }
    const saved: WebsiteGalleryAlbum = {
      ...draft,
      title,
      description: draft.description.trim(),
      date: draft.date || new Date().toISOString().slice(0, 10),
    };
    const next =
      editingIdx === null
        ? [saved, ...albums]
        : albums.map((a, i) => (i === editingIdx ? saved : a));
    setSaving(true);
    try {
      await settings.savePatch(
        { albums: next },
        editingIdx === null ? 'Album berhasil ditambahkan.' : 'Album berhasil diperbarui.',
      );
      setAlbums(next);
      setDialogOpen(false);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  return (
    <TabsContent value="gallery" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Images className="size-5 text-primary" aria-hidden="true" />
              Galeri Foto &amp; Album Kegiatan
              <Badge variant="secondary" className="font-normal">
                {albums.length}/12
              </Badge>
            </CardTitle>
            <CardDescription>
              Tampilkan dokumentasi kegiatan di halaman /galeri website publik (maks. 12 album, 12
              foto per album, otomatis kompres WebP).
            </CardDescription>
          </div>
          {canManage && albums.length < 12 && (
            <Button type="button" size="sm" onClick={openCreateDialog}>
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Album
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {albums.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              <Images className="size-8 opacity-40" aria-hidden="true" />
              <p>Belum ada album foto. Klik &ldquo;Tambah Album&rdquo; untuk memulai galeri.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {albums.map((album, idx) => {
                const cover = album.photos[0];
                return (
                  <div
                    key={album.id}
                    className="flex flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-sm"
                  >
                    <div className="relative aspect-16/10 bg-muted/40">
                      {cover ? (
                        <img
                          src={normalizeImageUrl(cover.url)}
                          alt={cover.caption || album.title}
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground/50">
                          <Images className="size-8" aria-hidden="true" />
                        </div>
                      )}
                      <Badge
                        variant="secondary"
                        className="absolute top-2 right-2 bg-background/90 text-[11px] font-medium shadow-sm backdrop-blur"
                      >
                        {album.photos.length} foto
                      </Badge>
                    </div>

                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <div className="flex flex-col gap-1">
                        <h3 className="line-clamp-1 font-medium text-foreground">
                          {album.title || '(Tanpa judul)'}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="size-3" aria-hidden="true" />
                          {formatDateId(album.date)}
                        </span>
                      </div>

                      {album.description ? (
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {album.description}
                        </p>
                      ) : (
                        <p className="text-xs italic text-muted-foreground/60">
                          Tidak ada deskripsi
                        </p>
                      )}

                      {canManage && (
                        <div className="mt-auto flex items-center gap-2 border-t pt-3">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 flex-1 text-xs"
                            onClick={() => openEditDialog(idx)}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={saving}
                            className="h-8 px-2.5 text-xs text-muted-foreground hover:text-destructive"
                            aria-label={`Hapus album ${album.title}`}
                            onClick={() => void removeAlbum(idx)}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            Hapus
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingIdx === null ? 'Tambah Album' : 'Edit Album'}</DialogTitle>
            <DialogDescription>
              Atur informasi album dan kelola foto kegiatan (maks. 12 foto per album).
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="flex flex-col gap-1.5 sm:col-span-8">
                <Label htmlFor="album-title">Judul Album</Label>
                <Input
                  id="album-title"
                  value={draft.title}
                  maxLength={100}
                  disabled={!canManage}
                  placeholder="Misal: Wisuda & Pelepasan 2026"
                  onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-4">
                <Label htmlFor="album-date">Tanggal</Label>
                <Input
                  id="album-date"
                  type="date"
                  value={draft.date}
                  disabled={!canManage}
                  onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="album-desc">Deskripsi Singkat</Label>
              <Textarea
                id="album-desc"
                value={draft.description}
                maxLength={300}
                rows={2}
                disabled={!canManage}
                placeholder="Keterangan singkat mengenai kegiatan..."
                onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="flex flex-col gap-3 rounded-lg border bg-muted/15 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Foto Album ({draft.photos.length}/12)
                </span>
                {canManage && draft.photos.length < 12 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={() => setMediaOpen(true)}
                    >
                      <FolderOpen className="size-3.5" aria-hidden="true" />
                      Pilih dari Pustaka
                    </Button>
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-3 text-xs font-medium hover:bg-muted">
                      {uploading ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImageUp className="size-3.5" aria-hidden="true" />
                      )}
                      <span>{uploading ? 'Mengunggah...' : 'Unggah WebP'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => {
                          const list = Array.from(e.target.files ?? []);
                          e.target.value = '';
                          void handleUploadPhotos(list);
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>

              {canManage && draft.photos.length < 12 && (
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Link2
                      className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      value={urlInput}
                      placeholder="Atau tempel URL gambar (https://...)"
                      className="h-8 pl-8 text-xs"
                      onChange={(e) => setUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddByUrl();
                        }
                      }}
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-8 text-xs"
                    disabled={!urlInput.trim()}
                    onClick={handleAddByUrl}
                  >
                    Tambah
                  </Button>
                </div>
              )}

              {draft.photos.length === 0 ? (
                <div className="rounded-md border border-dashed px-4 py-6 text-center text-xs text-muted-foreground">
                  Belum ada foto. Unggah gambar WebP, pilih dari pustaka media, atau tambahkan URL.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {draft.photos.map((photo, pIdx) => (
                    <div
                      key={`${photo.url}-${pIdx}`}
                      className="flex flex-col gap-1.5 rounded-lg border bg-background p-2"
                    >
                      <div className="relative aspect-4/3 overflow-hidden rounded bg-muted/30">
                        <img
                          src={normalizeImageUrl(photo.url)}
                          alt={photo.caption || draft.title}
                          className="size-full object-cover"
                        />
                        {pIdx === 0 && (
                          <Badge
                            variant="secondary"
                            className="absolute top-1 left-1 bg-background/90 text-[10px] backdrop-blur"
                          >
                            Sampul
                          </Badge>
                        )}
                        {canManage && (
                          <Button
                            type="button"
                            size="icon"
                            variant="destructive"
                            className="absolute top-1 right-1 size-6"
                            aria-label="Hapus foto"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                photos: prev.photos.filter((_, i) => i !== pIdx),
                              }))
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
                          setDraft((prev) => ({
                            ...prev,
                            photos: prev.photos.map((ph, i) =>
                              i === pIdx ? { ...ph, caption: e.target.value } : ph,
                            ),
                          }))
                        }
                      />

                      {canManage && draft.photos.length > 1 && (
                        <div className="flex items-center justify-between gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-6 flex-1 px-1 text-[11px]"
                            disabled={pIdx === 0}
                            aria-label="Geser ke kiri"
                            onClick={() => movePhoto(pIdx, -1)}
                          >
                            <ArrowLeft className="size-3" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-6 flex-1 px-1 text-[11px]"
                            disabled={pIdx === draft.photos.length - 1}
                            aria-label="Geser ke kanan"
                            onClick={() => movePhoto(pIdx, 1)}
                          >
                            <ArrowRight className="size-3" aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setDialogOpen(false)}
            >
              Batal
            </Button>
            <Button type="button" disabled={uploading || saving} onClick={() => void handleSave()}>
              {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              Simpan Album
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BlogMediaLibraryDialog
        open={mediaOpen}
        onOpenChange={setMediaOpen}
        onSelect={handleSelectFromLibrary}
        title="Pilih Foto untuk Album"
      />
    </TabsContent>
  );
}
