import { ArrowDown, ArrowUp, Images, ImageUp, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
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

import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl } from '../types';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';

const MAX_TOTAL_SLIDES = 5;

export function WebsiteHeroSlideshowEditor({
  heroImages,
  hasPrimaryImage,
  canManage,
  onChange,
}: {
  heroImages: string[];
  hasPrimaryImage: boolean;
  canManage: boolean;
  onChange: (next: string[]) => void;
}) {
  const maxExtras = hasPrimaryImage ? MAX_TOTAL_SLIDES - 1 : MAX_TOTAL_SLIDES;
  const remaining = Math.max(0, maxExtras - heroImages.length);
  const fileRef = useRef<HTMLInputElement>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const openAddDialog = () => {
    if (remaining <= 0) {
      toast.error(`Maksimal ${MAX_TOTAL_SLIDES} foto hero termasuk foto utama.`);
      return;
    }
    setEditingIndex(null);
    setUrlDraft('');
    setDialogOpen(true);
  };

  const openEditDialog = (index: number) => {
    setEditingIndex(index);
    setUrlDraft(heroImages[index] ?? '');
    setDialogOpen(true);
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    setUploading(true);
    try {
      const url = await uploadBlogImageFile(file);
      setUrlDraft(url);
      toast.success('Foto slide berhasil diunggah (WebP).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveSlide = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) {
      toast.error('Unggah foto, pilih dari pustaka, atau tempel URL gambar terlebih dahulu.');
      return;
    }
    const normalized = normalizeImageUrl(trimmed);
    if (!normalized) {
      toast.error('URL gambar tidak valid. Gunakan http:// atau https://.');
      return;
    }

    const isDuplicate = heroImages.some((img, idx) => idx !== editingIndex && img === trimmed);
    if (isDuplicate) {
      toast.error('Foto ini sudah ada di slideshow.');
      return;
    }

    if (editingIndex !== null) {
      onChange(heroImages.map((img, idx) => (idx === editingIndex ? trimmed : img)));
    } else {
      if (heroImages.length >= maxExtras) {
        toast.error(`Maksimal ${MAX_TOTAL_SLIDES} foto hero termasuk foto utama.`);
        return;
      }
      onChange([...heroImages, trimmed]);
    }

    setDialogOpen(false);
    setEditingIndex(null);
    setUrlDraft('');
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= heroImages.length) return;
    const next = [...heroImages];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  };

  const removeSlide = (index: number) => {
    onChange(heroImages.filter((_, idx) => idx !== index));
  };

  const previewUrl = normalizeImageUrl(urlDraft.trim());
  const editingSlideNo =
    editingIndex !== null ? (hasPrimaryImage ? 2 : 1) + editingIndex : null;

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-muted/20 p-4 md:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Label>Slideshow Hero (Opsional, maks. {MAX_TOTAL_SLIDES} foto)</Label>
          <p className="text-xs text-muted-foreground">
            Tambahkan foto slide tambahan agar bagian hero beranda berganti otomatis. Foto utama
            di atas tampil sebagai slide pertama.
          </p>
        </div>
        {canManage && remaining > 0 && (
          <Button type="button" size="sm" onClick={openAddDialog}>
            <Plus className="size-3.5" aria-hidden="true" />
            Tambah Slide
          </Button>
        )}
      </div>

      {heroImages.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-background/60 px-4 py-8 text-center text-xs text-muted-foreground">
          Belum ada slide tambahan. Klik &ldquo;Tambah Slide&rdquo; untuk menambahkan foto
          slideshow hero.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {heroImages.map((img, idx) => {
            const preview = normalizeImageUrl(img);
            const slideNo = (hasPrimaryImage ? 2 : 1) + idx;
            return (
              <div
                key={`${img}-${idx}`}
                className="overflow-hidden rounded-lg border bg-background"
              >
                <div className="relative aspect-video bg-muted">
                  {preview && (
                    <img
                      src={preview}
                      alt={`Slide ${slideNo}`}
                      className="size-full object-cover"
                    />
                  )}
                  <span className="absolute top-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">
                    Slide #{slideNo}
                  </span>
                </div>
                {canManage && (
                  <div className="flex items-center justify-end gap-0.5 border-t px-2 py-1.5">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      disabled={idx === 0}
                      aria-label={`Geser slide ${slideNo} ke atas`}
                      onClick={() => moveSlide(idx, -1)}
                    >
                      <ArrowUp className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      disabled={idx === heroImages.length - 1}
                      aria-label={`Geser slide ${slideNo} ke bawah`}
                      onClick={() => moveSlide(idx, 1)}
                    >
                      <ArrowDown className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      aria-label={`Edit slide ${slideNo}`}
                      onClick={() => openEditDialog(idx)}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-7 text-muted-foreground hover:text-destructive"
                      aria-label={`Hapus slide ${slideNo}`}
                      onClick={() => removeSlide(idx)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {remaining === 0 && (
        <p className="text-xs text-muted-foreground">
          Batas maksimal {MAX_TOTAL_SLIDES} foto hero sudah tercapai.
        </p>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingSlideNo !== null ? `Edit Slide #${editingSlideNo}` : 'Tambah Slide Hero'}
            </DialogTitle>
            <DialogDescription>
              Unggah gambar WebP, pilih dari pustaka media, atau tempel URL gambar berformat
              http(s)://.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border bg-muted">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview slide hero"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-xs text-muted-foreground">
                  <Images className="size-6 opacity-50" aria-hidden="true" />
                  <span>Preview gambar akan tampil di sini</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Unggah foto slide hero"
                className="hidden"
                onChange={handleUpload}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ImageUp className="size-3.5" aria-hidden="true" />
                )}
                {uploading ? 'Mengompres...' : 'Upload WebP'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setLibraryOpen(true)}
              >
                <Images className="size-3.5" aria-hidden="true" />
                Pilih dari Pustaka
              </Button>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="dialog-hero-slide-url">URL Gambar</Label>
              <Input
                id="dialog-hero-slide-url"
                placeholder="https://..."
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveSlide();
                  }
                }}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button type="button" disabled={uploading} onClick={handleSaveSlide}>
              Simpan Slide
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BlogMediaLibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        onSelect={(url) => {
          setUrlDraft(url);
          setLibraryOpen(false);
        }}
        title="Pilih Foto Slide Hero dari Pustaka"
      />
    </div>
  );
}
