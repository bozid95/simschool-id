import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FolderOpen,
  Handshake,
  ImageUp,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';

import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl, type WebsitePartnerItem } from '../types';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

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

export function PartnersTab({ settings, canManage }: { settings: WebsiteSettingsFormState; canManage: boolean }) {
  const { partners, setPartners, partnersTitle, setPartnersTitle } = settings;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState<PartnerDraft>(EMPTY_DRAFT);
  const [uploading, setUploading] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [savingTitle, setSavingTitle] = useState(false);
  const [savingItem, setSavingItem] = useState(false);

  const defaultTitlePlaceholder = settings.institutionType === 'smk' ? 'Mitra Industri & DUDI' : 'Mitra & Kerja Sama';

  const persistPartners = async (next: WebsitePartnerItem[], successMessage: string) => {
    const previous = partners;
    setPartners(next);
    try {
      await settings.savePatch({ partnersTitle: partnersTitle.trim(), partners: next }, successMessage);
      return true;
    } catch {
      setPartners(previous);
      return false;
    }
  };

  const openAddDialog = () => {
    if (partners.length >= MAX_PARTNERS) {
      toast.error(`Maksimal ${MAX_PARTNERS} mitra.`);
      return;
    }
    setDraft(EMPTY_DRAFT);
    setDialogOpen(true);
  };

  const openEditDialog = (partner: WebsitePartnerItem) => {
    setDraft({
      id: partner.id,
      name: partner.name,
      category: partner.category,
      websiteUrl: partner.websiteUrl,
      logoUrl: partner.logoUrl ?? '',
    });
    setDialogOpen(true);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setUploading(true);
    try {
      const url = await uploadBlogImageFile(file);
      setDraft((prev) => ({ ...prev, logoUrl: url }));
      toast.success('Logo mitra berhasil diunggah (WebP).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah logo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitDialog = async () => {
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
    if (logoUrl && !normalizeImageUrl(logoUrl)) {
      toast.error('URL logo tidak valid. Gunakan http://, https://, atau unggah gambar.');
      return;
    }

    const item: WebsitePartnerItem = {
      id: draft.id ?? `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category,
      websiteUrl,
      logoUrl,
    };
    const next = draft.id ? partners.map((p) => (p.id === draft.id ? item : p)) : [...partners, item];

    setSavingItem(true);
    try {
      const ok = await persistPartners(next, draft.id ? 'Data mitra berhasil diperbarui.' : 'Mitra berhasil ditambahkan.');
      if (ok) {
        setDialogOpen(false);
        setDraft(EMPTY_DRAFT);
      }
    } finally {
      setSavingItem(false);
    }
  };

  const removePartner = async (partner: WebsitePartnerItem) => {
    await persistPartners(partners.filter((item) => item.id !== partner.id), `Mitra "${partner.name}" dihapus.`);
  };

  const reorderPartner = async (index: number, delta: number) => {
    const next = moveItem(partners, index, index + delta);
    if (next !== partners) await persistPartners(next, 'Urutan mitra diperbarui.');
  };

  const handleSaveTitle = async () => {
    setSavingTitle(true);
    try {
      await settings.savePatch({ partnersTitle: partnersTitle.trim(), partners }, 'Judul section mitra berhasil disimpan.');
    } catch {
      // handled by savePatch
    } finally {
      setSavingTitle(false);
    }
  };

  const previewLogo = normalizeImageUrl(draft.logoUrl || null);

  return (
    <TabsContent value="partners" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Handshake className="size-5 text-primary" aria-hidden="true" />
              Mitra &amp; Kerja Sama ({partners.length}/{MAX_PARTNERS})
            </CardTitle>
            <CardDescription>
              Tampilkan logo mitra industri, perguruan tinggi, atau lembaga kerja sama dalam marquee berjalan di halaman beranda publik.
            </CardDescription>
          </div>
          {canManage && (
            <Button type="button" size="sm" disabled={partners.length >= MAX_PARTNERS} onClick={openAddDialog}>
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Mitra
            </Button>
          )}
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5 sm:max-w-lg">
            <Label htmlFor="partners-section-title">Judul Section (Opsional)</Label>
            <div className="flex gap-2">
              <Input
                id="partners-section-title"
                value={partnersTitle}
                maxLength={120}
                disabled={!canManage}
                placeholder={defaultTitlePlaceholder}
                onChange={(e) => setPartnersTitle(e.target.value)}
              />
              {canManage && (
                <Button type="button" variant="outline" disabled={savingTitle} onClick={() => void handleSaveTitle()}>
                  {savingTitle ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
                  Simpan Judul
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Kosongkan untuk memakai judul bawaan: &ldquo;{defaultTitlePlaceholder}&rdquo;.
            </p>
          </div>

          {partners.length === 0 ? (
            <div className="rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
              Belum ada mitra yang ditambahkan. Klik &ldquo;Tambah Mitra&rdquo; untuk menampilkan deretan logo berjalan di beranda.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {partners.map((partner, idx) => {
                const logo = normalizeImageUrl(partner.logoUrl);
                return (
                  <div key={partner.id} className="flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:bg-muted/20">
                    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-1.5">
                      {logo ? (
                        <img src={logo} alt={partner.name || 'Logo mitra'} className="max-h-11 max-w-full object-contain" />
                      ) : (
                        <span className="text-sm font-semibold text-primary">{getMonogram(partner.name)}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-medium">{partner.name || 'Tanpa Nama'}</span>
                        {partner.websiteUrl && (
                          <a href={partner.websiteUrl} target="_blank" rel="noreferrer" aria-label={`Kunjungi website ${partner.name}`} className="shrink-0 text-muted-foreground hover:text-primary">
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

                    {canManage && (
                      <div className="flex shrink-0 items-center gap-0.5">
                        <Button type="button" size="icon" variant="ghost" className="size-8" disabled={idx === 0} aria-label={`Naikkan urutan ${partner.name}`} onClick={() => void reorderPartner(idx, -1)}>
                          <ArrowUp className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button type="button" size="icon" variant="ghost" className="size-8" disabled={idx === partners.length - 1} aria-label={`Turunkan urutan ${partner.name}`} onClick={() => void reorderPartner(idx, 1)}>
                          <ArrowDown className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button type="button" size="icon" variant="ghost" className="size-8" aria-label={`Edit mitra ${partner.name}`} onClick={() => openEditDialog(partner)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button type="button" size="icon" variant="ghost" className="size-8 text-muted-foreground hover:text-destructive" aria-label={`Hapus mitra ${partner.name}`} onClick={() => void removePartner(partner)}>
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{draft.id ? 'Edit Mitra' : 'Tambah Mitra'}</DialogTitle>
            <DialogDescription>Lengkapi informasi mitra yang akan ditampilkan di bagian marquee beranda.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="dialog-partner-name">Nama Mitra *</Label>
              <Input id="dialog-partner-name" value={draft.name} maxLength={120} placeholder="Mis. PT Telkom Indonesia" onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))} />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="dialog-partner-category">Kategori / Bidang (Opsional)</Label>
              <Input id="dialog-partner-category" value={draft.category} maxLength={80} placeholder="DUDI / Industri, Kampus, Instansi" onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))} />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="dialog-partner-web">Website Mitra (Opsional)</Label>
              <Input id="dialog-partner-web" value={draft.websiteUrl} maxLength={300} placeholder="https://mitra.co.id" onChange={(e) => setDraft((prev) => ({ ...prev, websiteUrl: e.target.value }))} />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="dialog-partner-logo">Logo Mitra (Opsional)</Label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-2">
                  {previewLogo ? (
                    <img src={previewLogo} alt={draft.name || 'Preview logo mitra'} className="max-h-12 max-w-full object-contain" />
                  ) : (
                    <span className="text-sm font-semibold text-muted-foreground">{getMonogram(draft.name)}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs font-medium hover:bg-muted">
                    {uploading ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <ImageUp className="size-3.5" aria-hidden="true" />}
                    Upload WebP
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        void handleUpload(file);
                      }}
                    />
                  </label>
                  <Button type="button" size="sm" variant="outline" className="h-8 px-2.5 text-xs" onClick={() => setMediaOpen(true)}>
                    <FolderOpen className="size-3.5" aria-hidden="true" />
                    Pustaka
                  </Button>
                  {draft.logoUrl && (
                    <Button type="button" size="sm" variant="ghost" className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive" onClick={() => setDraft((prev) => ({ ...prev, logoUrl: '' }))}>
                      <X className="size-3.5" aria-hidden="true" />
                      Hapus Logo
                    </Button>
                  )}
                </div>
              </div>
              <Input id="dialog-partner-logo" value={draft.logoUrl} maxLength={500} placeholder="https://... atau unggah / pilih dari pustaka" onChange={(e) => setDraft((prev) => ({ ...prev, logoUrl: e.target.value }))} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" disabled={savingItem} onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button type="button" disabled={savingItem || uploading} onClick={() => void handleSubmitDialog()}>
              {savingItem && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BlogMediaLibraryDialog
        open={mediaOpen}
        onOpenChange={setMediaOpen}
        onSelect={(url) => {
          setDraft((prev) => ({ ...prev, logoUrl: url }));
          setMediaOpen(false);
        }}
      />
    </TabsContent>
  );
}
