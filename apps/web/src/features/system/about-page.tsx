import { ExternalLink, Globe, Mail, Puzzle } from 'lucide-react';

import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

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

export function Component() {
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
    </div>
  );
}
