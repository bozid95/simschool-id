import { Check, ChevronDown, Copy } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function CopyChip({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-1">
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs break-all text-foreground">
        {value}
      </code>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 shrink-0"
        aria-label={`Salin ${value}`}
        onClick={() => {
          void navigator.clipboard.writeText(value).then(
            () => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            },
            () => toast.error('Gagal menyalin'),
          );
        }}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
      </Button>
    </span>
  );
}

function GuideSection({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group rounded-lg border" open={defaultOpen}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
        {children}
      </div>
    </details>
  );
}

export function InstitutionDomainGuide({
  customDomain,
  appDomain,
  appDomainIps,
}: {
  customDomain: string;
  appDomain: string;
  appDomainIps: string[];
}) {
  const example = customDomain.trim() || 'yayasan.sch.id';
  const isSubdomain =
    example.split('.').length >= 3 && !example.endsWith('.sch.id')
      ? true
      : example.startsWith('www.') || example.startsWith('portal.');
  const hostName = isSubdomain ? example.split('.')[0] : '@';
  const ip = appDomainIps[0] ?? null;

  const steps = [
    {
      title: 'Isi profil & simpan',
      text: 'Lengkapi nama lembaga, deskripsi, dan (jika perlu) domain kustom di atas lalu klik Simpan.',
    },
    {
      title: 'Arahkan DNS',
      text: 'Buat rekaman CNAME atau A record di pengelola DNS domain lembaga menuju server ini.',
    },
    {
      title: 'HTTPS otomatis aktif',
      text: 'Buka domain lembaga di browser. Server menerbitkan sertifikat SSL secara otomatis.',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Panduan Penggunaan &amp; Domain Halaman Lembaga</CardTitle>
        <CardDescription>
          Ikuti panduan berikut jika lembaga Anda ingin memakai domain tersendiri (tanpa mengganggu
          website sekolah utama).
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {steps.map((step, idx) => (
            <li key={step.title} className="rounded-xl border bg-muted/25 p-3.5 text-sm">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {idx + 1}
                </span>
                {step.title}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>

        <GuideSection title="1. Pilihan cara menampilkan Halaman Lembaga" defaultOpen>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            <li>
              <strong>Pakai alamat bawaan (/lembaga):</strong> Langsung aktif tanpa atur DNS apa pun
              di <CopyChip value={`https://${appDomain}/lembaga`} />.
            </li>
            <li>
              <strong>
                Pakai domain kustom khusus lembaga (Disarankan untuk sekolah + yayasan):
              </strong>{' '}
              Website sekolah pertama tetap di <code>{appDomain}</code>, sedangkan Halaman Lembaga
              tampil di domain sendiri (mis. <code>yayasan.or.id</code> atau{' '}
              <code>portal.yayasan.sch.id</code>).
            </li>
            <li>
              <strong>Jadikan beranda utama (/):</strong> Centang opsi beranda utama hanya jika
              domain utama server (<code>{appDomain}</code>) sejak awal memang domain milik lembaga
              induk.
            </li>
          </ul>
        </GuideSection>

        <GuideSection title="2. Pengaturan DNS untuk domain kustom lembaga">
          <p>
            Masuk ke pengelola DNS domain Anda (Cloudflare, Niagahoster, Rumahweb, PANDI, dll.) lalu
            tambahkan salah satu rekaman berikut untuk <strong>{example}</strong>:
          </p>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Nama / Host</TableHead>
                  <TableHead>Nilai / Target</TableHead>
                  <TableHead>Keterangan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-mono text-xs font-semibold">CNAME</TableCell>
                  <TableCell>
                    <CopyChip value={hostName === '@' ? 'www' : hostName} />
                  </TableCell>
                  <TableCell>
                    <CopyChip value={appDomain} />
                  </TableCell>
                  <TableCell className="text-xs">
                    Disarankan untuk subdomain (mis. <code>www</code> / <code>portal</code>)
                  </TableCell>
                </TableRow>
                {ip && (
                  <TableRow>
                    <TableCell className="font-mono text-xs font-semibold">A</TableCell>
                    <TableCell>
                      <CopyChip value="@" />
                    </TableCell>
                    <TableCell>
                      <CopyChip value={ip} />
                    </TableCell>
                    <TableCell className="text-xs">
                      Untuk domain utama tanpa <code>www</code>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-xs">
            <li>
              <strong>Cloudflare:</strong> ubah status proxy menjadi <em>DNS only</em> (awan
              abu-abu) agar sertifikat HTTPS dapat terbit otomatis.
            </li>
            <li>
              <strong>Reverse proxy luar (Dokploy / Nginx Proxy Manager):</strong> tambahkan juga
              domain <code>{example}</code> mengarah ke layanan <code>web</code> (port 80).
            </li>
          </ul>
        </GuideSection>

        <GuideSection title="3. Jika ada kendala">
          <dl className="flex flex-col gap-2 text-xs leading-relaxed">
            <div>
              <dt className="font-semibold text-foreground">
                Browser menampilkan peringatan “tidak aman” saat pertama dibuka
              </dt>
              <dd>
                Sertifikat HTTPS sedang diterbitkan otomatis oleh server (biasanya 10–60 detik).
                Tunggu sebentar lalu muat ulang halaman.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">
                Domain lembaga masih menampilkan website sekolah pertama
              </dt>
              <dd>
                Pastikan kolom <strong>Domain Kustom Halaman Lembaga</strong> di atas sudah diisi
                dengan ejaan yang tepat (tanpa <code>https://</code>) dan sudah diklik{' '}
                <strong>Simpan Pengaturan</strong>.
              </dd>
            </div>
          </dl>
        </GuideSection>
      </CardContent>
    </Card>
  );
}
