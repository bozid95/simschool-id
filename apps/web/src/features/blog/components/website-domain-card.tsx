import { ArrowRight, CheckCircle2, Clock, ExternalLink, Globe } from 'lucide-react';
import { Link } from 'react-router';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/features/auth/use-me';

import { useWebsiteDomain, type SchoolDomainStatus } from '../use-website-domain';

function StatusBadge({ status }: { status: SchoolDomainStatus }) {
  if (status === 'ACTIVE') {
    return (
      <Badge variant="outline" className="border-emerald-300 text-emerald-700">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        Domain kustom aktif
      </Badge>
    );
  }
  if (status === 'NONE') {
    return (
      <Badge variant="secondary" className="text-xs">
        Alamat bawaan
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="border-amber-300 text-amber-700">
      <Clock className="size-3" aria-hidden="true" />
      Menunggu verifikasi DNS
    </Badge>
  );
}

export function WebsiteDomainSection({ enabled = true }: { schoolName?: string; enabled?: boolean }) {
  const { data: me } = useMe();
  const { data, isLoading, error } = useWebsiteDomain(enabled);

  if (!enabled) return null;
  if (isLoading) return <Skeleton className="h-44 w-full rounded-xl" />;
  if (error || !data) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error?.message ?? 'Gagal memuat informasi domain.'}</AlertDescription>
      </Alert>
    );
  }

  const active = data.status === 'ACTIVE' && !!data.customDomain;
  const fallbackUrl = data.slug ? `https://${data.appDomain}/site/${data.slug}` : null;
  const primaryUrl = active ? `https://${data.customDomain}` : fallbackUrl;
  const schoolId = me?.school.id;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          <Globe className="size-4" aria-hidden="true" />
          Domain Website Sekolah
          <StatusBadge status={data.status} />
        </CardTitle>
        <CardDescription>
          Pengaturan, pengecekan DNS, dan aktivasi domain kustom untuk setiap unit sekolah dikelola
          secara terpusat di Panel Pengelola.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="rounded-xl border bg-muted/30 p-4 text-sm">
          <div className="text-xs text-muted-foreground">Alamat website saat ini</div>
          {primaryUrl ? (
            <a
              href={primaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-semibold break-all text-primary hover:underline"
            >
              {primaryUrl}
              <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">Alamat website belum diatur.</p>
          )}
          {data.customDomain && !active && (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
              Domain <code className="font-mono">{data.customDomain}</code> sudah dicatat, namun
              belum diverifikasi di Panel Pengelola.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {me?.isPlatformAdmin
              ? 'Ingin menghubungkan domain sendiri (mis. smkn1.sch.id) atau cek DNS?'
              : 'Hubungi admin sekolah atau pengelola yayasan untuk mengatur domain kustom.'}
          </p>
          {me?.isPlatformAdmin && schoolId && (
            <Button asChild size="sm">
              <Link to={`/platform/schools/${schoolId}`}>
                Atur Domain di Panel Pengelola
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
