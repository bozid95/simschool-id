import { Images, ImageUp, Plus, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useWatch } from 'react-hook-form';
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

export function ProfileTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { control, errors, highlights, register, setHighlights, setValue, terms } = settings;
  const principalPhotoUrl = useWatch({ control, name: 'principalPhotoUrl' }) ?? '';
  const photoRef = useRef<HTMLInputElement>(null);
  const [converting, setConverting] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const isUploadedPhoto = principalPhotoUrl.startsWith('data:image/webp;base64,');
  const previewPhotoSrc = principalPhotoUrl ? normalizeImageUrl(principalPhotoUrl) : '';

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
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
      setValue('principalPhotoUrl', url, { shouldDirty: true, shouldValidate: true });
      toast.success(
        `Foto ${terms.leader.toLowerCase()} berhasil diunggah (WebP). Jangan lupa klik Simpan.`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setConverting(false);
    }
  };

  return (
    <TabsContent
      value="profile"
      forceMount
      className="mt-4 flex flex-col gap-6 data-[state=inactive]:hidden"
    >
      <Card>
        <CardHeader>
          <CardTitle>Sambutan {terms.leader}</CardTitle>
          <CardDescription>
            Menampilkan profil dan pesan sambutan pimpinan di halaman utama.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-principal-name">Nama {terms.leader}</Label>
            <Input
              id="ws-principal-name"
              placeholder="Drs. H. Ahmad Fauzi, M.Pd."
              disabled={!canManage}
              {...register('principalName')}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-principal-title">Jabatan</Label>
            <Input id="ws-principal-title" disabled={!canManage} {...register('principalTitle')} />
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label htmlFor="ws-principal-photo">Foto {terms.leader} (opsional)</Label>
                <p className="text-xs text-muted-foreground">
                  Disarankan foto potret (rasio 3:4) dengan wajah di tengah.
                </p>
              </div>
              {canManage && (
                <div className="flex items-center gap-2">
                  <input
                    ref={photoRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label={`Unggah foto ${terms.leader}`}
                    className="hidden"
                    onChange={handlePhotoUpload}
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
                    onClick={() => photoRef.current?.click()}
                  >
                    <ImageUp className="size-3.5" aria-hidden="true" />
                    {converting ? 'Mengompres...' : 'Unggah Foto'}
                  </Button>
                  {principalPhotoUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        setValue('principalPhotoUrl', '', {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Hapus
                    </Button>
                  )}
                </div>
              )}
            </div>
            {previewPhotoSrc && (
              <div className="w-fit overflow-hidden rounded-lg border bg-muted/30">
                <img
                  src={previewPhotoSrc}
                  alt={`Pratinjau foto ${terms.leader}`}
                  className="h-36 w-28 object-cover"
                />
              </div>
            )}
            {isUploadedPhoto ? (
              <p className="text-xs text-muted-foreground">
                Foto tersimpan dalam format WebP terkompresi. Klik &ldquo;Unggah Foto&rdquo; untuk
                mengganti atau &ldquo;Hapus&rdquo; untuk memakai URL.
              </p>
            ) : (
              <Input
                id="ws-principal-photo"
                placeholder="Atau tempel URL foto (https://...)"
                disabled={!canManage}
                {...register('principalPhotoUrl')}
              />
            )}
            {errors.principalPhotoUrl && (
              <p className="text-xs text-destructive">{errors.principalPhotoUrl.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="ws-principal-msg">Isi Sambutan</Label>
            <Textarea
              id="ws-principal-msg"
              rows={5}
              placeholder="Tulis sambutan pimpinan. Pisahkan paragraf dengan baris kosong."
              disabled={!canManage}
              {...register('principalMessage')}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Visi &amp; Misi</CardTitle>
          <CardDescription>Tulis satu poin misi per baris (maksimal 15 poin).</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-vision">Visi Sekolah</Label>
            <Textarea id="ws-vision" rows={2} disabled={!canManage} {...register('vision')} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ws-missions">Misi Sekolah (1 poin per baris)</Label>
            <Textarea
              id="ws-missions"
              rows={5}
              placeholder={'Misi pertama\nMisi kedua\nMisi ketiga'}
              disabled={!canManage}
              {...register('missionsText')}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Keunggulan Sekolah</CardTitle>
            <CardDescription>
              Poin unggulan sekolah untuk section &ldquo;Mengapa Memilih Kami?&rdquo; (maksimal 6
              poin). Kosongkan semua jika ingin menyembunyikan section ini.
            </CardDescription>
          </div>
          {canManage && highlights.length < 6 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setHighlights((prev) => [...prev, { title: '', description: '' }])}
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Keunggulan
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {highlights.length === 0 ? (
            <p className="rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              Belum ada poin keunggulan. Klik &ldquo;Tambah Keunggulan&rdquo; untuk menambahkan.
            </p>
          ) : (
            highlights.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/20 p-3 md:grid-cols-12"
              >
                <div className="flex flex-col gap-1 md:col-span-4">
                  <Label className="text-xs">Judul Keunggulan</Label>
                  <Input
                    value={item.title}
                    maxLength={100}
                    disabled={!canManage}
                    placeholder="Misal: Fasilitas Standar Industri"
                    onChange={(e) =>
                      setHighlights((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, title: e.target.value } : row)),
                      )
                    }
                  />
                </div>
                <div className="flex flex-col gap-1 md:col-span-7">
                  <Label className="text-xs">Deskripsi Singkat</Label>
                  <Input
                    value={item.description}
                    maxLength={300}
                    disabled={!canManage}
                    placeholder="Penjelasan singkat keunggulan sekolah..."
                    onChange={(e) =>
                      setHighlights((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, description: e.target.value } : row,
                        ),
                      )
                    }
                  />
                </div>
                <div className="flex items-end justify-end md:col-span-1">
                  {canManage && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      aria-label="Hapus keunggulan"
                      onClick={() => setHighlights((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <BlogMediaLibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        onSelect={(url) =>
          setValue('principalPhotoUrl', url, { shouldDirty: true, shouldValidate: true })
        }
        title={`Pilih Foto ${terms.leader} dari Pustaka`}
      />
    </TabsContent>
  );
}
