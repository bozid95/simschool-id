import { FolderOpen, ImageUp, Loader2, Pencil, Search, Trash2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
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

import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl, type WebsiteTeacherProfile } from '../types';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

interface TeacherItem {
  id: string;
  name: string;
  employmentType: string | null;
  photoUrl: string | null;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

export function TeachersTab({
  settings,
  canManage,
  teachers = [],
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
  teachers?: TeacherItem[];
}) {
  const { showTeachersPublic, setShowTeachersPublic, teacherProfiles, setTeacherProfiles } =
    settings;

  const [query, setQuery] = useState('');
  const [editingTeacher, setEditingTeacher] = useState<TeacherItem | null>(null);
  const [draft, setDraft] = useState<WebsiteTeacherProfile>({
    photoUrl: null,
    roleTitle: '',
    hidden: false,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const filteredTeachers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter((t) => {
      const prof = teacherProfiles[t.id];
      return (
        t.name.toLowerCase().includes(q) ||
        (prof?.roleTitle ?? '').toLowerCase().includes(q) ||
        (t.employmentType ?? '').toLowerCase().includes(q)
      );
    });
  }, [teachers, teacherProfiles, query]);

  const openEditDialog = (teacher: TeacherItem) => {
    const existing = teacherProfiles[teacher.id];
    setDraft({
      photoUrl: existing?.photoUrl ?? null,
      roleTitle: existing?.roleTitle ?? '',
      hidden: existing?.hidden ?? false,
    });
    setEditingTeacher(teacher);
  };

  const closeDialog = () => {
    setEditingTeacher(null);
    setUploading(false);
  };

  const handleTogglePublic = async (checked: boolean) => {
    setSaving(true);
    try {
      await settings.savePatch(
        { showTeachersPublic: checked },
        checked ? 'Direktori PTK ditampilkan.' : 'Direktori PTK disembunyikan.',
      );
      setShowTeachersPublic(checked);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async () => {
    if (!editingTeacher) return;
    const next = {
      ...teacherProfiles,
      [editingTeacher.id]: {
        photoUrl: draft.photoUrl?.trim() ? draft.photoUrl.trim() : null,
        roleTitle: draft.roleTitle.trim(),
        hidden: draft.hidden,
      },
    };
    setSaving(true);
    try {
      await settings.savePatch({ teacherProfiles: next }, 'Profil PTK berhasil disimpan.');
      setTeacherProfiles(next);
      closeDialog();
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
      toast.success('Foto berhasil diunggah (WebP).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  const draftPreview = normalizeImageUrl(draft.photoUrl || editingTeacher?.photoUrl);
  const draftUsingMaster = !draft.photoUrl && !!editingTeacher?.photoUrl;

  return (
    <TabsContent
      value="teachers"
      forceMount
      className="mt-4 flex flex-col gap-6 data-[state=inactive]:hidden"
    >
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-5 text-primary" aria-hidden="true" />
              Tampilkan Direktori PTK di Website Publik
            </CardTitle>
            <CardDescription>
              Data diambil otomatis dari guru aktif sekolah dan ditampilkan di halaman{' '}
              <code>/guru</code>. Sesuai prinsip perlindungan data pribadi (UU PDP), hanya tampilkan
              nama, foto, dan jabatan publik yang telah disetujui—jangan mencantumkan NIK, NUPTK,
              alamat, atau nomor telepon pribadi.
            </CardDescription>
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border bg-muted/30 px-3.5 py-2.5 text-sm font-medium">
            <Checkbox
              checked={showTeachersPublic}
              disabled={!canManage || saving}
              onCheckedChange={(c) => void handleTogglePublic(c === true)}
            />
            <span>{showTeachersPublic ? 'Aktif' : 'Nonaktif'}</span>
          </label>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Daftar PTK ({teachers.length})</CardTitle>
            <CardDescription>
              Klik <strong>Edit</strong> untuk mengatur foto, jabatan publik, atau visibilitas.
            </CardDescription>
          </div>
          {teachers.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama atau jabatan..."
                className="pl-8"
              />
            </div>
          )}
        </CardHeader>

        <CardContent>
          {teachers.length === 0 ? (
            <div className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              Belum ada data guru/PTK aktif di menu Data Sekolah.
            </div>
          ) : filteredTeachers.length === 0 ? (
            <div className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              Tidak ada guru/PTK yang cocok dengan pencarian &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTeachers.map((t) => {
                const prof = teacherProfiles[t.id] ?? {
                  photoUrl: null,
                  roleTitle: '',
                  hidden: false,
                };
                const effectivePhoto = prof.photoUrl ?? t.photoUrl;
                const usingMasterPhoto = !prof.photoUrl && !!t.photoUrl;
                const preview = normalizeImageUrl(effectivePhoto);
                const subtitle = prof.roleTitle.trim() || t.employmentType || 'Tenaga Pendidik';
                return (
                  <div
                    key={t.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                      prof.hidden ? 'bg-muted/40 opacity-75' : 'bg-card hover:bg-muted/15'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {preview ? (
                        <img
                          src={preview}
                          alt={t.name}
                          className="h-14 w-12 shrink-0 rounded-lg border object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg border bg-primary/10 text-xs font-bold text-primary">
                          {getInitials(t.name) || 'PT'}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {t.name}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {usingMasterPhoto && (
                            <Badge
                              variant="outline"
                              className="text-[11px] font-normal text-muted-foreground"
                            >
                              Dari Master Guru
                            </Badge>
                          )}
                          {prof.hidden && (
                            <Badge variant="secondary" className="text-[11px]">
                              Disembunyikan
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {canManage && (
                      <div className="flex justify-end border-t pt-2.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(t)}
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

      <Dialog open={editingTeacher !== null} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profil PTK</DialogTitle>
            <DialogDescription>
              {editingTeacher?.name ?? 'Atur foto, jabatan publik, dan visibilitas guru.'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-3 rounded-xl border bg-muted/20 p-4 sm:flex-row">
              {draftPreview ? (
                <img
                  src={draftPreview}
                  alt={editingTeacher?.name ?? 'Foto PTK'}
                  className="h-24 w-20 shrink-0 rounded-xl border object-cover object-top"
                />
              ) : (
                <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl border bg-primary/10 text-lg font-bold text-primary">
                  {editingTeacher ? getInitials(editingTeacher.name) : 'PT'}
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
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
                {draftUsingMaster && (
                  <p className="w-full text-center text-[11px] text-muted-foreground sm:text-left">
                    Menampilkan pasfoto dari Master Guru. Unggah foto baru untuk mengganti khusus di
                    website.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dialog-ptk-role">Jabatan / Mapel Publik</Label>
              <Input
                id="dialog-ptk-role"
                value={draft.roleTitle}
                maxLength={80}
                placeholder="Misal: Guru Matematika"
                onChange={(e) => setDraft((prev) => ({ ...prev, roleTitle: e.target.value }))}
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border bg-muted/20 p-3 text-sm">
              <Checkbox
                checked={draft.hidden}
                onCheckedChange={(c) => setDraft((prev) => ({ ...prev, hidden: c === true }))}
                className="mt-0.5"
              />
              <span className="flex flex-col">
                <span className="font-medium">Sembunyikan dari website publik</span>
                <span className="text-xs text-muted-foreground">
                  PTK tidak akan tampil di halaman direktori <code>/guru</code>.
                </span>
              </span>
            </label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={closeDialog}>
              Batal
            </Button>
            <Button type="button" onClick={() => void handleApply()} disabled={uploading || saving}>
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
          setDraft((prev) => ({ ...prev, photoUrl: url }));
          setMediaOpen(false);
        }}
      />
    </TabsContent>
  );
}
