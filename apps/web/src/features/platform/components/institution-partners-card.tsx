import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Handshake,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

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

import { uploadInstitutionWebp, type InstitutionPartnerItem } from '../institution-api';

const MAX_PARTNERS = 24;

interface PartnerDraft {
  id: string | null;
  name: string;
  category: string;
  websiteUrl: string;
  logoUrl: string;
}

const EMPTY_DRAFT: PartnerDraft = { id: null, name: '', category: '', websiteUrl: '', logoUrl: '' };

function getMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'MT';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toUpperCase();
}

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function InstitutionPartnersCard({
  partnersTitle,
  partners,
  onChangeTitle,
  onChangePartners,
}: {
  partnersTitle: string;
  partners: InstitutionPartnerItem[];
  onChangeTitle: (value: string) => void;
  onChangePartners: (next: InstitutionPartnerItem[]) => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState<PartnerDraft>(EMPTY_DRAFT);
  const [converting, setConverting] = useState(false);

  const openAddDialog = () => {
    if (partners.length >= MAX_PARTNERS) {
      toast.error(`Maksimal ${MAX_PARTNERS} mitra.`);
      return;
    }
    setDraft(EMPTY_DRAFT);
    setDialogOpen(true);
  };

  const openEditDialog = (partner: InstitutionPartnerItem) => {
    setDraft({
      id: partner.id,
      name: partner.name,
      category: partner.category,
      websiteUrl: partner.websiteUrl,
      logoUrl: partner.logoUrl ?? '',
    });
    setDialogOpen(true);
  };

  const removePartner = (id: string) => onChangePartners(partners.filter((item) => item.id !== id));
  const reorderPartner = (index: number, delta: number) =>
    onChangePartners(moveItem(partners, index, index + delta));

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setConverting(true);
    try {
      const url = await uploadInstitutionWebp(file, 256, 0.86);
      setDraft((prev) => ({ ...prev, logoUrl: url }));
      toast.success('Logo mitra diunggah sebagai WebP.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memproses logo.');
    } finally {
      setConverting(false);
    }
  };

  const handleSubmitDialog = () => {
    const name = draft.name.trim();
    const category = draft.category.trim();
    const websiteUrl = draft.websiteUrl.trim();
    const logoUrl = draft.logoUrl.trim() || null;

    if (!name) {
      toast.error('Nama mitra wajib diisi.');
      return;
    }
    if (websiteUrl && !/^https?:\/\//i.test(websiteUrl)) {
      toast.error('URL website mitra harus diawali http:// atau https://');
      return;
    }
    if (logoUrl && !/^(https?:\/\/|\/|data:image\/)/i.test(logoUrl)) {
      toast.error('URL logo tidak valid. Gunakan http://, https://, atau unggah gambar.');
      return;
    }

    const item: InstitutionPartnerItem = {
      id: draft.id ?? `ip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category,
      websiteUrl,
      logoUrl,
    };

    onChangePartners(
      draft.id ? partners.map((p) => (p.id === draft.id ? item : p)) : [...partners, item],
    );
    setDialogOpen(false);
    setDraft(EMPTY_DRAFT);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Handshake className="size-4.5 text-primary" aria-hidden="true" />
            Mitra &amp; Kerja Sama ({partners.length}/{MAX_PARTNERS})
          </CardTitle>
          <CardDescription>
            Tampilkan logo mitra yayasan, perguruan tinggi, atau industri dalam marquee berjalan di
            Halaman Lembaga.
          </CardDescription>
        </div>
        <Button
          type="button"
          size="sm"
          disabled={partners.length >= MAX_PARTNERS}
          onClick={openAddDialog}
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Tambah Mitra
        </Button>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex max-w-md flex-col gap-1.5">
          <Label htmlFor="inst-partners-title">Judul Section (Opsional)</Label>
          <Input
            id="inst-partners-title"
            value={partnersTitle}
            maxLength={120}
            placeholder="Mitra & Kerja Sama"
            onChange={(e) => onChangeTitle(e.target.value)}
          />
        </div>

        {partners.length === 0 ? (
          <div className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            Belum ada mitra. Klik &ldquo;Tambah Mitra&rdquo; untuk menampilkan logo berjalan di
            Halaman Lembaga.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {partners.map((partner, idx) => (
              <div
                key={partner.id}
                className="flex items-center gap-3 rounded-xl border bg-muted/15 p-3 transition-colors hover:bg-muted/30"
              >
                <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-1.5">
                  {partner.logoUrl ? (
                    <img
                      src={partner.logoUrl}
                      alt={partner.name || 'Logo mitra'}
                      className="max-h-11 max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-primary">
                      {getMonogram(partner.name)}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-medium">{partner.name || 'Tanpa Nama'}</span>
                    {partner.websiteUrl && (
                      <a
                        href={partner.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Kunjungi website ${partner.name}`}
                        className="shrink-0 text-muted-foreground hover:text-primary"
                      >
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  {partner.category && (
                    <span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {partner.category}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    disabled={idx === 0}
                    aria-label={`Naikkan urutan ${partner.name}`}
                    onClick={() => reorderPartner(idx, -1)}
                  >
                    <ArrowUp className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    disabled={idx === partners.length - 1}
                    aria-label={`Turunkan urutan ${partner.name}`}
                    onClick={() => reorderPartner(idx, 1)}
                  >
                    <ArrowDown className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    aria-label={`Edit mitra ${partner.name}`}
                    onClick={() => openEditDialog(partner)}
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    aria-label={`Hapus mitra ${partner.name}`}
                    onClick={() => removePartner(partner.id)}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{draft.id ? 'Edit Mitra' : 'Tambah Mitra'}</DialogTitle>
            <DialogDescription>
              Klik Simpan Pengaturan pada halaman untuk menerapkan perubahan ke Halaman Lembaga.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="inst-dialog-partner-name">Nama Mitra *</Label>
              <Input
                id="inst-dialog-partner-name"
                value={draft.name}
                maxLength={120}
                placeholder="Mis. Universitas Negeri"
                onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="inst-dialog-partner-cat">Kategori / Bidang (Opsional)</Label>
              <Input
                id="inst-dialog-partner-cat"
                value={draft.category}
                maxLength={80}
                placeholder="DUDI / Industri, Kampus, Instansi"
                onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="inst-dialog-partner-web">Website Mitra (Opsional)</Label>
              <Input
                id="inst-dialog-partner-web"
                value={draft.websiteUrl}
                maxLength={300}
                placeholder="https://mitra.co.id"
                onChange={(e) => setDraft((prev) => ({ ...prev, websiteUrl: e.target.value }))}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="inst-dialog-partner-logo">Logo Mitra (Opsional)</Label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-2">
                  {draft.logoUrl ? (
                    <img
                      src={draft.logoUrl}
                      alt={draft.name || 'Preview logo mitra'}
                      className="max-h-12 max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-muted-foreground">
                      {getMonogram(draft.name)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-muted">
                    {converting ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="size-3.5" aria-hidden="true" />
                    )}
                    Upload WebP
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={converting}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        void handleLogoUpload(file);
                      }}
                    />
                  </label>
                  {draft.logoUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => setDraft((prev) => ({ ...prev, logoUrl: '' }))}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                      Hapus Logo
                    </Button>
                  )}
                </div>
              </div>
              <Input
                id="inst-dialog-partner-logo"
                value={draft.logoUrl}
                maxLength={500}
                placeholder="https://... atau upload WebP"
                onChange={(e) => setDraft((prev) => ({ ...prev, logoUrl: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button type="button" disabled={converting} onClick={handleSubmitDialog}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
