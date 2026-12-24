import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ExternalLink, Film, Globe, ImagePlus, Loader2, Palette, Save, Trash2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layout/page-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { errorText } from '@/lib/error-text';
import { COLOR_PRESETS } from '@/lib/theme';

import { InstitutionDomainGuide } from '../components/institution-domain-guide';
import { InstitutionPartnersCard } from '../components/institution-partners-card';
import {
  convertFileToWebpDataUrl,
  type InstitutionPortalAdminView,
  type InstitutionPortalSettings,
} from '../institution-api';

function InstitutionForm({ initial }: { initial: InstitutionPortalAdminView }) {
  const qc = useQueryClient();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const [converting, setConverting] = useState<'logo' | 'hero' | null>(null);

  const [form, setForm] = useState<InstitutionPortalSettings>({
    name: initial.name,
    tagline: initial.tagline,
    description: initial.description,
    primaryColor: initial.primaryColor,
    logoUrl: initial.logoUrl,
    heroImageUrl: initial.heroImageUrl,
    heroVideoUrl: initial.heroVideoUrl,
    address: initial.address,
    phone: initial.phone,
    email: initial.email,
    customDomain: initial.customDomain,
    useAsHomePage: initial.useAsHomePage,
    partnersTitle: initial.partnersTitle ?? '',
    partners: initial.partners ?? [],
  });

  const saveMut = useMutation({
    mutationFn: (payload: InstitutionPortalSettings) =>
      api.put<InstitutionPortalSettings>('/platform/institution', payload),
    onSuccess: (saved) => {
      setForm(saved);
      void qc.invalidateQueries({ queryKey: ['platform', 'institution'] });
      void qc.invalidateQueries({ queryKey: ['public', 'institution'] });
      toast.success('Pengaturan Halaman Lembaga disimpan.');
    },
    onError: (err) => toast.error(errorText(err, 'Gagal menyimpan pengaturan')),
  });

  const handleUpload = async (kind: 'logo' | 'hero', file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setConverting(kind);
    try {
      const dataUrl =
        kind === 'logo'
          ? await convertFileToWebpDataUrl(file, 256, 0.88)
          : await convertFileToWebpDataUrl(file, 1600, 0.8);
      if (kind === 'logo' && dataUrl.length > 190_000) {
        toast.error('Ukuran logo terlalu besar. Gunakan gambar yang lebih sederhana.');
        return;
      }
      if (kind === 'hero' && dataUrl.length > 680_000) {
        toast.error('Ukuran foto sampul terlalu besar setelah kompresi WebP.');
        return;
      }
      setForm((prev) =>
        kind === 'logo' ? { ...prev, logoUrl: dataUrl } : { ...prev, heroImageUrl: dataUrl },
      );
      toast.success(
        kind === 'logo'
          ? 'Logo dikonversi ke WebP. Klik Simpan Pengaturan untuk menerapkan.'
          : 'Foto sampul dikonversi ke WebP. Klik Simpan Pengaturan untuk menerapkan.',
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memproses gambar');
    } finally {
      setConverting(null);
    }
  };

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        saveMut.mutate(form);
      }}
    >
      <Tabs defaultValue="appearance" className="flex flex-col gap-5">
        <TabsList className="w-fit">
          <TabsTrigger value="appearance" className="gap-1.5">
            <Palette className="size-4" aria-hidden="true" />
            Identitas &amp; Tampilan
          </TabsTrigger>
          <TabsTrigger value="domain" className="gap-1.5">
            <Globe className="size-4" aria-hidden="true" />
            Domain &amp; Beranda
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="mt-0 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Identitas &amp; Warna Lembaga</CardTitle>
              <CardDescription>
                Tampil di bagian atas dan footer Halaman Lembaga. Daftar unit sekolah diambil
                otomatis dari seluruh sekolah aktif.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="inst-name">Nama Lembaga</Label>
                  <Input
                    id="inst-name"
                    placeholder="Mis. Lembaga Pendidikan Nusantara"
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    maxLength={120}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="inst-tagline">Tagline Singkat</Label>
                  <Input
                    id="inst-tagline"
                    placeholder="Mis. Mencetak generasi unggul dari TK hingga SMK"
                    value={form.tagline}
                    onChange={(e) => setForm((prev) => ({ ...prev, tagline: e.target.value }))}
                    maxLength={180}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="inst-desc">Deskripsi Singkat</Label>
                <Textarea
                  id="inst-desc"
                  rows={3}
                  placeholder="Profil singkat lembaga atau pengantar untuk orang tua dan calon siswa."
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  maxLength={1000}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label>Warna Utama</Label>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_PRESETS.map((preset) => {
                    const selected =
                      form.primaryColor.toLowerCase() === preset.primary.toLowerCase();
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, primaryColor: preset.primary }))
                        }
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-foreground bg-muted font-semibold'
                            : 'border-border hover:bg-muted/50'
                        }`}
                      >
                        <span
                          className="size-3.5 rounded-full"
                          style={{ backgroundColor: preset.primary }}
                          aria-hidden="true"
                        />
                        {preset.name}
                      </button>
                    );
                  })}
                  <Input
                    type="color"
                    aria-label="Pilih warna kustom"
                    value={form.primaryColor || '#1e3a8a'}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, primaryColor: e.target.value }))
                    }
                    className="h-8 w-12 cursor-pointer p-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Logo &amp; Media Hero (WebP / Video)</CardTitle>
              <CardDescription>
                Gambar yang diunggah otomatis dikonversi dan dikompresi ke format{' '}
                <strong>WebP</strong> agar halaman tetap ringan dan cepat dibuka.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-4">
                  <Label>Logo Lembaga (WebP)</Label>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleUpload('logo', e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  {form.logoUrl && (
                    <div className="flex items-center gap-3">
                      <img
                        src={form.logoUrl}
                        alt="Pratinjau logo lembaga"
                        className="size-14 rounded-xl border bg-white object-contain p-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:text-rose-700"
                        onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Hapus
                      </Button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={converting === 'logo'}
                      onClick={() => logoInputRef.current?.click()}
                    >
                      {converting === 'logo' ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="size-4" aria-hidden="true" />
                      )}
                      Upload Logo (otomatis WebP)
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-4">
                  <Label>Foto Sampul Hero (WebP)</Label>
                  <input
                    ref={heroInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleUpload('hero', e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  {form.heroImageUrl && (
                    <div className="flex flex-col gap-2">
                      <img
                        src={form.heroImageUrl}
                        alt="Pratinjau sampul hero"
                        className="h-24 w-full rounded-lg border object-cover"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="w-fit text-rose-600 hover:text-rose-700"
                        onClick={() => setForm((prev) => ({ ...prev, heroImageUrl: '' }))}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Hapus foto sampul
                      </Button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={converting === 'hero'}
                      onClick={() => heroInputRef.current?.click()}
                    >
                      {converting === 'hero' ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="size-4" aria-hidden="true" />
                      )}
                      Upload Foto Hero (otomatis WebP)
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="inst-video" className="flex items-center gap-1.5">
                  <Film className="size-4 text-muted-foreground" aria-hidden="true" />
                  URL Video Latar Hero (Opsional, format MP4 / WebM)
                </Label>
                <Input
                  id="inst-video"
                  placeholder="https://.../profil-lembaga.mp4"
                  value={form.heroVideoUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, heroVideoUrl: e.target.value }))}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  Jika diisi, video akan diputar otomatis tanpa suara di belakang bagian Hero (foto
                  WebP di atas otomatis dipakai sebagai gambar poster saat video sedang dimuat).
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Kontak Lembaga</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5 sm:col-span-3">
                <Label htmlFor="inst-address">Alamat Kantor / Pusat</Label>
                <Input
                  id="inst-address"
                  placeholder="Jl. Pendidikan No. 1, Kota..."
                  value={form.address}
                  onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                  maxLength={300}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="inst-phone">Telepon / WhatsApp</Label>
                <Input
                  id="inst-phone"
                  placeholder="021-1234567"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  maxLength={50}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="inst-email">Email Resmi</Label>
                <Input
                  id="inst-email"
                  type="email"
                  placeholder="info@lembaga.sch.id"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  maxLength={120}
                />
              </div>
            </CardContent>
          </Card>

          <InstitutionPartnersCard
            partnersTitle={form.partnersTitle ?? ''}
            partners={form.partners ?? []}
            onChangeTitle={(partnersTitle) => setForm((prev) => ({ ...prev, partnersTitle }))}
            onChangePartners={(partners) => setForm((prev) => ({ ...prev, partners }))}
          />

          <div className="flex justify-end">
            <Button type="submit" disabled={saveMut.isPending}>
              {saveMut.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              Simpan Pengaturan
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="domain" className="mt-0 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Domain &amp; Beranda Halaman Lembaga</CardTitle>
              <CardDescription>
                Secara bawaan, beranda utama (<code>/</code>) menampilkan website sekolah pertama
                (cocok untuk sekolah mandiri). Untuk lembaga multi-sekolah, Anda dapat memasang
                domain khusus untuk Halaman Lembaga atau menjadikannya beranda utama.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="inst-domain">Domain Kustom Halaman Lembaga (Opsional)</Label>
                <Input
                  id="inst-domain"
                  placeholder="Mis. yayasan.sch.id atau portal.lembaga.or.id"
                  value={form.customDomain}
                  onChange={(e) => setForm((prev) => ({ ...prev, customDomain: e.target.value }))}
                  maxLength={253}
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Isi tanpa <code>https://</code>. Lihat panduan DNS di bawah untuk langkah
                  lengkapnya.
                </p>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border bg-muted/30 p-4">
                <Checkbox
                  checked={form.useAsHomePage}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, useAsHomePage: checked === true }))
                  }
                  className="mt-0.5"
                />
                <span className="flex flex-col gap-1">
                  <span className="text-sm font-medium">
                    Jadikan Halaman Lembaga sebagai beranda utama (/)
                  </span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    Nyalakan hanya jika domain utama server memang digunakan sebagai domain lembaga.
                    Biarkan mati jika domain utama adalah website sekolah pertama. Halaman Lembaga
                    selalu dapat dibuka di <code>/lembaga</code>.
                  </span>
                </span>
              </label>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saveMut.isPending}>
                  {saveMut.isPending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  Simpan Pengaturan Domain
                </Button>
              </div>
            </CardContent>
          </Card>

          <InstitutionDomainGuide
            customDomain={form.customDomain}
            appDomain={initial.appDomain}
            appDomainIps={initial.appDomainIps}
          />
        </TabsContent>
      </Tabs>
    </form>
  );
}

export function Component() {
  const q = useQuery({
    queryKey: ['platform', 'institution'],
    queryFn: () => api.get<InstitutionPortalAdminView>('/platform/institution'),
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Halaman Lembaga"
        description="Buat landing page publik yang menampilkan seluruh unit sekolah di bawah naungan lembaga Anda."
        actions={
          <Button asChild variant="outline" size="sm">
            <a href="/lembaga" target="_blank" rel="noopener noreferrer">
              <Globe className="size-4" aria-hidden="true" />
              Pratinjau /lembaga
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </Button>
        }
      />

      {q.isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      ) : q.error || !q.data ? (
        <Alert variant="destructive">
          <AlertDescription>
            {q.error?.message ?? 'Gagal memuat pengaturan Halaman Lembaga.'}
          </AlertDescription>
        </Alert>
      ) : (
        <InstitutionForm key={JSON.stringify(q.data)} initial={q.data} />
      )}
    </div>
  );
}
