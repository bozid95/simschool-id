import { Calendar, Download, ExternalLink, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

import type { WebsiteDownloadItem } from '../types';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

function createEmptyDownload(): WebsiteDownloadItem {
  return {
    id: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    category: 'Umum',
    url: '',
    description: '',
    publishedDate: new Date().toLocaleDateString('sv-SE'),
  };
}

function formatDateId(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${dateStr}T00:00:00`));
  } catch {
    return dateStr;
  }
}

export function DownloadsTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { downloads, setDownloads } = settings;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState<WebsiteDownloadItem>(() => createEmptyDownload());
  const [saving, setSaving] = useState(false);

  const openCreateDialog = () => {
    setEditingIdx(null);
    setDraft(createEmptyDownload());
    setDialogOpen(true);
  };

  const openEditDialog = (idx: number) => {
    const doc = downloads[idx];
    if (!doc) return;
    setEditingIdx(idx);
    setDraft({ ...doc });
    setDialogOpen(true);
  };

  const removeItem = async (idx: number) => {
    const next = downloads.filter((_, i) => i !== idx);
    setSaving(true);
    try {
      await settings.savePatch({ downloads: next }, 'Dokumen berhasil dihapus.');
      setDownloads(next);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    const title = draft.title.trim();
    const url = draft.url.trim();
    if (!title) {
      toast.error('Judul dokumen wajib diisi.');
      return;
    }
    if (!url) {
      toast.error('Tautan dokumen (URL) wajib diisi.');
      return;
    }
    const saved: WebsiteDownloadItem = {
      ...draft,
      title,
      category: draft.category.trim() || 'Umum',
      url,
      description: draft.description.trim(),
      publishedDate: draft.publishedDate || new Date().toLocaleDateString('sv-SE'),
    };
    const next =
      editingIdx === null
        ? [saved, ...downloads]
        : downloads.map((row, i) => (i === editingIdx ? saved : row));
    setSaving(true);
    try {
      await settings.savePatch(
        { downloads: next },
        editingIdx === null ? 'Dokumen berhasil ditambahkan.' : 'Dokumen berhasil diperbarui.',
      );
      setDownloads(next);
      setDialogOpen(false);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  return (
    <TabsContent value="downloads" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Download className="size-5 text-primary" aria-hidden="true" />
              Dokumen Unduhan
              <Badge variant="secondary" className="font-normal">
                {downloads.length}
              </Badge>
            </CardTitle>
            <CardDescription>
              Daftar berkas resmi seperti brosur SPMB, formulir, kalender pendidikan, atau buku
              panduan yang tampil di halaman publik <code>/unduhan</code>.
            </CardDescription>
          </div>
          {canManage && (
            <Button type="button" size="sm" onClick={openCreateDialog}>
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Dokumen
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {downloads.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
              <Download className="size-8 opacity-40" aria-hidden="true" />
              <p>
                Belum ada dokumen unduhan. Klik &ldquo;Tambah Dokumen&rdquo; untuk menambahkan
                tautan dokumen (mis. Google Drive atau PDF resmi sekolah).
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y rounded-xl border bg-card">
              {downloads.map((doc, idx) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-start justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Download className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-foreground">
                          {doc.title || '(Tanpa judul)'}
                        </span>
                        <Badge variant="secondary" className="text-[11px]">
                          {doc.category || 'Umum'}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3" aria-hidden="true" />
                          {formatDateId(doc.publishedDate)}
                        </span>
                        {doc.url && (
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex max-w-xs items-center gap-1 truncate text-primary hover:underline"
                          >
                            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">{doc.url}</span>
                          </a>
                        )}
                      </div>

                      {doc.description && (
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                          {doc.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs"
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
                        className="h-8 px-2.5 text-xs text-muted-foreground hover:text-destructive"
                        aria-label={`Hapus dokumen ${doc.title}`}
                        onClick={() => void removeItem(idx)}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Hapus
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingIdx === null ? 'Tambah Dokumen' : 'Edit Dokumen'}</DialogTitle>
            <DialogDescription>
              Tambahkan tautan berkas resmi (Google Drive, PDF, dll.) yang akan tampil di{' '}
              <code>/unduhan</code>.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dl-title">Judul Dokumen</Label>
              <Input
                id="dl-title"
                value={draft.title}
                maxLength={160}
                placeholder="Misal: Brosur Pendaftaran Siswa Baru 2026/2027"
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dl-cat">Kategori</Label>
                <Input
                  id="dl-cat"
                  value={draft.category}
                  maxLength={60}
                  placeholder="Misal: SPMB, Akademik, Umum"
                  onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="dl-date">Tanggal Terbit</Label>
                <Input
                  id="dl-date"
                  type="date"
                  value={draft.publishedDate}
                  onChange={(e) => setDraft((prev) => ({ ...prev, publishedDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dl-url">Tautan Dokumen (URL https://...)</Label>
              <Input
                id="dl-url"
                value={draft.url}
                maxLength={500}
                placeholder="https://drive.google.com/file/d/..."
                onChange={(e) => setDraft((prev) => ({ ...prev, url: e.target.value }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dl-desc">Deskripsi Singkat (opsional)</Label>
              <Textarea
                id="dl-desc"
                value={draft.description}
                rows={3}
                maxLength={400}
                placeholder="Penjelasan singkat isi dokumen..."
                onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              />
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
            <Button type="button" disabled={saving} onClick={() => void handleSave()}>
              {saving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
              Simpan Dokumen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TabsContent>
  );
}
