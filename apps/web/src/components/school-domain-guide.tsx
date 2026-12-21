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

type GuideProps = {
  domain: string | null;
  appDomain: string;
  appDomainIps: string[];
  schoolName: string;
  audience?: 'platform' | 'school';
};

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-7 shrink-0"
      aria-label={`Salin ${label}`}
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
  );
}

function Value({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <code className="break-all">{children}</code>
      <CopyButton value={children} label={children} />
    </span>
  );
}

function Section({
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

const FLOW = [
  {
    title: 'Simpan domain',
    text: 'Isi domain sekolah di kartu atas (mis. smp.yayasan.sch.id), lalu klik Simpan.',
  },
  {
    title: 'Arahkan DNS',
    text: 'Buat rekaman CNAME atau A record di pengelola DNS domain menuju server ini.',
  },
  {
    title: 'Verifikasi & Aktifkan',
    text: 'Klik Cek DNS & Aktifkan. Sertifikat HTTPS terbit otomatis oleh server.',
  },
] as const;

export function SchoolDomainGuide({
  domain,
  appDomain,
  appDomainIps,
  schoolName,
  audience = 'platform',
}: GuideProps) {
  const isPlatform = audience === 'platform';
  const example = domain ?? 'www.namasekolahanda.sch.id';
  const bare = example.replace(/^www\./, '');
  const isWww = example.startsWith('www.');
  const ip = appDomainIps[0] ?? null;
  const ipText = ip ?? `IP server ${appDomain}`;

  const message = [
    `Halo, untuk memasang website ${schoolName} di domain ${example}, mohon tambahkan rekaman DNS berikut di pengelola domain:`,
    '',
    `Tipe: CNAME`,
    `Nama/Host: ${isWww ? 'www' : example}`,
    `Nilai/Target: ${appDomain}`,
    ...(isWww && ip
      ? [
          '',
          `Agar ${bare} (tanpa www) juga bisa dibuka, tambahkan:`,
          `Tipe: A`,
          `Nama/Host: @`,
          `Nilai: ${ip}`,
        ]
      : []),
    '',
    'Bila memakai Cloudflare, matikan proxy (pilih "DNS only"/awan abu-abu).',
    'Kabari kami setelah selesai. Terima kasih.',
  ].join('\n');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {isPlatform ? 'Petunjuk Domain Kustom' : 'Petunjuk lengkap & bila ada masalah'}
        </CardTitle>
        <CardDescription>
          {isPlatform
            ? 'Langkah lengkap dari menyiapkan domain sampai website aktif dengan HTTPS.'
            : 'Untuk orang yang mengurus domain sekolah: rincian pengaturan DNS dan solusi masalah umum.'}
          {domain ? '' : ' Contoh di bawah memakai www.namasekolahanda.sch.id.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {isPlatform && (
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {FLOW.map((step, i) => (
              <li key={step.title} className="flex gap-3 rounded-lg bg-muted/40 p-3 lg:flex-col">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{step.title}</span>
                  <span className="text-xs text-muted-foreground">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
        )}

        <Section title="1. Rekaman DNS yang harus dibuat" defaultOpen={isPlatform}>
          <p>
            Buka pengelola DNS tempat domain sekolah terdaftar (registrar, cPanel, atau Cloudflare),
            lalu tambahkan rekaman berikut:
          </p>
          <div className="rounded-md border bg-background text-xs max-md:border-0 max-md:bg-transparent">
            <Table className="table-cards text-xs">
              <TableHeader>
                <TableRow className="text-left hover:bg-transparent">
                  <TableHead className="px-3 py-2 font-medium">Untuk</TableHead>
                  <TableHead className="px-3 py-2 font-medium">Tipe</TableHead>
                  <TableHead className="px-3 py-2 font-medium">Nama/Host</TableHead>
                  <TableHead className="px-3 py-2 font-medium">Nilai/Target</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-foreground">
                <TableRow className="hover:bg-transparent">
                  <TableCell className="px-3 py-2 whitespace-normal">
                    {isWww ? example : `${example} (bila berupa subdomain)`}
                  </TableCell>
                  <TableCell className="px-3 py-2 font-mono">CNAME</TableCell>
                  <TableCell className="px-3 py-2 whitespace-normal">
                    <Value>{isWww ? 'www' : example}</Value>
                  </TableCell>
                  <TableCell className="px-3 py-2 whitespace-normal">
                    <Value>{appDomain}</Value>
                  </TableCell>
                </TableRow>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="px-3 py-2 whitespace-normal">
                    {isWww
                      ? `${bare} (tanpa www)`
                      : `${example} (bila domain utama, tanpa subdomain)`}
                  </TableCell>
                  <TableCell className="px-3 py-2 font-mono">A</TableCell>
                  <TableCell className="px-3 py-2 whitespace-normal">
                    <Value>@</Value>
                  </TableCell>
                  <TableCell className="px-3 py-2 whitespace-normal">
                    {ip ? <Value>{ip}</Value> : ipText}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>
              Disarankan memakai <strong>www</strong> + CNAME: bila IP server pindah, sekolah tidak
              perlu mengubah apa pun.
            </li>
            <li>
              Domain tanpa www (<code>{bare}</code>) tidak bisa diberi CNAME di kebanyakan pengelola
              DNS, jadi pakai A record. Bila ingin keduanya bisa dibuka, simpan salah satu sebagai
              domain utama di sini; yang lain cukup diarahkan (redirect) oleh pengelola domain.
            </li>
            <li>
              Hapus rekaman lama dengan nama yang sama (mis. A/CNAME bawaan hosting lama) agar tidak
              bentrok.
            </li>
            <li>
              <strong>Cloudflare:</strong> ubah ikon awan menjadi abu-abu (<em>DNS only</em>). Proxy
              oranye membuat sertifikat HTTPS gagal terbit.
            </li>
            <li>TTL biarkan otomatis/bawaan.</li>
          </ul>
        </Section>

        {isPlatform && (
          <Section title="2. Sertifikat HTTPS (SSL) otomatis">
            <p>
              Jika server dipasang menggunakan installer resmi SIMSchool, sertifikat HTTPS untuk{' '}
              <Value>{example}</Value> <strong>terbit otomatis</strong> begitu domain disimpan di
              atas dan DNS sudah mengarah ke server — tidak perlu mengubah konfigurasi di VPS.
            </p>
            <p>
              Jika Anda memakai reverse proxy eksternal (misalnya Dokploy, Nginx Proxy Manager, atau
              Cloudflare Tunnel), tambahkan juga domain <Value>{example}</Value> ke layanan{' '}
              <code>web</code> di panel reverse proxy tersebut.
            </p>
          </Section>
        )}

        <Section title={isPlatform ? '3. Cek DNS & aktifkan' : '2. Cek DNS & aktivasi'}>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>Perubahan DNS biasanya terlihat dalam 5–30 menit (maksimal 24 jam).</li>
            <li>
              Klik <strong>Cek DNS &amp; Aktifkan</strong> di kartu di atas. Bila DNS sudah cocok,
              status berubah menjadi <strong>Aktif</strong> dan website langsung bisa dibuka di
              domain sekolah.
            </li>
            <li>
              Setelah aktif, alamat bawaan <code>{appDomain}/site/…</code> otomatis dialihkan ke
              domain sekolah. Login dashboard dan Portal Siswa tetap diakses melalui{' '}
              <code>{appDomain}</code>.
            </li>
          </ul>
        </Section>

        <Section title="Jika ada masalah">
          <dl className="flex flex-col gap-2">
            <div>
              <dt className="font-medium text-foreground">“DNS belum ditemukan”</dt>
              <dd>
                Rekaman DNS belum dibuat atau belum menyebar. Periksa kembali ejaan nama host,
                tunggu beberapa menit, lalu klik cek lagi.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">“Belum mengarah ke {appDomain}”</dt>
              <dd>
                DNS masih mengarah ke hosting lama atau proxy Cloudflare aktif. Ubah rekaman DNS
                sesuai tabel di atas dan pastikan status Cloudflare adalah <em>DNS only</em>.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">
                Status Aktif tapi browser menampilkan “tidak aman”
              </dt>
              <dd>
                Sertifikat HTTPS sedang diterbitkan otomatis oleh server. Tunggu 1–2 menit lalu muat
                ulang browser. Jika memakai Dokploy/reverse proxy luar, pastikan domain sudah
                ditambahkan di panel reverse proxy.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">Website menampilkan halaman 404</dt>
              <dd>
                Pastikan status domain sudah <strong>Aktif</strong>, modul Website Sekolah menyala,
                dan unit sekolah tidak sedang ditangguhkan.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-foreground">Ingin berhenti memakai domain kustom</dt>
              <dd>
                Klik <strong>Lepas Domain</strong> di kartu atas lalu hapus rekaman DNS di pengelola
                domain Anda. Website akan otomatis kembali ke alamat bawaan <code>/site</code>.
              </dd>
            </div>
          </dl>
        </Section>

        {isPlatform && (
          <Section title="Pesan siap kirim ke operator sekolah">
            <pre className="whitespace-pre-wrap rounded-md border bg-background p-3 font-sans text-xs text-foreground">
              {message}
            </pre>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void navigator.clipboard.writeText(message).then(
                    () => toast.success('Pesan disalin'),
                    () => toast.error('Gagal menyalin'),
                  );
                }}
              >
                <Copy className="size-4" aria-hidden="true" />
                Salin Pesan
              </Button>
            </div>
          </Section>
        )}
      </CardContent>
    </Card>
  );
}
