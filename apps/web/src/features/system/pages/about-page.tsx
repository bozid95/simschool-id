import { ChevronDown, ExternalLink, Globe, History, Mail, Puzzle } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { parseChangelog, renderInlineMarkdown } from '../components/changelog-card';

const DEVELOPER = {
  name: 'Widodo',
  email: 'widodo.labs@gmail.com',
  links: [
    { label: 'Website', href: 'https://widodo.my.id/' },
    { label: 'GitHub', href: 'https://github.com/bozid95' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/widodo-id' },
    { label: 'Threads', href: 'https://www.threads.com/@redodo.me' },
  ],
};

const APP_FEATURES = [
  'Data Sekolah',
  'Keuangan & SPP',
  'Absensi',
  'Tabungan',
  'Website & SPMB',
  'Kepegawaian',
  'Pelanggaran',
  'Perpustakaan',
  'Buku Tamu',
  'Inventaris',
  'E-Voting',
  'Akademik & Rapor',
  'Ujian Online',
  'Portal Siswa',
];

const CUSTOM_HREF = `mailto:${DEVELOPER.email}?subject=${encodeURIComponent('Permintaan Modul Custom SIMSchool')}`;
const CHANGELOG_ENTRIES = parseChangelog(__APP_CHANGELOG__).filter(
  (entry) => entry.version !== 'Unreleased',
);

export function Component() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [openVersions, setOpenVersions] = useState<Set<string>>(() => {
    const current = CHANGELOG_ENTRIES.find((e) => e.version === __APP_VERSION__);
    const initial = current?.version ?? CHANGELOG_ENTRIES[0]?.version;
    return initial ? new Set([initial]) : new Set();
  });

  const start = (page - 1) * pageSize;
  const visibleEntries = CHANGELOG_ENTRIES.slice(start, start + pageSize);

  const toggleVersion = (version: string) => {
    setOpenVersions((prev) => {
      const next = new Set(prev);
      if (next.has(version)) next.delete(version);
      else next.add(version);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Tentang aplikasi" description="Informasi SIMSchool dan pengembangnya" />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">SIMSchool</CardTitle>
              <div className="flex items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="border-primary/25 bg-primary/10 font-mono text-xs text-primary"
                >
                  v{__APP_VERSION__}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  AGPL-3.0
                </Badge>
              </div>
            </div>
            <CardDescription>All-in-one modul manajemen sekolah berbasis web</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <p className="leading-relaxed text-muted-foreground">
              Satu aplikasi untuk administrasi sekolah: setiap sekolah cukup mengaktifkan modul yang
              dibutuhkan, dengan data yang saling tersambung dan aman per sekolah.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {APP_FEATURES.map((f) => (
                <Badge key={f} variant="secondary">
                  {f}
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" className="w-fit">
                <a href="https://simschool.web.id/" target="_blank" rel="noopener">
                  <Globe className="size-4" aria-hidden="true" />
                  simschool.web.id
                </a>
              </Button>
              <Button asChild variant="outline" className="w-fit">
                <a
                  href="https://github.com/bozid95/simschool-id/releases"
                  target="_blank"
                  rel="noopener"
                >
                  Catatan Rilis
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Pengembang</CardTitle>
            <CardDescription>Dirancang dan dikembangkan oleh</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="text-lg font-semibold">{DEVELOPER.name}</div>

            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a href={`mailto:${DEVELOPER.email}`}>
                  <Mail className="size-4" aria-hidden="true" />
                  {DEVELOPER.email}
                </a>
              </Button>
              {DEVELOPER.links.map((l) => (
                <Button key={l.label} asChild size="sm" variant="outline">
                  <a href={l.href} target="_blank" rel="noopener">
                    {l.label}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Puzzle className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-sm font-semibold">Butuh modul custom?</div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Ceritakan kebutuhan sekolah Anda. Modul baru dapat dikembangkan dan langsung
                terhubung dengan data yang sudah ada.
              </p>
            </div>
          </div>
          <Button asChild className="shrink-0">
            <a href={CUSTOM_HREF}>
              <Mail className="size-4" aria-hidden="true" />
              Hubungi pengembang
            </a>
          </Button>
        </CardContent>
      </Card>

      {CHANGELOG_ENTRIES.length > 0 && (
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="size-4" aria-hidden="true" />
                Catatan Rilis &amp; Perbaikan
              </CardTitle>
              <CardDescription>
                Riwayat fitur baru, perbaikan, dan penyempurnaan di setiap versi.
              </CardDescription>
            </div>
            <Button asChild size="sm" variant="outline" className="w-fit shrink-0">
              <a
                href="https://github.com/bozid95/simschool-id/releases"
                target="_blank"
                rel="noopener"
              >
                Lihat di GitHub
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col divide-y">
            {visibleEntries.map((entry) => {
              const isCurrent = entry.version === __APP_VERSION__;
              const isOpen = openVersions.has(entry.version);
              return (
                <section key={entry.version} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleVersion(entry.version)}
                    className="flex w-full items-center justify-between gap-2 rounded-md py-1.5 text-left transition-colors hover:text-primary"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold">v{entry.version}</span>
                      {entry.date && (
                        <span className="text-xs text-muted-foreground">{entry.date}</span>
                      )}
                      {isCurrent && (
                        <Badge
                          variant="outline"
                          className="border-primary/25 bg-primary/10 text-xs text-primary"
                        >
                          Versi terpasang
                        </Badge>
                      )}
                    </div>
                    <ChevronDown
                      className={cn(
                        'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
                        isOpen && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="mt-2 flex flex-col gap-3 pb-1">
                      {entry.sections.map((section) => (
                        <div key={section.title}>
                          <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            {section.title}
                          </div>
                          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted-foreground">
                            {section.items.map((item, idx) => (
                              <li key={idx}>{renderInlineMarkdown(item)}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
            {CHANGELOG_ENTRIES.length > 5 && (
              <div className="pt-2">
                <PaginationBar
                  page={page}
                  pageSize={pageSize}
                  total={CHANGELOG_ENTRIES.length}
                  onPageChange={setPage}
                  onPageSizeChange={(next) => {
                    setPageSize(next);
                    setPage(1);
                  }}
                  pageSizeOptions={[5, 10, 20]}
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
