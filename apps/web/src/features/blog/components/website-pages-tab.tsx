import { FileText, Loader2, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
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

import type { WebsiteStaticPage } from '../types';
import { BlogRichEditor } from './blog-rich-editor';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

function slugifyPage(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

const PAGE_PRESETS: { slug: string; title: string; content: string }[] = [
  {
    slug: 'struktur-organisasi',
    title: 'Struktur Organisasi',
    content:
      '<h2>Susunan Pengurus &amp; Pimpinan</h2><p>Berikut struktur organisasi dan tim pengelola yang mendukung kegiatan belajar mengajar:</p><table><thead><tr><th>Jabatan</th><th>Nama</th><th>Tugas Utama</th></tr></thead><tbody><tr><td>Kepala Sekolah</td><td>Isi nama kepala sekolah</td><td>Pimpinan dan penanggung jawab satuan pendidikan</td></tr><tr><td>Wakil Kurikulum</td><td>Isi nama</td><td>Pengelolaan kurikulum &amp; pembelajaran</td></tr><tr><td>Wakil Kesiswaan</td><td>Isi nama</td><td>Pembinaan siswa &amp; ekstrakurikuler</td></tr></tbody></table>',
  },
  {
    slug: 'kurikulum',
    title: 'Kurikulum',
    content:
      '<h2>Kurikulum &amp; Program Pembelajaran</h2><p>Kami menerapkan pembelajaran yang berpusat pada peserta didik untuk membentuk kompetensi akademik, karakter, dan keterampilan abad ke-21.</p><h3>Program Unggulan</h3><ul><li>Penguatan literasi, numerasi, dan karakter</li><li>Pembelajaran berbasis proyek (Project-Based Learning)</li><li>Pembinaan prestasi akademik dan non-akademik</li></ul>',
  },
  {
    slug: 'fasilitas',
    title: 'Fasilitas',
    content:
      '<h2>Sarana &amp; Prasarana</h2><p>Lingkungan belajar yang nyaman dan lengkap untuk menunjang kegiatan peserta didik:</p><ul><li>Ruang kelas nyaman dengan pencahayaan baik</li><li>Laboratorium komputer &amp; akses internet</li><li>Perpustakaan &amp; ruang baca</li><li>Lapangan olahraga dan ruang ibadah</li></ul>',
  },
  {
    slug: 'ekstrakurikuler',
    title: 'Ekstrakurikuler',
    content:
      '<h2>Kegiatan Ekstrakurikuler</h2><p>Wadah pengembangan minat, bakat, dan kepemimpinan peserta didik di luar jam pelajaran:</p><ul><li>Pramuka &amp; Kepemimpinan</li><li>Olahraga (Futsal, Voli, Bulutangkis)</li><li>Seni, Musik, dan Teater</li><li>Karya Ilmiah &amp; Teknologi</li></ul>',
  },
  {
    slug: 'tata-tertib',
    title: 'Tata Tertib',
    content:
      '<h2>Tata Tertib Peserta Didik</h2><ol><li>Hadir tepat waktu sesuai jadwal yang ditetapkan.</li><li>Mengenakan seragam rapi sesuai ketentuan hari.</li><li>Menjaga kebersihan, ketertiban, dan fasilitas bersama.</li><li>Saling menghormati guru, staf, dan sesama peserta didik.</li></ol>',
  },
];

function createEmptyPage(count: number): WebsiteStaticPage {
  return {
    slug: `halaman-${count + 1}`,
    title: '',
    content: '',
    showInNav: true,
  };
}

export function PagesTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { pages, setPages } = settings;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState<WebsiteStaticPage>(() => createEmptyPage(0));
  const [slugTouched, setSlugTouched] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const [saving, setSaving] = useState(false);

  const openCreateDialog = () => {
    setEditingIdx(null);
    setDraft(createEmptyPage(pages.length));
    setSlugTouched(false);
    setEditorKey((k) => k + 1);
    setDialogOpen(true);
  };

  const openEditDialog = (idx: number) => {
    const page = pages[idx];
    if (!page) return;
    setEditingIdx(idx);
    setDraft({ ...page });
    setSlugTouched(true);
    setEditorKey((k) => k + 1);
    setDialogOpen(true);
  };

  const addPreset = async (preset: (typeof PAGE_PRESETS)[number]) => {
    const existingIdx = pages.findIndex((p) => p.slug === preset.slug);
    if (existingIdx !== -1) {
      openEditDialog(existingIdx);
      return;
    }
    if (pages.length >= 10) return;
    const newPage: WebsiteStaticPage = {
      slug: preset.slug,
      title: preset.title,
      content: preset.content,
      showInNav: true,
    };
    const next = [...pages, newPage];
    setSaving(true);
    try {
      await settings.savePatch({ pages: next }, `Halaman "${preset.title}" ditambahkan.`);
      setPages(next);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const removePage = async (idx: number) => {
    const next = pages.filter((_, i) => i !== idx);
    setSaving(true);
    try {
      await settings.savePatch({ pages: next }, 'Halaman berhasil dihapus.');
      setPages(next);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    const title = draft.title.trim();
    const slug = slugifyPage(draft.slug || title);
    if (!title) {
      toast.error('Judul halaman wajib diisi.');
      return;
    }
    if (!slug) {
      toast.error('Alamat halaman (slug) wajib diisi.');
      return;
    }
    const saved: WebsiteStaticPage = {
      ...draft,
      title,
      slug,
    };
    const next =
      editingIdx === null ? [...pages, saved] : pages.map((p, i) => (i === editingIdx ? saved : p));
    setSaving(true);
    try {
      await settings.savePatch(
        { pages: next },
        editingIdx === null ? 'Halaman berhasil ditambahkan.' : 'Halaman berhasil diperbarui.',
      );
      setPages(next);
      setDialogOpen(false);
    } catch {
      // handled by savePatch
    } finally {
      setSaving(false);
    }
  };

  return (
    <TabsContent value="pages" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-5 text-primary" aria-hidden="true" />
              Halaman Statis Kustom
              <Badge variant="secondary" className="font-normal">
                {pages.length}/10
              </Badge>
            </CardTitle>
            <CardDescription>
              Buat halaman profil tambahan seperti Sejarah, Struktur Organisasi, Fasilitas, atau
              Tata Tertib (maks. 10 halaman).
            </CardDescription>
          </div>
          {canManage && pages.length < 10 && (
            <Button type="button" size="sm" onClick={openCreateDialog}>
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Halaman
            </Button>
          )}
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {canManage && pages.length < 10 && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border bg-muted/25 px-3 py-2">
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                Preset Cepat:
              </span>
              {PAGE_PRESETS.map((preset) => {
                const exists = pages.some((p) => p.slug === preset.slug);
                return (
                  <Button
                    key={preset.slug}
                    type="button"
                    size="sm"
                    variant={exists ? 'secondary' : 'outline'}
                    disabled={saving}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => void addPreset(preset)}
                  >
                    {exists ? `✓ ${preset.title}` : `+ ${preset.title}`}
                  </Button>
                );
              })}
            </div>
          )}

          {pages.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              <FileText className="size-8 opacity-40" aria-hidden="true" />
              <p>
                Belum ada halaman statis. Klik &ldquo;Tambah Halaman&rdquo; atau pilih preset cepat
                di atas.
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y rounded-xl border bg-card">
              {pages.map((page, idx) => (
                <div
                  key={`${page.slug}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FileText className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="truncate font-medium text-foreground">
                        {page.title || '(Tanpa judul)'}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="font-mono text-[11px]">
                          /p/{page.slug}
                        </Badge>
                        {page.showInNav && (
                          <Badge variant="secondary" className="text-[11px]">
                            Tampil di menu
                          </Badge>
                        )}
                      </div>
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
                        aria-label={`Hapus ${page.title}`}
                        onClick={() => void removePage(idx)}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingIdx === null ? 'Tambah Halaman' : 'Edit Halaman'}</DialogTitle>
            <DialogDescription>
              Atur judul, alamat URL, visibilitas navigasi, dan isi halaman statis.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="page-title">Judul Halaman</Label>
                <Input
                  id="page-title"
                  value={draft.title}
                  maxLength={100}
                  disabled={!canManage}
                  placeholder="Misal: Struktur Organisasi"
                  onChange={(e) => {
                    const title = e.target.value;
                    setDraft((prev) => ({
                      ...prev,
                      title,
                      ...(!slugTouched && editingIdx === null
                        ? { slug: slugifyPage(title) }
                        : {}),
                    }));
                  }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="page-slug">Alamat Halaman (Slug)</Label>
                <div className="flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                  <span className="select-none border-r bg-muted/40 px-2.5 py-2 text-xs text-muted-foreground">
                    /p/
                  </span>
                  <input
                    id="page-slug"
                    className="h-9 w-full bg-transparent px-2.5 text-sm focus:outline-none disabled:opacity-50"
                    value={draft.slug}
                    maxLength={60}
                    disabled={!canManage}
                    placeholder="struktur-organisasi"
                    onChange={(e) => {
                      setSlugTouched(true);
                      setDraft((prev) => ({ ...prev, slug: slugifyPage(e.target.value) }));
                    }}
                  />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={draft.showInNav}
                disabled={!canManage}
                onCheckedChange={(c) => setDraft((prev) => ({ ...prev, showInNav: c === true }))}
              />
              <span>Tampilkan di menu navigasi atas website</span>
            </label>

            <div className="flex flex-col gap-1.5">
              <Label>Isi Halaman</Label>
              <BlogRichEditor
                key={editorKey}
                value={draft.content}
                onChange={(html) => setDraft((prev) => ({ ...prev, content: html }))}
                placeholder="Tulis isi halaman di sini (mendukung gambar, tabel, dan video YouTube)..."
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
              Simpan Halaman
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TabsContent>
  );
}
