import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  CalendarCheck2,
  ChevronRight,
  GraduationCap,
  Megaphone,
  PiggyBank,
  Pin,
  Receipt,
} from 'lucide-react';
import { Link } from 'react-router';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

import { formatIsoDate, getHourInAppTimeZone } from '@/lib/format';

import { formatRupiah, getPortalDashboard, portalKeys } from '../api';
import { serviceNav } from '../components/portal-nav';
import { PortalServices } from '../components/portal-services';
import { softCard } from '../styles';

const heroChip = 'rounded-full bg-white/15 px-2.5 py-0.5 text-white/90 ring-1 ring-white/20';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'S';
}

function greeting(): string {
  const h = getHourInAppTimeZone();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export function Component() {
  const q = useQuery({
    queryKey: portalKeys.dashboard,
    queryFn: getPortalDashboard,
  });

  if (q.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (q.error || !q.data) {
    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertDescription>{q.error?.message ?? 'Gagal memuat beranda'}</AlertDescription>
      </Alert>
    );
  }

  const { profile, financeSummary, attendanceSummary, savingsSummary, announcements } = q.data;
  const schoolSlug = profile.school.slug;
  const pct = attendanceSummary?.percentPresent ?? null;
  const hasDebt = (financeSummary?.unpaidCount ?? 0) > 0;
  const showNews = profile.modules.includes('blog');
  const services = serviceNav(profile.modules);

  const quickStats = [
    financeSummary
      ? {
          to: '/portal/finance',
          label: 'Tagihan SPP',
          value: hasDebt ? formatRupiah(financeSummary.totalUnpaid) : 'Lunas',
          sub: hasDebt ? `${financeSummary.unpaidCount} tagihan` : 'Aman',
          icon: Receipt,
          alert: hasDebt,
        }
      : null,
    attendanceSummary
      ? {
          to: '/portal/attendance',
          label: 'Kehadiran',
          value: pct !== null ? `${pct}%` : '—',
          sub: `${attendanceSummary.PRESENT + attendanceSummary.LATE} hadir`,
          icon: CalendarCheck2,
          alert: false,
        }
      : null,
    savingsSummary
      ? {
          to: '/portal/savings',
          label: 'Tabungan',
          value: formatRupiah(savingsSummary.balance),
          sub: savingsSummary.status === 'ACTIVE' ? 'Aktif' : 'Ditutup',
          icon: PiggyBank,
          alert: false,
        }
      : null,
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <div className="flex flex-col gap-4">
      <section className="relative overflow-hidden rounded-2xl border border-primary/40 bg-linear-to-br from-primary via-primary to-primary/85 p-4 text-primary-foreground shadow-sm">
        <GraduationCap
          className="pointer-events-none absolute -top-2 -right-4 size-28 text-white/10"
          aria-hidden="true"
        />
        <Link to="/portal/profile" className="relative flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-base font-bold ring-1 ring-white/25">
            {getInitials(profile.student.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-white/80">{greeting()},</p>
            <h1 className="truncate text-base leading-tight font-bold tracking-tight">
              {profile.student.name}
            </h1>
            <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
              <span className={heroChip}>
                {profile.student.nisn
                  ? `NISN ${profile.student.nisn}`
                  : `NIS ${profile.student.nis}`}
              </span>
              {profile.activeClass && (
                <span className={heroChip}>TA {profile.activeClass.academicYear}</span>
              )}
            </div>
          </div>
          <ChevronRight className="size-4 shrink-0 text-white/70" aria-hidden="true" />
        </Link>

        {quickStats.length > 0 && (
          <div
            className="relative mt-4 grid gap-2 rounded-xl bg-white/12 p-2 backdrop-blur-xs ring-1 ring-white/15"
            style={{ gridTemplateColumns: `repeat(${quickStats.length}, minmax(0, 1fr))` }}
          >
            {quickStats.map((stat) => (
              <Link
                key={stat.to}
                to={stat.to}
                className="flex min-w-0 flex-col rounded-lg px-2 py-1.5 transition-colors hover:bg-white/10 active:bg-white/15"
              >
                <span className="flex items-center gap-1 text-[10px] font-medium text-white/80">
                  <stat.icon className="size-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{stat.label}</span>
                </span>
                <span className="mt-0.5 truncate text-xs font-bold tracking-tight text-white tabular-nums">
                  {stat.value}
                </span>
                <span
                  className={`truncate text-[10px] ${
                    stat.alert ? 'font-semibold text-amber-200' : 'text-white/75'
                  }`}
                >
                  {stat.sub}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <PortalServices items={services} modules={profile.modules} />

      {showNews && (
        <section className="flex flex-col gap-2.5" aria-labelledby="announcements-heading">
          <div className="flex items-center justify-between px-1">
            <h2
              id="announcements-heading"
              className="flex items-center gap-2 text-sm font-semibold text-foreground/90"
            >
              <Megaphone className="size-4 text-primary/80" aria-hidden="true" />
              Pengumuman Sekolah
            </h2>
            {schoolSlug && (
              <Link
                to={`/site/${schoolSlug}/blog`}
                className="text-xs font-medium text-primary/90 hover:underline"
              >
                Lihat semua
              </Link>
            )}
          </div>

          {announcements.length === 0 ? (
            <Card size="sm" className={`${softCard} items-center py-8 text-center`}>
              <Megaphone className="size-6 text-muted-foreground/40" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Belum ada pengumuman terbaru.</p>
            </Card>
          ) : (
            <Card size="sm" className={`${softCard} gap-0 py-0`}>
              <ul className="divide-y divide-border/50">
                {announcements.map((post) => {
                  const content = (
                    <div className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/40">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {post.isPinned && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-2xs font-medium text-amber-700">
                              <Pin className="size-2.5" aria-hidden="true" />
                              Penting
                            </span>
                          )}
                          {post.categoryName && (
                            <span className="font-medium text-primary/90">{post.categoryName}</span>
                          )}
                          {post.publishedAt && (
                            <span className="text-muted-foreground">
                              · {formatIsoDate(post.publishedAt)}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 line-clamp-2 text-sm leading-snug font-medium">
                          {post.title}
                        </div>
                        {post.excerpt && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                            {post.excerpt}
                          </p>
                        )}
                      </div>
                      <ChevronRight
                        className="mt-1 size-4 shrink-0 text-muted-foreground/60"
                        aria-hidden="true"
                      />
                    </div>
                  );

                  return (
                    <li key={post.id}>
                      {schoolSlug ? (
                        <Link to={`/site/${schoolSlug}/blog/${post.slug}`}>{content}</Link>
                      ) : (
                        content
                      )}
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </section>
      )}
    </div>
  );
}
