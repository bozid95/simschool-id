import { Images, ImageUp, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl } from '../types';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

export function HeroTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { control, errors, register, setValue, terms } = settings;
  const heroImageUrl = useWatch({ control, name: 'heroImageUrl' }) ?? '';
  const announcementEnabled = useWatch({ control, name: 'announcement.enabled' }) ?? false;
  const announcementText = useWatch({ control, name: 'announcement.text' }) ?? '';
  const popupEnabled = useWatch({ control, name: 'popup.enabled' }) ?? false;
  const popupImageUrl = useWatch({ control, name: 'popup.imageUrl' }) ?? '';
  const fileRef = useRef<HTMLInputElement>(null);
  const popupFileRef = useRef<HTMLInputElement>(null);
  const [converting, setConverting] = useState(false);
  const [popupConverting, setPopupConverting] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [popupLibraryOpen, setPopupLibraryOpen] = useState(false);

  const isUploadedDataUrl = heroImageUrl.startsWith('data:image/webp;base64,');
  const previewSrc = heroImageUrl ? normalizeImageUrl(heroImageUrl) : '';
  const popupPreviewSrc = popupImageUrl ? normalizeImageUrl(popupImageUrl) : '';

  const handlePopupUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    setPopupConverting(true);
    try {
      const url = await uploadBlogImageFile(file);
      setValue('popup.imageUrl', url, { shouldDirty: true, shouldValidate: true });
      toast.success('Poster popup berhasil diunggah (WebP). Jangan lupa klik Simpan.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setPopupConverting(false);
    }
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    setConverting(true);
    try {
      const url = await uploadBlogImageFile(file);
      setValue('heroImageUrl', url, { shouldDirty: true, shouldValidate: true });
      toast.success('Foto hero berhasil diunggah (WebP). Jangan lupa klik Simpan.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setConverting(false);
    }
  };

  return (
    <TabsContent
      value="hero"
      forceMount
      className="mt-4 flex flex-col gap-6 data-[state=inactive]:hidden"
    >
      <Card>
        <CardHeader>
          <CardTitle>Hero &amp; Identitas Beranda</CardTitle>
          <CardDescription>
            Tampilan utama bagian atas halaman beranda publik website sekolah.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 px-4 py-3 text-sm md:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-medium">Jenjang: {terms.label}</span>
              <span className="text-muted-foreground">
                {' '}
                — istilah website menyesuaikan ({terms.leader}, {terms.student}, {terms.program}
                ).
              </span>
            </div>
            <Link
              to="/settings?tab=branding"
              className="inline-flex min-h-10 shrink-0 items-center text-sm font-medium text-primary hover:underline"
            >
              Ubah di Pengaturan Sekolah
            </Link>
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="ws-tagline">Tagline / Slogan</Label>
            <Input id="ws-tagline" disabled={!canManage} {...register('tagline')} />
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="ws-hero-title">Judul Hero</Label>
            <Input
              id="ws-hero-title"
              placeholder="Kosongkan untuk memakai nama sekolah"
              disabled={!canManage}
              {...register('heroTitle')}
            />
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label htmlFor="ws-hero-img">Foto Hero Beranda (opsional)</Label>
                <p className="text-xs text-muted-foreground">
                  Disarankan foto mendatar (rasio 16:9), mis. gedung atau suasana kegiatan sekolah.
                </p>
              </div>
              {canManage && (
                <div className="flex items-center gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Unggah foto hero"
                    className="hidden"
                    onChange={handleUpload}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setLibraryOpen(true)}
                  >
                    <Images className="size-3.5" aria-hidden="true" />
                    Pilih dari Pustaka
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={converting}
                    onClick={() => fileRef.current?.click()}
                  >
                    <ImageUp className="size-3.5" aria-hidden="true" />
                    {converting ? 'Mengompres...' : 'Unggah Foto'}
                  </Button>
                  {heroImageUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setValue('heroImageUrl', '', { shouldDirty: true, shouldValidate: true })
                      }
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Hapus
                    </Button>
                  )}
                </div>
              )}
            </div>
            {previewSrc && (
              <div className="overflow-hidden rounded-lg border bg-muted/30">
                <img
                  src={previewSrc}
                  alt="Pratinjau foto hero"
                  className="max-h-48 w-full object-cover"
                />
              </div>
            )}
            {isUploadedDataUrl ? (
              <p className="text-xs text-muted-foreground">
                Foto tersimpan dalam format WebP terkompresi. Klik &ldquo;Unggah Foto&rdquo; untuk
                mengganti atau &ldquo;Hapus&rdquo; untuk memakai URL.
              </p>
            ) : (
              <Input
                id="ws-hero-img"
                placeholder="Atau tempel URL gambar (https://...)"
                disabled={!canManage}
                {...register('heroImageUrl')}
              />
            )}
            {errors.heroImageUrl && (
              <p className="text-xs text-destructive">{errors.heroImageUrl.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="ws-hero-sub">Deskripsi Singkat Hero</Label>
            <Textarea
              id="ws-hero-sub"
              rows={2}
              disabled={!canManage}
              {...register('heroSubtitle')}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle>Pengumuman Penting (Banner Atas)</CardTitle>
            <CardDescription>
              Tampilkan pita pengumuman ringkas di bagian paling atas website publik.
            </CardDescription>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={announcementEnabled}
            aria-label="Aktifkan banner pengumuman atas"
            disabled={!canManage}
            onClick={() =>
              setValue('announcement.enabled', !announcementEnabled, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${
              announcementEnabled ? 'bg-primary' : 'bg-muted-foreground/30'
            }`}
          >
            <span
              className={`pointer-events-none block size-5 rounded-full bg-background shadow-sm transition-transform ${
                announcementEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="ws-ann-text">Teks Pengumuman</Label>
              <span className="text-xs text-muted-foreground">{announcementText.length}/200</span>
            </div>
            <Input
              id="ws-ann-text"
              maxLength={200}
              placeholder="Contoh: Pendaftaran Murid Baru Tahun Ajaran 2026/2027 telah dibuka!"
              disabled={!canManage}
              {...register('announcement.text')}
            />
            {errors.announcement?.text && (
              <p className="text-xs text-destructive">{errors.announcement.text.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-ann-link-label">Teks Tombol Tautan (opsional)</Label>
            <Input
              id="ws-ann-link-label"
              maxLength={60}
              placeholder="Contoh: Daftar Sekarang"
              disabled={!canManage}
              {...register('announcement.linkLabel')}
            />
            {errors.announcement?.linkLabel && (
              <p className="text-xs text-destructive">{errors.announcement.linkLabel.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-ann-link-url">URL Tautan (opsional)</Label>
            <Input
              id="ws-ann-link-url"
              maxLength={300}
              placeholder="Mis. /ppdb, /blog, atau https://..."
              disabled={!canManage}
              {...register('announcement.linkUrl')}
            />
            {errors.announcement?.linkUrl && (
              <p className="text-xs text-destructive">{errors.announcement.linkUrl.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-1">
            <Label htmlFor="ws-ann-expires">Tanggal Kedaluwarsa (opsional)</Label>
            <Input
              id="ws-ann-expires"
              type="date"
              disabled={!canManage}
              {...register('announcement.expiresAt')}
            />
            <p className="text-xs text-muted-foreground">
              Kosongkan agar pengumuman tampil terus sampai dimatikan.
            </p>
            {errors.announcement?.expiresAt && (
              <p className="text-xs text-destructive">{errors.announcement.expiresAt.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle>Popup Poster Beranda (Opsional)</CardTitle>
            <CardDescription>
              Tampilkan poster atau informasi penting dalam popup satu kali per sesi saat pengunjung
              membuka halaman beranda.
            </CardDescription>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={popupEnabled}
            aria-label="Aktifkan popup poster beranda"
            disabled={!canManage}
            onClick={() =>
              setValue('popup.enabled', !popupEnabled, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${
              popupEnabled ? 'bg-primary' : 'bg-muted-foreground/30'
            }`}
          >
            <span
              className={`pointer-events-none block size-5 rounded-full bg-background shadow-sm transition-transform ${
                popupEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="ws-popup-title">Judul Popup (opsional)</Label>
            <Input
              id="ws-popup-title"
              maxLength={120}
              placeholder="Contoh: Pendaftaran Murid Baru Gelombang 1 Dibuka!"
              disabled={!canManage}
              {...register('popup.title')}
            />
            {errors.popup?.title && (
              <p className="text-xs text-destructive">{errors.popup.title.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label htmlFor="ws-popup-img">Gambar Poster (opsional)</Label>
                <p className="text-xs text-muted-foreground">
                  Disarankan format potret atau persegi (rasio 4:5 atau 1:1) agar nyaman dilihat.
                </p>
              </div>
              {canManage && (
                <div className="flex items-center gap-2">
                  <input
                    ref={popupFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Unggah poster popup"
                    className="hidden"
                    onChange={handlePopupUpload}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setPopupLibraryOpen(true)}
                  >
                    <Images className="size-3.5" aria-hidden="true" />
                    Pilih dari Pustaka
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={popupConverting}
                    onClick={() => popupFileRef.current?.click()}
                  >
                    <ImageUp className="size-3.5" aria-hidden="true" />
                    {popupConverting ? 'Mengompres...' : 'Unggah Poster'}
                  </Button>
                  {popupImageUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setValue('popup.imageUrl', '', { shouldDirty: true, shouldValidate: true })
                      }
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Hapus
                    </Button>
                  )}
                </div>
              )}
            </div>
            {popupPreviewSrc && (
              <div className="overflow-hidden rounded-lg border bg-muted/30">
                <img
                  src={popupPreviewSrc}
                  alt="Pratinjau poster popup"
                  className="mx-auto max-h-56 w-auto object-contain"
                />
              </div>
            )}
            <Input
              id="ws-popup-img"
              placeholder="Atau tempel URL gambar (https://...)"
              disabled={!canManage}
              {...register('popup.imageUrl')}
            />
            {errors.popup?.imageUrl && (
              <p className="text-xs text-destructive">{errors.popup.imageUrl.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-popup-link-label">Teks Tombol CTA (opsional)</Label>
            <Input
              id="ws-popup-link-label"
              maxLength={60}
              placeholder="Contoh: Daftar Sekarang"
              disabled={!canManage}
              {...register('popup.linkLabel')}
            />
            {errors.popup?.linkLabel && (
              <p className="text-xs text-destructive">{errors.popup.linkLabel.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-popup-link-url">URL Tombol CTA (opsional)</Label>
            <Input
              id="ws-popup-link-url"
              maxLength={300}
              placeholder="Mis. /ppdb, /blog, atau https://..."
              disabled={!canManage}
              {...register('popup.linkUrl')}
            />
            {errors.popup?.linkUrl && (
              <p className="text-xs text-destructive">{errors.popup.linkUrl.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-popup-start">Tanggal Mulai Tampil (opsional)</Label>
            <Input
              id="ws-popup-start"
              type="date"
              disabled={!canManage}
              {...register('popup.startsAt')}
            />
            {errors.popup?.startsAt && (
              <p className="text-xs text-destructive">{errors.popup.startsAt.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-popup-end">Tanggal Berakhir (opsional)</Label>
            <Input
              id="ws-popup-end"
              type="date"
              disabled={!canManage}
              {...register('popup.endsAt')}
            />
            {errors.popup?.endsAt && (
              <p className="text-xs text-destructive">{errors.popup.endsAt.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <BlogMediaLibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        onSelect={(url) =>
          setValue('heroImageUrl', url, { shouldDirty: true, shouldValidate: true })
        }
        title="Pilih Foto Hero dari Pustaka"
      />
      <BlogMediaLibraryDialog
        open={popupLibraryOpen}
        onOpenChange={setPopupLibraryOpen}
        onSelect={(url) =>
          setValue('popup.imageUrl', url, { shouldDirty: true, shouldValidate: true })
        }
        title="Pilih Poster Popup dari Pustaka"
      />
    </TabsContent>
  );
}
