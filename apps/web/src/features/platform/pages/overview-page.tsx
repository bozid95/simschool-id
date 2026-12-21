import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Building2, GraduationCap, Plus, Users, Wallet } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/stat-card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { formatRupiah } from '@/lib/format';
import { getInstitutionOption } from '@/lib/institution';

import { CreateSchoolDialog } from '../components/create-school-dialog';
import { SchoolMapCard } from '../components/school-map-card';
import { SchoolSummaryCard } from '../components/school-summary-card';
import { type PlatformOverview } from '../types';

function formatLevelBreakdown(overview: PlatformOverview): string {
  const parts = overview.schoolsByLevel.map(
    (item) => `${item.count} ${getInstitutionOption(item.institutionType).label}`,
  );
  if (overview.suspendedSchools > 0) {
    parts.push(`${overview.suspendedSchools} ditangguhkan`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Belum ada unit terdaftar';
}

function formatTeacherRatio(students: number, teachers: number): string {
  if (teachers <= 0) return 'Belum ada data guru';
  const ratio = Math.round(students / teachers);
  return `Rasio 1 : ${ratio} siswa`;
}

export function Component() {
  const [createOpen, setCreateOpen] = useState(false);
  const [createKey, setCreateKey] = useState(0);

  const overviewQuery = useQuery({
    queryKey: ['platform', 'overview'],
    queryFn: () => api.get<PlatformOverview>('/platform/overview'),
  });

  const overview = overviewQuery.data;
  const error = overviewQuery.error;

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
            }}
          >
            Coba lagi
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const loading = !overview;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ringkasan"
        description="Pantau seluruh unit sekolah, siswa, guru, keuangan, dan sebaran lokasi dalam satu panel."
        actions={
          <Button
            type="button"
            onClick={() => {
              setCreateKey((k) => k + 1);
              setCreateOpen(true);
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Tambah Sekolah
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Unit Sekolah"
          value={loading ? '...' : overview.totalSchools.toLocaleString('id-ID')}
          subtitle={overview ? formatLevelBreakdown(overview) : undefined}
          icon={Building2}
          color="blue"
          to="/platform/schools"
        />
        <StatCard
          title="Siswa Aktif"
          value={loading ? '...' : overview.activeStudents.toLocaleString('id-ID')}
          subtitle={
            overview
              ? `${overview.activeClassrooms.toLocaleString('id-ID')} rombel aktif lintas unit`
              : undefined
          }
          icon={GraduationCap}
          color="violet"
        />
        <StatCard
          title="Guru & Tendik"
          value={loading ? '...' : overview.activeTeachers.toLocaleString('id-ID')}
          subtitle={
            overview
              ? formatTeacherRatio(overview.activeStudents, overview.activeTeachers)
              : undefined
          }
          icon={Users}
          color="cyan"
        />
        <StatCard
          title="Pemasukan Bulan Ini"
          value={loading ? '...' : formatRupiah(overview.monthIncome)}
          subtitle={
            overview
              ? overview.unpaidAmount > 0
                ? `Belum lunas ${formatRupiah(overview.unpaidAmount)}`
                : 'Tidak ada tagihan tertunggak'
              : undefined
          }
          icon={Wallet}
          color="emerald"
        />
      </div>

      <SchoolSummaryCard schools={overview?.schools ?? []} loading={loading} />

      <SchoolMapCard />

      <CreateSchoolDialog key={createKey} createOpen={createOpen} setCreateOpen={setCreateOpen} />
    </div>
  );
}
