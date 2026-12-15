import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertCircle,
  Building2,
  CalendarClock,
  GraduationCap,
  Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/stat-card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateId } from '@/features/core/types';
import { api } from '@/lib/api';
import { formatRupiah } from '@/lib/format';
import { getInstitutionOption } from '@/lib/institution';

import { SchoolMapCard } from '../components/school-map-card';
import {
  formatLastActive,
  formatMonthShort,
  PLATFORM_MODULE_LABELS,
  type PlatformAnalytics,
  type PlatformOverview,
} from '../types';

const compactIdr = new Intl.NumberFormat('id-ID', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function BarList({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Belum ada data.</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.label} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate">{item.label}</span>
            <span className="font-semibold tabular-nums">{item.value.toLocaleString('id-ID')}</span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div
              className="h-2 rounded-full bg-primary"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function ListCard({
  title,
  description,
  empty,
  children,
}: {
  title: string;
  description: string;
  empty: string;
  children: ReactNode[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {children.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
        ) : (
          <ul className="flex flex-col divide-y">{children}</ul>
        )}
      </CardContent>
    </Card>
  );
}

export function Component() {
  const overviewQuery = useQuery({
    queryKey: ['platform', 'overview'],
    queryFn: () => api.get<PlatformOverview>('/platform/overview'),
  });
  const analyticsQuery = useQuery({
    queryKey: ['platform', 'analytics'],
    queryFn: () => api.get<PlatformAnalytics>('/platform/analytics'),
  });

  const overview = overviewQuery.data;
  const data = analyticsQuery.data;
  const error = overviewQuery.error ?? analyticsQuery.error;

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertDescription className="flex flex-wrap items-center gap-3">
          {error.message}
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              void overviewQuery.refetch();
              void analyticsQuery.refetch();
            }}
          >
            Coba lagi
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const loading = !overview || !data;
  const revenueData = (data?.revenueByMonth ?? []).map((r) => ({
    month: formatMonthShort(r.month),
    amount: Number(r.amount),
  }));
  const schoolsData = (data?.newSchoolsByMonth ?? []).map((r) => ({
    month: formatMonthShort(r.month),
    count: r.count,
  }));
  const revenue12m = revenueData.reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ringkasan & Analitik"
        description="Kondisi bisnis dan pemakaian seluruh sekolah dalam satu layar."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Sekolah"
          value={loading ? '...' : overview.totalSchools.toLocaleString('id-ID')}
          subtitle={
            data
              ? `${data.usage.activeSchools30d} aktif dalam 30 hari terakhir${data.usage.suspendedSchools ? ` · ${data.usage.suspendedSchools} ditangguhkan` : ''}`
              : undefined
          }
          icon={Building2}
          color="blue"
          to="/platform/schools"
        />
        <StatCard
          title="Siswa Aktif (semua sekolah)"
          value={loading ? '...' : data.usage.activeStudents.toLocaleString('id-ID')}
          subtitle={data ? `${data.usage.activeSchools7d} sekolah aktif minggu ini` : undefined}
          icon={GraduationCap}
          color="violet"
        />
        <StatCard
          title="Pendapatan 12 Bulan"
          value={loading ? '...' : formatRupiah(revenue12m)}
          subtitle={
            overview
              ? `Total sepanjang masa ${formatRupiah(overview.totalRevenueAmount)}`
              : undefined
          }
          icon={Wallet}
          color="emerald"
        />
        <StatCard
          title="Tagihan Belum Lunas"
          value={loading ? '...' : formatRupiah(overview.unpaidInvoicesAmount)}
          subtitle={
            overview ? `${overview.unpaidInvoicesCount} invoice menunggu pembayaran` : undefined
          }
          icon={AlertCircle}
          color="amber"
          to="/platform/invoices"
        />
      </div>

      <SchoolMapCard />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard title="Pendapatan Langganan" description="Pembayaran sah per bulan (WIB)">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      width={48}
                      tickFormatter={(v: number) => compactIdr.format(v)}
                    />
                    <Tooltip formatter={(value) => [formatRupiah(Number(value)), 'Pendapatan']} />
                    <Bar dataKey="amount" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
            <ChartCard title="Sekolah Baru" description="Jumlah sekolah yang mendaftar per bulan">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={schoolsData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={32} />
                    <Tooltip formatter={(value) => [`${String(value)} sekolah`, 'Baru']} />
                    <Bar dataKey="count" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard
              title="Modul Paling Banyak Dipakai"
              description="Jumlah sekolah dengan langganan aktif per modul"
            >
              <BarList
                items={data.moduleAdoption.map((m) => ({
                  label: PLATFORM_MODULE_LABELS[m.moduleKey] ?? m.moduleKey,
                  value: m.activeSchools,
                }))}
              />
            </ChartCard>
            <ChartCard
              title="Sebaran Jenjang"
              description="Jumlah sekolah per jenis satuan pendidikan"
            >
              <BarList
                items={data.schoolsByLevel.map((l) => ({
                  label: `${getInstitutionOption(l.institutionType).label} — ${getInstitutionOption(l.institutionType).description}`,
                  value: l.count,
                }))}
              />
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ListCard
              title="Langganan Segera Berakhir"
              description="Berakhir dalam 30 hari — hubungi untuk perpanjangan"
              empty="Tidak ada langganan yang segera berakhir."
            >
              {data.expiringSubscriptions.map((s) => (
                <li key={`${s.schoolId}-${s.moduleKey}`} className="flex items-center gap-3 py-2.5">
                  <CalendarClock className="size-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/platform/schools/${s.schoolId}`}
                      className="block truncate text-sm font-medium hover:underline"
                    >
                      {s.schoolName}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {PLATFORM_MODULE_LABELS[s.moduleKey] ?? s.moduleKey}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-medium tabular-nums">
                    {formatDateId(s.endsAt.slice(0, 10))}
                  </span>
                </li>
              ))}
            </ListCard>
            <ListCard
              title="Tagihan Lewat Jatuh Tempo"
              description="Belum lunas setelah tanggal jatuh tempo"
              empty="Tidak ada tagihan yang lewat jatuh tempo."
            >
              {data.overdueInvoices.map((inv) => (
                <li key={inv.id} className="flex items-center gap-3 py-2.5">
                  <AlertCircle className="size-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/platform/schools/${inv.schoolId}`}
                      className="block truncate text-sm font-medium hover:underline"
                    >
                      {inv.schoolName}
                    </Link>
                    <div className="font-mono text-xs text-muted-foreground">
                      {inv.number} · jatuh tempo {formatDateId(inv.dueDate)}
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">
                    {formatRupiah(inv.outstanding)}
                  </span>
                </li>
              ))}
            </ListCard>
            <ListCard
              title="Sekolah Kurang Aktif"
              description="Tidak ada aktivitas ≥ 14 hari — perlu pendampingan?"
              empty="Semua sekolah aktif dalam 14 hari terakhir."
            >
              {data.inactiveSchools.map((s) => (
                <li key={s.schoolId} className="flex items-center gap-3 py-2.5">
                  <Activity className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <Link
                    to={`/platform/schools/${s.schoolId}`}
                    className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
                  >
                    {s.schoolName}
                  </Link>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatLastActive(s.lastActiveAt)}
                  </span>
                </li>
              ))}
            </ListCard>
          </div>
        </>
      )}
    </div>
  );
}
