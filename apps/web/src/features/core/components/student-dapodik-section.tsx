import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, ClipboardEdit } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { FormDialog, type FormField, type FormValues } from '@/components/form-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api, ApiError } from '@/lib/api';

import type { StudentProfile } from '../types';

const RELIGIONS = [
  'Islam',
  'Kristen',
  'Katolik',
  'Hindu',
  'Buddha',
  'Konghucu',
  'Kepercayaan kepada Tuhan YME',
];
const NUMBER_FIELDS = [
  'childOrder',
  'siblings',
  'heightCm',
  'weightKg',
  'fatherBirthYear',
  'motherBirthYear',
];
const SIXTEEN_DIGIT_FIELDS: { name: string; label: string }[] = [
  { name: 'nik', label: 'NIK' },
  { name: 'familyCardNo', label: 'Nomor KK' },
  { name: 'fatherNik', label: 'NIK ayah' },
  { name: 'motherNik', label: 'NIK ibu' },
];

const FIELDS: FormField[] = [
  { name: 'nik', label: 'NIK', maxLength: 16, placeholder: '16 digit' },
  { name: 'familyCardNo', label: 'Nomor KK', maxLength: 16, placeholder: '16 digit' },
  { name: 'nationality', label: 'Kewarganegaraan', maxLength: 40, placeholder: 'WNI' },
  { name: 'birthPlace', label: 'Tempat lahir', maxLength: 100 },
  {
    name: 'religion',
    label: 'Agama',
    type: 'select',
    options: [{ value: '', label: '—' }, ...RELIGIONS.map((r) => ({ value: r, label: r }))],
  },
  { name: 'address', label: 'Alamat jalan', maxLength: 300, wide: true },
  { name: 'rt', label: 'RT', maxLength: 5 },
  { name: 'rw', label: 'RW', maxLength: 5 },
  { name: 'hamlet', label: 'Dusun', maxLength: 100 },
  { name: 'village', label: 'Kelurahan/desa', maxLength: 100 },
  { name: 'district', label: 'Kecamatan', maxLength: 100 },
  { name: 'regency', label: 'Kabupaten/kota', maxLength: 100 },
  { name: 'province', label: 'Provinsi', maxLength: 100 },
  { name: 'postalCode', label: 'Kode pos', maxLength: 10 },
  { name: 'livingWith', label: 'Jenis tinggal', maxLength: 50, placeholder: 'Bersama orang tua' },
  { name: 'transport', label: 'Alat transportasi', maxLength: 50 },
  { name: 'phone', label: 'HP siswa', maxLength: 30 },
  { name: 'kipNumber', label: 'Nomor KIP', maxLength: 30 },
  { name: 'pkhNumber', label: 'No. PKH', maxLength: 40 },
  { name: 'kksNumber', label: 'No. KKS', maxLength: 40 },
  { name: 'childOrder', label: 'Anak ke-', type: 'number' },
  { name: 'siblings', label: 'Jumlah saudara kandung', type: 'number' },
  { name: 'heightCm', label: 'Tinggi badan (cm)', type: 'number' },
  { name: 'weightKg', label: 'Berat badan (kg)', type: 'number' },
  { name: 'previousSchool', label: 'Sekolah asal', maxLength: 150, wide: true },
  { name: 'fatherName', label: 'Nama ayah', maxLength: 150 },
  { name: 'fatherNik', label: 'NIK ayah', maxLength: 16, placeholder: '16 digit' },
  { name: 'fatherBirthYear', label: 'Tahun lahir ayah', type: 'number', placeholder: '1980' },
  { name: 'fatherPhone', label: 'HP ayah', maxLength: 30 },
  { name: 'fatherEducation', label: 'Pendidikan ayah', maxLength: 50 },
  { name: 'fatherJob', label: 'Pekerjaan ayah', maxLength: 100 },
  { name: 'fatherIncome', label: 'Penghasilan ayah', maxLength: 50 },
  { name: 'motherName', label: 'Nama ibu', maxLength: 150 },
  { name: 'motherNik', label: 'NIK ibu', maxLength: 16, placeholder: '16 digit' },
  { name: 'motherBirthYear', label: 'Tahun lahir ibu', type: 'number', placeholder: '1982' },
  { name: 'motherPhone', label: 'HP ibu', maxLength: 30 },
  { name: 'motherEducation', label: 'Pendidikan ibu', maxLength: 50 },
  { name: 'motherJob', label: 'Pekerjaan ibu', maxLength: 100 },
  { name: 'motherIncome', label: 'Penghasilan ibu', maxLength: 50 },
];

