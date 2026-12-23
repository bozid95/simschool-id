import { ImageUp, Trash2 } from 'lucide-react';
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
  const fileRef = useRef<HTMLInputElement>(null);
  const [converting, setConverting] = useState(false);

  const isUploadedDataUrl = heroImageUrl.startsWith('data:image/webp;base64,');
  const previewSrc = heroImageUrl ? normalizeImageUrl(heroImageUrl) : '';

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
    <TabsContent value="hero" forceMount className="mt-4 data-[state=inactive]:hidden">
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
    </TabsContent>
  );
}
