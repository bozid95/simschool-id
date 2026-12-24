import { ExternalLink, FolderOpen, ImageUp, Loader2, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { normalizeImageUrl, type WebsiteExtracurricularExtra } from '../types';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

interface SyncedExtracurricular {
  id: string;
  name: string;
  coachName: string;
  isMandatory: boolean;
}

export function ExtracurricularsTab({
  settings,
  canManage,
  extracurriculars = [],
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
  extracurriculars?: SyncedExtracurricular[];
}) {
  const {
    showExtracurricularsPublic,
    setShowExtracurricularsPublic,
    extracurricularExtras,
    setExtracurricularExtras,
  } = settings;

  const [editingSynced, setEditingSynced] = useState<SyncedExtracurricular | null>(null);
  const [syncedDraft, setSyncedDraft] = useState<WebsiteExtracurricularExtra>({
    photoUrl: null,
    schedule: '',
    description: '',
    hidden: false,
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadBlogImageFile(file);
      setSyncedDraft((prev) => ({ ...prev, photoUrl: url }));
      toast.success('Foto berhasil diunggah (WebP).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  const openSyncedDialog = (ex: SyncedExtracurricular) => {
    const existing = extracurricularExtras[ex.id];
    setSyncedDraft({
      photoUrl: existing?.photoUrl ?? null,
      schedule: existing?.schedule ?? '',
      description: existing?.description ?? '',
      hidden: existing?.hidden ?? false,
    });
    setEditingSynced(ex);
  };

  const handleTogglePublic = async (checked: boolean) => {
    setSaving(true);
    try {
      await settings.savePatch(
        { showExtracurricularsPublic: checked },
        checked
          ? 'Halaman ekstrakurikuler ditampilkan.'
          : 'Halaman ekstrakurikuler disembunyikan.',
      );
      setShowExtracurricularsPublic(checked);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const saveSyncedDialog = async () => {
    if (!editingSynced) return;
    const next = {
      ...extracurricularExtras,
      [editingSynced.id]: {
        photoUrl: syncedDraft.photoUrl?.trim() ? syncedDraft.photoUrl.trim() : null,
        schedule: syncedDraft.schedule.trim(),
        description: syncedDraft.description.trim(),
        hidden: syncedDraft.hidden,
      },
    };
    setSaving(true);
    try {
      await settings.savePatch(
        { extracurricularExtras: next },
        'Data ekstrakurikuler berhasil disimpan.',
      );
      setExtracurricularExtras(next);
      setEditingSynced(null);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const syncedPreview = normalizeImageUrl(syncedDraft.photoUrl);

  return (
    <TabsContent
      value="extracurriculars"
      forceMount
      className="mt-4 flex flex-col gap-6 data-[state=inactive]:hidden"
    >
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-5 text-primary" aria-hidden="true" />
              Tampilkan Ekstrakurikuler di Website Publik
            </CardTitle>
            <CardDescription>
              Lengkapi foto, jadwal, dan deskripsi ekstrakurikuler dari modul Akademik untuk halaman
              publik <code>/ekskul</code>.
            </CardDescription>
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border bg-muted/30 px-3.5 py-2.5 text-sm font-medium">
            <Checkbox
              checked={showExtracurricularsPublic}
              disabled={!canManage || saving}
              onCheckedChange={(c) => void handleTogglePublic(c === true)}
            />
            <span>{showExtracurricularsPublic ? 'Aktif' : 'Nonaktif'}</span>
          </label>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Daftar Ekstrakurikuler ({extracurriculars.length})</CardTitle>
            <CardDescription>
              Data berasal dari modul Akademik. Atur foto, jadwal, deskripsi, atau sembunyikan dari
              halaman publik.
            </CardDescription>
          </div>
          <Button type="button" size="sm" variant="outline" asChild>
            <Link to="/academic/extracurriculars">
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Kelola di Akademik
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {extracurriculars.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-4 py-10 text-center">
              <p className="max-w-md text-sm text-muted-foreground">
                Belum ada ekstrakurikuler aktif di modul Akademik. Tambahkan terlebih dahulu di menu
                Akademik → Ekstrakurikuler.
              </p>
              <Button type="button" size="sm" variant="outline" asChild>
                <Link to="/academic/extracurriculars">
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  Kelola di Akademik
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {extracurriculars.map((ex) => {
                const extra = extracurricularExtras[ex.id] ?? {
                  photoUrl: null,
                  schedule: '',
                  description: '',
                  hidden: false,
                };
                const preview = normalizeImageUrl(extra.photoUrl);
                return (
                  <div
                    key={ex.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 ${
                      extra.hidden ? 'bg-muted/40 opacity-75' : 'bg-card hover:bg-muted/15'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {preview ? (
                        <img
                          src={preview}
                          alt={ex.name}
                          className="size-14 shrink-0 rounded-lg border object-cover"
                        />
                      ) : (
                        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg border bg-primary/10 text-primary">
                          <Sparkles className="size-5" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="truncate text-sm font-semibold">{ex.name}</div>
                        <div className="flex flex-wrap gap-1">
                          <Badge
                            variant={ex.isMandatory ? 'default' : 'secondary'}
                            className="text-[11px]"
                          >
                            {ex.isMandatory ? 'Wajib' : 'Pilihan'}
                          </Badge>
                          {extra.hidden && (
                            <Badge variant="outline" className="text-[11px]">
                              Disembunyikan
                            </Badge>
                          )}
                        </div>
                        {ex.coachName && (
                          <p className="truncate text-xs text-muted-foreground">
                            Pembina: {ex.coachName}
                          </p>
                        )}
                        {extra.schedule && (
                          <p className="truncate text-xs text-muted-foreground">{extra.schedule}</p>
                        )}
                      </div>
                    </div>

                    {canManage && (
                      <div className="flex justify-end border-t pt-2.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openSyncedDialog(ex)}
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          Edit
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

      {/* Dialog: Edit Ekskul */}
      <Dialog
        open={editingSynced !== null}
        onOpenChange={(open) => !open && setEditingSynced(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Ekskul</DialogTitle>
            <DialogDescription>
              {editingSynced?.name} — lengkapi foto, jadwal, dan deskripsi untuk halaman publik.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-xl border bg-muted/20 p-3 sm:flex-row sm:items-center">
              {syncedPreview ? (
                <img
                  src={syncedPreview}
                  alt={editingSynced?.name ?? 'Foto ekskul'}
                  className="size-20 shrink-0 rounded-lg border object-cover"
                />
              ) : (
                <div className="flex size-20 shrink-0 items-center justify-center rounded-lg border bg-primary/10 text-primary">
                  <Sparkles className="size-6" aria-hidden="true" />
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-3 text-xs font-medium hover:bg-muted">
                  {uploading ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImageUp className="size-3.5" aria-hidden="true" />
                  )}
                  Unggah Foto
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      void handleUpload(f);
                    }}
                  />
                </label>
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
                {syncedDraft.photoUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs text-destructive hover:text-destructive"
                    onClick={() => setSyncedDraft((prev) => ({ ...prev, photoUrl: null }))}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Hapus Foto
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dialog-synced-ex-sched">Jadwal Latihan</Label>
              <Input
                id="dialog-synced-ex-sched"
                value={syncedDraft.schedule}
                maxLength={100}
                placeholder="Misal: Jumat, 14.00 – 16.00 WIB"
                onChange={(e) =>
                  setSyncedDraft((prev) => ({ ...prev, schedule: e.target.value }))
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dialog-synced-ex-desc">Deskripsi</Label>
              <Textarea
                id="dialog-synced-ex-desc"
                value={syncedDraft.description}
                rows={3}
                maxLength={400}
                placeholder="Deskripsi singkat kegiatan ekstrakurikuler..."
                onChange={(e) =>
                  setSyncedDraft((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border bg-muted/20 p-3 text-sm">
              <Checkbox
                checked={syncedDraft.hidden}
                onCheckedChange={(c) =>
                  setSyncedDraft((prev) => ({ ...prev, hidden: c === true }))
                }
                className="mt-0.5"
              />
              <span className="flex flex-col">
                <span className="font-medium">Sembunyikan dari website publik</span>
                <span className="text-xs text-muted-foreground">
                  Ekskul ini tidak akan ditampilkan di halaman <code>/ekskul</code>.
                </span>
              </span>
            </label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setEditingSynced(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={() => void saveSyncedDialog()}
              disabled={uploading || saving}
            >
              {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BlogMediaLibraryDialog
        open={mediaOpen}
        onOpenChange={setMediaOpen}
        onSelect={(url) => {
          setSyncedDraft((prev) => ({ ...prev, photoUrl: url }));
          setMediaOpen(false);
        }}
      />
    </TabsContent>
  );
}