export function StudentDapodikSection({
  studentId,
  canUpdate,
}: {
  studentId: string;
  canUpdate: boolean;
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const key = ['core', 'student-profile', studentId];
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: key,
    queryFn: () => api.get<StudentProfile>(`/core/students/${studentId}/profile`),
  });
  const save = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      api.put<StudentProfile>(`/core/students/${studentId}/profile`, body),
    onSuccess: (res) => {
      qc.setQueryData(key, res);
      void qc.invalidateQueries({ queryKey: ['core', 'students'] });
      void qc.invalidateQueries({ queryKey: ['core', 'student', studentId] });
    },
  });
  const initial: FormValues = Object.fromEntries(
    FIELDS.map((f) => [f.name, data?.[f.name] == null ? '' : String(data[f.name])]),
  );
  const filled = (name: string) => data?.[name] ?? '—';
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Data Dapodik</h3>
          <p className="text-xs text-muted-foreground">
            Kelengkapan {data?.completeness ?? 0}% · NIK, alamat, orang tua, dan data rinci lain.
          </p>
        </div>
        {canUpdate && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || !!error || !data}
            onClick={() => setOpen(true)}
          >
            <ClipboardEdit className="size-4" aria-hidden="true" />
            Lengkapi data
          </Button>
        )}
      </div>
      {isLoading ? (
        <Skeleton className="h-28 w-full rounded-lg" />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{error.message}</span>
            <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
              Coba lagi
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <dl className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/30 p-3 text-sm">
          <div>
            <dt className="text-muted-foreground">NIK</dt>
            <dd className="font-medium">{filled('nik')}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Tempat lahir · Agama</dt>
            <dd className="font-medium">
              {filled('birthPlace')} · {filled('religion')}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground">Alamat</dt>
            <dd className="font-medium">
              {[
                data?.address,
                data?.rt && `RT ${data.rt}`,
                data?.rw && `RW ${data.rw}`,
                data?.village,
                data?.district,
              ]
                .filter(Boolean)
                .join(', ') || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Ayah</dt>
            <dd className="font-medium">{filled('fatherName')}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Ibu</dt>
            <dd className="font-medium">{filled('motherName')}</dd>
          </div>
        </dl>
      )}
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Data Dapodik siswa"
        description="Isian mengikuti format Dapodik. Kosongkan bila belum diketahui."
        fields={FIELDS}
        initial={initial}
        onSubmit={async (v) => {
          const details: { field: string; messages: string[] }[] = [];
          for (const item of SIXTEEN_DIGIT_FIELDS) {
            const raw = String(v[item.name] ?? '').trim();
            if (raw !== '' && !/^\d{16}$/.test(raw)) {
              details.push({
                field: item.name,
                messages: [`${item.label} harus terdiri dari tepat 16 digit angka.`],
              });
            }
          }
          if (details.length > 0) {
            throw new ApiError(
              400,
              'VALIDATION_ERROR',
              'Periksa kembali nomor NIK/KK yang diisi.',
              details,
            );
          }
          const body = Object.fromEntries(
            FIELDS.map((f) => {
              const raw = String(v[f.name] ?? '').trim();
              if (NUMBER_FIELDS.includes(f.name)) return [f.name, raw === '' ? null : Number(raw)];
              return [f.name, raw === '' ? null : raw];
            }),
          );
          await save.mutateAsync(body);
          toast.success('Data Dapodik disimpan');
        }}
      />
    </div>
  );
}
