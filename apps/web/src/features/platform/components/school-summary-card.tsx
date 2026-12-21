import { ArrowRight, Building2 } from 'lucide-react';
import { Link } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useMySchools, useSwitchSchool } from '@/features/auth/use-switch-school';
import { formatRupiah } from '@/lib/format';
import { getInstitutionOption } from '@/lib/institution';

import { type PlatformOverviewSchoolSummary } from '../types';

interface SchoolSummaryCardProps {
  schools: PlatformOverviewSchoolSummary[];
  loading?: boolean;
}

export function SchoolSummaryCard({ schools, loading }: SchoolSummaryCardProps) {
  const { data: mySchools } = useMySchools();
  const switchSchool = useSwitchSchool();

  const switchableIds = new Set((mySchools ?? []).map((s) => s.id));

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="size-4 text-muted-foreground" aria-hidden="true" />
            Ringkasan per Unit Sekolah
          </CardTitle>
          <CardDescription>
            Perbandingan jumlah siswa, guru, rombel, serta pemasukan dan tunggakan tiap sekolah.
          </CardDescription>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/platform/schools">Kelola Semua</Link>
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : schools.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Belum ada unit sekolah terdaftar.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unit Sekolah</TableHead>
                  <TableHead className="text-right">Siswa</TableHead>
                  <TableHead className="text-right">Guru</TableHead>
                  <TableHead className="text-right">Rombel</TableHead>
                  <TableHead className="text-right">Pemasukan Bulan Ini</TableHead>
                  <TableHead className="text-right">Belum Lunas</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schools.map((school) => {
                  const opt = getInstitutionOption(school.institutionType);
                  const canSwitch = switchableIds.has(school.id);
                  return (
                    <TableRow key={school.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/platform/schools/${school.id}`}
                            className="font-medium hover:underline"
                          >
                            {school.name}
                          </Link>
                          <Badge variant="secondary" className="text-[11px] font-medium">
                            {opt.label}
                          </Badge>
                          {school.status === 'SUSPENDED' && (
                            <Badge variant="destructive" className="text-[11px]">
                              Ditangguhkan
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {school.activeStudents.toLocaleString('id-ID')}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {school.activeTeachers.toLocaleString('id-ID')}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {school.activeClassrooms.toLocaleString('id-ID')}
                      </TableCell>
                      <TableCell className="text-right font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
                        {formatRupiah(school.monthIncome)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {school.unpaidAmount > 0 ? (
                          <span className="text-amber-700 dark:text-amber-400">
                            {formatRupiah(school.unpaidAmount)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Rp 0</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {canSwitch ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 gap-1 px-2 text-xs"
                            disabled={switchSchool.isPending}
                            onClick={() => switchSchool.mutate(school.id)}
                          >
                            Buka
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Button>
                        ) : (
                          <Button asChild size="sm" variant="ghost" className="h-7 px-2 text-xs">
                            <Link to={`/platform/schools/${school.id}`}>Detail</Link>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
