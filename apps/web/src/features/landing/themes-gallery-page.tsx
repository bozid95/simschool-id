import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  Download,
  Eye,
  FileCheck2,
  Palette,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  BUILTIN_THEME_SHOWCASE,
  categoryLabel,
  COMMUNITY_THEME_CATEGORIES,
  downloadThemeJsonFile,
  formatThemeBytes,
  listPublicCommunityThemes,
  recordCommunityThemeDownload,
} from '@/features/blog/community-themes.api';
import { ThemeImageCarousel } from '@/features/blog/components/theme-image-carousel';
import { applySchoolFavicon, usePageSeo } from '@/lib/seo';

import { LandingHeader } from './components/landing-header';
import { ThemePreviewModal, type PreviewableTheme } from './components/theme-preview-modal';
import { ThemeUploadDialog } from './components/theme-upload-dialog';
import { REPO_URL, SITE_URL } from './landing-content';

type FilterKey = 'all' | 'builtin' | 'community' | 'sma-smk' | 'madrasah' | 'sd-tk' | 'adiwiyata';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'Semua Tema' },
  { key: 'community', label: 'Komunitas' },
  { key: 'builtin', label: 'Bawaan (10)' },
  ...COMMUNITY_THEME_CATEGORIES.filter((c) => c.value !== 'umum').map((c) => ({
    key: c.value as FilterKey,
    label: c.label,
  })),
];

