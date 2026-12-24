import { Calendar, Images, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TabsContent } from '@/components/ui/tabs';

import { normalizeImageUrl, type WebsiteGalleryAlbum } from '../types';
import type { WebsiteSettingsFormState } from './use-website-settings-form';
import { AlbumEditorDialog } from './website-gallery-dialog';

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
  const [saving, setSaving] = useState(false);

  const openCreateDialog = () => {
    setEditingIdx(null);
    setDraft(createEmptyAlbum(albums.length));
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

      <AlbumEditorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingIdx={editingIdx}
        draft={draft}
        setDraft={setDraft}
        canManage={canManage}
        saving={saving}
        onSave={() => void handleSave()}
      />
    </TabsContent>
  );
}
