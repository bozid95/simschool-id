import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Building2, GraduationCap, Layers, Plus } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/stat-card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

import { CreateSchoolDialog } from '../components/create-school-dialog';
import { SchoolMapCard } from '../components/school-map-card';
import { type PlatformAnalytics, type PlatformOverview } from '../types';

export function Component() {
  const [createOpen, setCreateOpen] = useState(false);
  const [createKey, setCreateKey] = useState(0);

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

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ringkasan"
        description="Pantau seluruh unit sekolah, siswa aktif, dan sebaran lokasi dalam satu server."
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Unit Sekolah"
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
          title="Siswa Aktif (Lintas Unit)"
          value={loading ? '...' : data.usage.activeStudents.toLocaleString('id-ID')}
          subtitle={data ? `${data.usage.activeSchools7d} sekolah aktif minggu ini` : undefined}
          icon={GraduationCap}
          color="violet"
        />
        <StatCard
          title="Modul Aktif di Sekolah"
          value={loading ? '...' : overview.enabledModules.toLocaleString('id-ID')}
          subtitle="Total modul yang diaktifkan lintas unit"
          icon={Layers}
          color="emerald"
          to="/platform/schools"
        />
      </div>

      <SchoolMapCard />

      <CreateSchoolDialog key={createKey} createOpen={createOpen} setCreateOpen={setCreateOpen} />
    </div>
  );
}
