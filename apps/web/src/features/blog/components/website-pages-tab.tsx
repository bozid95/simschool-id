import { FileText, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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

export function PagesTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { pages, setPages } = settings;
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const activePage: WebsiteStaticPage | undefined = pages[selectedIdx];

  const addPage = () => {
    const nextNum = pages.length + 1;
    const next: WebsiteStaticPage = {
      slug: `halaman-${nextNum}`,
      title: `Halaman ${nextNum}`,
      content: '',
      showInNav: true,
    };
    setPages((prev) => [...prev, next]);
    setSelectedIdx(pages.length);
  };

  const addPreset = (preset: (typeof PAGE_PRESETS)[number]) => {
    const existingIdx = pages.findIndex((p) => p.slug === preset.slug);
    if (existingIdx !== -1) {
      setSelectedIdx(existingIdx);
      return;
    }
    if (pages.length >= 10) return;
    setPages((prev) => [
      ...prev,
      { slug: preset.slug, title: preset.title, content: preset.content, showInNav: true },
    ]);
    setSelectedIdx(pages.length);
  };

  const updatePage = (patch: Partial<WebsiteStaticPage>) => {
    setPages((prev) => prev.map((p, i) => (i === selectedIdx ? { ...p, ...patch } : p)));
  };

  const removePage = (idx: number) => {
    setPages((prev) => prev.filter((_, i) => i !== idx));
    setSelectedIdx((cur) => Math.max(0, cur >= idx ? cur - 1 : cur));
  };

  return (
    <TabsContent value="pages" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Halaman Statis Kustom</CardTitle>
            <CardDescription>
              Buat halaman profil tambahan seperti Sejarah, Struktur Organisasi, Fasilitas, atau
              Unduhan Brosur (maks. 10 halaman).
            </CardDescription>
          </div>
          {canManage && pages.length < 10 && (
            <Button type="button" size="sm" variant="outline" onClick={addPage}>
              <Plus className="size-3.5" aria-hidden="true" />
              Tambah Halaman
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {canManage && pages.length < 10 && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border bg-muted/25 px-3 py-2.5">
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                Template 1-klik:
              </span>
              {PAGE_PRESETS.map((preset) => {
                const exists = pages.some((p) => p.slug === preset.slug);
                return (
                  <Button
                    key={preset.slug}
                    type="button"
                    size="sm"
                    variant={exists ? 'secondary' : 'outline'}
                    className="h-7 px-2.5 text-xs"
                    onClick={() => addPreset(preset)}
                  >
                    {exists ? `✓ ${preset.title}` : `+ ${preset.title}`}
                  </Button>
                );
              })}
            </div>
          )}

          {pages.length === 0 ? (
            <div className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              Belum ada halaman statis. Klik &ldquo;Tambah Halaman&rdquo; untuk membuat halaman baru
              (mis. Sejarah, Fasilitas, atau Unduhan).
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-1.5 lg:col-span-4">
                {pages.map((p, idx) => (
                  <div
                    key={`${p.slug}-${idx}`}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      idx === selectedIdx
                        ? 'border-primary bg-primary/5 font-medium text-primary'
                        : 'hover:bg-muted/40'
                    }`}
                  >
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      onClick={() => setSelectedIdx(idx)}
                    >
                      <FileText className="size-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{p.title || '(Tanpa judul)'}</span>
                    </button>
                    {canManage && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-7 shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Hapus ${p.title}`}
                        onClick={() => removePage(idx)}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {activePage && (
                <div className="flex flex-col gap-4 rounded-lg border p-4 lg:col-span-8">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="page-title">Judul Halaman</Label>
                      <Input
                        id="page-title"
                        value={activePage.title}
                        maxLength={100}
                        disabled={!canManage}
                        placeholder="Misal: Struktur Organisasi"
                        onChange={(e) => {
                          const title = e.target.value;
                          const isAutoSlug =
                            activePage.slug.startsWith('halaman-') ||
                            activePage.slug === slugifyPage(activePage.title);
                          updatePage({
                            title,
                            ...(isAutoSlug && slugifyPage(title)
                              ? { slug: slugifyPage(title) }
                              : {}),
                          });
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="page-slug">Alamat Halaman (otomatis dari judul)</Label>
                      <div className="flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                        <span className="select-none border-r bg-muted/40 px-2.5 py-2 text-xs text-muted-foreground">
                          /p/
                        </span>
                        <input
                          id="page-slug"
                          className="h-9 w-full bg-transparent px-2.5 text-sm focus:outline-none disabled:opacity-50"
                          value={activePage.slug}
                          maxLength={60}
                          disabled={!canManage}
                          placeholder="struktur-organisasi"
                          onChange={(e) => updatePage({ slug: slugifyPage(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={activePage.showInNav}
                      disabled={!canManage}
                      onCheckedChange={(c) => updatePage({ showInNav: c === true })}
                    />
                    <span>Tampilkan di menu navigasi atas website</span>
                  </label>

                  <div className="flex flex-col gap-1.5">
                    <Label>Isi Halaman</Label>
                    <BlogRichEditor
                      key={`${selectedIdx}-${activePage.slug}`}
                      value={activePage.content}
                      onChange={(html) => updatePage({ content: html })}
                      placeholder="Tulis isi halaman di sini (mendukung gambar, tabel, dan video YouTube)..."
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
