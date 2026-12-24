import { FolderOpen, ImageUp, Loader2, Pencil, Plus, Trash2, Trophy } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl, type WebsiteAchievementItem } from '../types';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

const LEVEL_OPTIONS: { value: WebsiteAchievementItem['level']; label: string }[] = [
  { value: 'internasional', label: 'Internasional' },
  { value: 'nasional', label: 'Nasional' },
  { value: 'provinsi', label: 'Provinsi' },
  { value: 'kabupaten', label: 'Kabupaten / Kota' },
  { value: 'kecamatan', label: 'Kecamatan' },
  { value: 'sekolah', label: 'Sekolah' },
];

const LEVEL_LABEL_MAP: Record<WebsiteAchievementItem['level'], string> = {
  internasional: 'Internasional',
  nasional: 'Nasional',
  provinsi: 'Provinsi',
  kabupaten: 'Kabupaten / Kota',
  kecamatan: 'Kecamatan',
  sekolah: 'Sekolah',
};

function createEmptyAchievement(): WebsiteAchievementItem {
  return {
    id: `ac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    studentOrTeam: '',
    level: 'kabupaten',
    year: String(new Date().getFullYear()),
    category: 'Akademik',
    description: '',
    photoUrl: null,
  };
}

export function AchievementsTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { achievements, setAchievements } = settings;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState<WebsiteAchievementItem>(createEmptyAchievement());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const openAddDialog = () => {
    setEditingIdx(null);
    setDraft(createEmptyAchievement());
    setDialogOpen(true);
  };

  const openEditDialog = (idx: number) => {
    const existing = achievements[idx];
    if (!existing) return;
    setEditingIdx(idx);
    setDraft({ ...existing });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const title = draft.title.trim();
    if (!title) {
      toast.error('Judul prestasi wajib diisi.');
      return;
    }
    const nextItem: WebsiteAchievementItem = {
      ...draft,
      title,
      studentOrTeam: draft.studentOrTeam.trim(),
      year: draft.year.trim(),
      category: draft.category.trim(),
      description: draft.description.trim(),
      photoUrl: draft.photoUrl?.trim() ? draft.photoUrl.trim() : null,
    };
    const next =
      editingIdx === null
        ? [nextItem, ...achievements]
        : achievements.map((row, i) => (i === editingIdx ? nextItem : row));
    setSaving(true);
    try {
      await settings.savePatch(
        { achievements: next },
        editingIdx === null ? 'Prestasi berhasil ditambahkan.' : 'Prestasi berhasil diperbarui.',
      );
      setAchievements(next);
      setDialogOpen(false);
      setEditingIdx(null);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const removeAchievement = async (idx: number) => {
    const next = achievements.filter((_, i) => i !== idx);
    setSaving(true);
    try {
      await settings.savePatch({ achievements: next }, 'Prestasi berhasil dihapus.');
      setAchievements(next);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadBlogImageFile(file);
      setDraft((prev) => ({ ...prev, photoUrl: url }));
      toast.success('Foto prestasi berhasil diunggah (WebP).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  const draftPreview = normalizeImageUrl(draft.photoUrl);

  return (
    <TabsContent value="achievements" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="size-5 text-primary" aria-hidden="true" />
              Prestasi &amp; Penghargaan ({achievements.length})
            </CardTitle>
            <CardDescription>
              Catat capaian kejuaraan siswa, tim, atau sekolah yang ditampilkan di halaman publik{' '}
              <code>/prestasi</code>.
            </CardDescription>
          </div>
          {canManage && (
            <Button type="button" size="sm" variant="outline" onClick={openAddDialog}>
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Prestasi
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {achievements.length === 0 ? (
            <div className="rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
              Belum ada data prestasi. Klik &ldquo;Tambah Prestasi&rdquo; untuk mulai menambahkan.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((item, idx) => {
                const preview = normalizeImageUrl(item.photoUrl);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 hover:bg-muted/15"
                  >
                    <div className="flex items-start gap-3">
                      {preview ? (
                        <img
                          src={preview}
                          alt={item.title || 'Foto prestasi'}
                          className="size-16 shrink-0 rounded-lg border object-cover"
                        />
                      ) : (
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-lg border bg-primary/10 text-primary">
                          <Trophy className="size-6" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="line-clamp-2 text-sm font-semibold text-foreground">
                          {item.title || 'Tanpa Judul'}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="default" className="text-[11px]">
                            {LEVEL_LABEL_MAP[item.level] ?? item.level}
                          </Badge>
                          {item.year && (
                            <Badge variant="secondary" className="text-[11px]">
                              {item.year}
                            </Badge>
                          )}
                        </div>
                        {item.studentOrTeam && (
                          <p className="truncate text-xs text-muted-foreground">
                            {item.studentOrTeam}
                          </p>
                        )}
                        {item.category && (
                          <p className="truncate text-xs text-muted-foreground">{item.category}</p>
                        )}
                      </div>
                    </div>

                    {canManage && (
                      <div className="flex justify-end gap-1.5 border-t pt-2.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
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
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => void removeAchievement(idx)}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          Hapus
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingIdx === null ? 'Tambah Prestasi' : 'Edit Prestasi'}
            </DialogTitle>
            <DialogDescription>
              Lengkapi detail capaian prestasi untuk ditampilkan di halaman <code>/prestasi</code>.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-xl border bg-muted/20 p-3 sm:flex-row sm:items-center">
              {draftPreview ? (
                <img
                  src={draftPreview}
                  alt={draft.title || 'Foto prestasi'}
                  className="size-20 shrink-0 rounded-lg border object-cover"
                />
              ) : (
                <div className="flex size-20 shrink-0 items-center justify-center rounded-lg border bg-primary/10 text-primary">
                  <Trophy className="size-6" aria-hidden="true" />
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
                {draft.photoUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs text-destructive hover:text-destructive"
                    onClick={() => setDraft((prev) => ({ ...prev, photoUrl: null }))}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Hapus Foto
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="dialog-ac-title">Judul Prestasi</Label>
                <Input
                  id="dialog-ac-title"
                  value={draft.title}
                  maxLength={160}
                  placeholder="Misal: Juara 1 Olimpiade Sains Nasional Matematika"
                  onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="dialog-ac-student">Nama Siswa / Tim</Label>
                <Input
                  id="dialog-ac-student"
                  value={draft.studentOrTeam}
                  maxLength={140}
                  placeholder="Misal: Ahmad Fauzan / Tim Futsal"
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, studentOrTeam: e.target.value }))
                  }
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dialog-ac-level">Tingkat</Label>
                <Select
                  value={draft.level}
                  onValueChange={(v) =>
                    setDraft((prev) => ({
                      ...prev,
                      level: v as WebsiteAchievementItem['level'],
                    }))
                  }
                >
                  <SelectTrigger id="dialog-ac-level">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVEL_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dialog-ac-year">Tahun</Label>
                <Input
                  id="dialog-ac-year"
                  value={draft.year}
                  maxLength={10}
                  placeholder="2026"
                  onChange={(e) => setDraft((prev) => ({ ...prev, year: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="dialog-ac-cat">Bidang / Kategori</Label>
                <Input
                  id="dialog-ac-cat"
                  value={draft.category}
                  maxLength={60}
                  placeholder="Akademik, Olahraga, Seni..."
                  onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="dialog-ac-desc">Keterangan Singkat (opsional)</Label>
                <Textarea
                  id="dialog-ac-desc"
                  value={draft.description}
                  rows={3}
                  maxLength={500}
                  placeholder="Penjelasan singkat ajang lomba atau capaian..."
                  onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>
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
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={uploading || saving}
            >
              {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              Simpan Prestasi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BlogMediaLibraryDialog
        open={mediaOpen}
        onOpenChange={setMediaOpen}
        onSelect={(url) => {
          setDraft((prev) => ({ ...prev, photoUrl: url }));
          setMediaOpen(false);
        }}
      />
    </TabsContent>
  );
}