export function Component() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<PreviewableTheme | null>(null);

  useEffect(() => {
    applySchoolFavicon(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  usePageSeo({
    title: 'Galeri Tema Website Sekolah — SIMSchool Open Source',
    description:
      'Jelajahi, lihat pratinjau, unduh, dan bagikan tema website sekolah gratis untuk SIMSchool. Pasang langsung dari panel admin sekolah.',
    canonicalPath: '/tema',
    imageUrl: '/og-image.png',
    siteName: 'SIMSchool',
    themeColor: '#172554',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Galeri Tema Website Sekolah SIMSchool',
      url: `${SITE_URL}/tema`,
      description: 'Kumpulan tema website sekolah bawaan dan kontribusi komunitas untuk SIMSchool.',
    },
  });

  const { data: communityThemes = [], isLoading } = useQuery({
    queryKey: ['public-community-themes'],
    queryFn: () => listPublicCommunityThemes(),
  });

  const allThemes = useMemo<PreviewableTheme[]>(() => {
    const communityCards: PreviewableTheme[] = communityThemes.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      description: t.description,
      authorName: t.authorName,
      authorUrl: t.authorUrl,
      category: t.category,
      baseLayout: t.baseLayout,
      primaryColor: t.primaryColor,
      accentColor: t.accentColor,
      fileSizeBytes: t.fileSizeBytes,
      downloadCount: t.downloadCount,
      installCount: t.installCount,
      isBuiltin: false,
      previewImages: t.configJson?.previewImages,
      hasCustomLayout: !!t.configJson?.customHtml?.trim(),
      payload: t.configJson,
    }));

    const builtinCards: PreviewableTheme[] = BUILTIN_THEME_SHOWCASE.map((b) => {
      const payload = {
        format: 'simschool-theme-v1' as const,
        name: b.name,
        description: b.description,
        authorName: 'Tim SIMSchool',
        authorUrl: REPO_URL,
        category: b.category,
        baseLayout: b.id,
        primaryColor: b.primaryColor,
        accentColor: b.accentColor,
      };
      return {
        id: `builtin-${b.id}`,
        slug: b.id,
        name: b.name,
        description: b.description,
        authorName: 'Tim SIMSchool',
        authorUrl: REPO_URL,
        category: b.category,
        baseLayout: b.id,
        primaryColor: b.primaryColor,
        accentColor: b.accentColor,
        fileSizeBytes: new Blob([JSON.stringify(payload, null, 2)]).size,
        isBuiltin: true,
        payload,
      };
    });

    return [...communityCards, ...builtinCards];
  }, [communityThemes]);

  const filteredThemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allThemes.filter((t) => {
      if (filter === 'builtin' && !t.isBuiltin) return false;
      if (filter === 'community' && t.isBuiltin) return false;
      if (
        filter !== 'all' &&
        filter !== 'builtin' &&
        filter !== 'community' &&
        t.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.authorName.toLowerCase().includes(q)
      );
    });
  }, [allThemes, filter, search]);

  const handleDownload = async (theme: PreviewableTheme) => {
    downloadThemeJsonFile(theme.slug, theme.payload);
    if (!theme.isBuiltin) {
      try {
        await recordCommunityThemeDownload(theme.id);
        void qc.invalidateQueries({ queryKey: ['public-community-themes'] });
      } catch {
        // Download already succeeded locally
      }
    }
  };

  return (
    <div className="min-h-svh bg-white text-slate-900">
      <LandingHeader active="themes" />

      <section className="relative overflow-hidden border-b border-slate-200/80">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_22rem_at_90%_-10%,rgb(251_191_36/0.16),transparent),radial-gradient(45rem_20rem_at_0%_0%,rgb(30_58_138/0.10),transparent)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 md:flex-row md:items-end md:justify-between md:py-10">
          <div className="flex max-w-2xl flex-col gap-2">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#172554]/5 px-3 py-1 text-xs font-semibold text-[#1e3a8a] ring-1 ring-[#172554]/15">
              <Palette className="size-3.5" aria-hidden="true" />
              Galeri Tema Komunitas
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Tema Website Sekolah Gratis &amp; Siap Pakai
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Pilih tampilan untuk SD, SMP, SMA, SMK, hingga Madrasah. Lihat pratinjau, unduh, lalu
              pasang langsung dari panel admin sekolah Anda dalam satu klik.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              size="sm"
              className="h-10 rounded-full bg-[#172554] px-5 text-white hover:bg-[#1e3a8a]"
              onClick={() => setUploadOpen(true)}
            >
              <Upload className="size-4" aria-hidden="true" />
              Bagikan Tema
            </Button>
            <Button asChild size="sm" variant="outline" className="h-10 rounded-full px-4">
              <a href="#cara-membuat-tema">
                <BookOpen className="size-4" aria-hidden="true" />
                Panduan
              </a>
            </Button>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-8">
        <section aria-label="Galeri pilihan tema" className="space-y-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    filter === f.key
                      ? 'bg-[#172554] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                  {f.key === 'community' && ` (${communityThemes.length})`}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari tema atau pembuat..."
                className="pl-9"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-sm text-slate-500">Memuat galeri tema...</div>
          ) : filteredThemes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center">
              <p className="text-sm font-medium text-slate-700">
                Belum ada tema yang cocok dengan pencarian ini.
              </p>
              <Button className="mt-4" size="sm" onClick={() => setUploadOpen(true)}>
                <Upload className="size-4" aria-hidden="true" />
                Bagikan Tema Pertama
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredThemes.map((theme) => (
                <article
                  key={theme.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md"
                >
                  <ThemeImageCarousel
                    images={theme.previewImages}
                    alt={theme.name}
                    layout={theme.baseLayout}
                    primaryColor={theme.primaryColor}
                    accentColor={theme.accentColor}
                    className="h-36"
                  />
                  <div className="flex flex-1 flex-col gap-2.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Badge variant={theme.isBuiltin ? 'default' : 'secondary'}>
                          {theme.isBuiltin ? 'Bawaan' : 'Komunitas'}
                        </Badge>
                        {theme.hasCustomLayout && (
                          <Badge variant="outline" className="text-[10px]">
                            Kustom
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        {categoryLabel(theme.category)}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-slate-900">{theme.name}</h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {theme.description}
                      </p>
                    </div>

                    <div className="mt-auto space-y-3 border-t border-slate-100 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="truncate font-medium text-slate-700">
                          oleh {theme.authorName}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <FileCheck2 className="size-3.5" aria-hidden="true" />
                            {formatThemeBytes(theme.fileSizeBytes)}
                          </span>
                          {!theme.isBuiltin && (
                            <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                              <Download className="size-3.5" aria-hidden="true" />
                              {(theme.downloadCount ?? 0) + (theme.installCount ?? 0)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setPreviewTheme(theme)}
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Pratinjau
                        </Button>
                        <Button size="sm" className="flex-1" onClick={() => handleDownload(theme)}>
                          <Download className="size-3.5" aria-hidden="true" />
                          Unduh
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section
          id="cara-membuat-tema"
          className="scroll-mt-24 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-10"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-primary uppercase">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Panduan Singkat
            </div>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Cara Membuat &amp; Membagikan Tema Sekolah
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Siapa pun dapat membagikan desain tampilan sekolah mereka agar bermanfaat bagi sekolah
              lain di seluruh Indonesia—gratis dan langsung bisa dipakai tanpa proses rumit.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Atur di Sekolah Anda',
                desc: 'Pilih tata letak dan warna sekolah yang serasi di panel admin menu Website Sekolah → Pengaturan.',
              },
              {
                step: '02',
                title: 'Simpan & Ekspor',
                desc: 'Klik tombol Ekspor Tema Ini untuk menyimpan desain tema Anda menjadi satu berkas siap bagikan.',
              },
              {
                step: '03',
                title: 'Unggah & Beri Foto',
                desc: 'Klik tombol Bagikan Tema di halaman ini, muat berkas tema Anda, dan tambahkan hingga 5 gambar pratinjau.',
              },
              {
                step: '04',
                title: 'Langsung Dipakai',
                desc: 'Sekolah lain cukup klik Pasang Tema di dashboard mereka. Tema tersimpan permanen dan aman saat pembaruan aplikasi.',
              },
            ].map((item) => (
              <li
                key={item.step}
                className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-5"
              >
                <span className="font-mono text-xs font-bold text-primary">
                  LANGKAH {item.step}
                </span>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ingin mengatur tata letak sendiri secara bebas?
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                Lihat contoh kode, aturan desain, dan daftar data sekolah yang bisa ditampilkan di
                halaman panduan.
              </p>
            </div>
            <Button asChild variant="outline" className="shrink-0">
              <Link to="/panduan/tema-komunitas">
                Lihat Panduan &amp; Contoh Kode
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <ThemeUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={() => {
          void qc.invalidateQueries({ queryKey: ['public-community-themes'] });
        }}
      />

      <ThemePreviewModal
        theme={previewTheme}
        onClose={() => setPreviewTheme(null)}
        onDownload={handleDownload}
      />
    </div>
  );
}
