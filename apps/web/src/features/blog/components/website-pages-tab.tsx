import { FileText, Plus, Trash2 } from 'lucide-react';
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
                      <Label htmlFor="page-slug">Alamat Slug (/p/...)</Label>
                      <Input
                        id="page-slug"
                        value={activePage.slug}
                        maxLength={60}
                        disabled={!canManage}
                        placeholder="struktur-organisasi"
                        onChange={(e) => updatePage({ slug: slugifyPage(e.target.value) })}
                      />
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
