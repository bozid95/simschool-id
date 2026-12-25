import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { useCreateGuardian, useUpdateGuardian } from '../hooks';
import type { Guardian } from '../types';

const guardianSchema = z.object({
  name: z.string().trim().min(1, 'Nama wali wajib diisi').max(150, 'Maksimal 150 karakter'),
  phone: z.string().trim().max(30, 'Maksimal 30 karakter').optional(),
  email: z
    .string()
    .trim()
    .max(150, 'Maksimal 150 karakter')
    .refine((v) => v === '' || z.email().safeParse(v).success, 'Format email tidak valid')
    .optional(),
  nik: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{16}$/.test(v), 'NIK harus 16 digit angka')
    .optional(),
  birthYear: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d{4}$/.test(v) && Number(v) >= 1900 && Number(v) <= 2100), 'Tahun lahir tidak valid')
    .optional(),
  education: z.string().trim().max(50, 'Maksimal 50 karakter').optional(),
  occupation: z.string().trim().max(80, 'Maksimal 80 karakter').optional(),
  income: z.string().trim().max(50, 'Maksimal 50 karakter').optional(),
});

type GuardianFormValues = z.infer<typeof guardianSchema>;

export function GuardianFormSheet({
  open,
  onOpenChange,
  guardian,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guardian: Guardian | null;
}) {
  const isEdit = !!guardian;
  const createMutation = useCreateGuardian();
  const updateMutation = useUpdateGuardian();
  const mutation = isEdit ? updateMutation : createMutation;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GuardianFormValues>({
    resolver: zodResolver(guardianSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      nik: '',
      birthYear: '',
      education: '',
      occupation: '',
      income: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    createMutation.reset();
    updateMutation.reset();
    reset(
      guardian
        ? {
            name: guardian.name,
            phone: guardian.phone ?? '',
            email: guardian.email ?? '',
            nik: guardian.nik ?? '',
            birthYear: guardian.birthYear != null ? String(guardian.birthYear) : '',
            education: guardian.education ?? '',
            occupation: guardian.occupation ?? '',
            income: guardian.income ?? '',
          }
        : {
            name: '',
            phone: '',
            email: '',
            nik: '',
            birthYear: '',
            education: '',
            occupation: '',
            income: '',
          },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, guardian, reset]);

  const onSubmit = (values: GuardianFormValues) => {
    const payload = {
      name: values.name,
      phone: values.phone ? values.phone : null,
      email: values.email ? values.email : null,
      nik: values.nik ? values.nik : null,
      birthYear: values.birthYear ? Number(values.birthYear) : null,
      education: values.education ? values.education : null,
      occupation: values.occupation ? values.occupation : null,
      income: values.income ? values.income : null,
    };
    if (isEdit && guardian) {
      updateMutation.mutate(
        { id: guardian.id, ...payload },
        {
          onSuccess: () => {
            toast.success('Data wali murid berhasil diperbarui');
            onOpenChange(false);
          },
        },
      );
      return;
    }
    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success('Wali murid baru berhasil ditambahkan');
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah wali murid' : 'Tambah wali murid'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Perbarui nama, kontak, dan data Dapodik wali murid.'
              : 'Tambahkan data orang tua atau wali siswa.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="guardian-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          {mutation.error && (
            <Alert variant="destructive">
              <AlertCircle aria-hidden="true" />
              <AlertDescription>{mutation.error.message}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor="guardian-name">Nama lengkap</Label>
            <Input id="guardian-name" placeholder="Nama orang tua / wali" {...register('name')} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="guardian-phone">Nomor HP (opsional)</Label>
              <Input
                id="guardian-phone"
                type="tel"
                inputMode="tel"
                placeholder="0812xxxxxxxx"
                {...register('phone')}
              />
              {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="guardian-email">Email (opsional)</Label>
              <Input
                id="guardian-email"
                type="email"
                placeholder="wali@contoh.id"
                {...register('email')}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="guardian-nik">NIK (opsional)</Label>
              <Input
                id="guardian-nik"
                maxLength={16}
                placeholder="16 digit"
                {...register('nik')}
              />
              {errors.nik && <p className="text-sm text-destructive">{errors.nik.message}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="guardian-birth-year">Tahun lahir (opsional)</Label>
              <Input
                id="guardian-birth-year"
                type="number"
                inputMode="numeric"
                placeholder="1980"
                {...register('birthYear')}
              />
              {errors.birthYear && (
                <p className="text-sm text-destructive">{errors.birthYear.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="guardian-education">Pendidikan (opsional)</Label>
              <Input
                id="guardian-education"
                placeholder="SMA / S1 / ..."
                {...register('education')}
              />
              {errors.education && (
                <p className="text-sm text-destructive">{errors.education.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="guardian-occupation">Pekerjaan (opsional)</Label>
              <Input
                id="guardian-occupation"
                placeholder="Wiraswasta / PNS / ..."
                {...register('occupation')}
              />
              {errors.occupation && (
                <p className="text-sm text-destructive">{errors.occupation.message}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="guardian-income">Penghasilan (opsional)</Label>
            <Input
              id="guardian-income"
              placeholder="Contoh: Rp 2.000.000 - Rp 4.999.999"
              {...register('income')}
            />
            {errors.income && <p className="text-sm text-destructive">{errors.income.message}</p>}
          </div>
        </form>

        <DialogFooter className="border-t pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={mutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Batal
          </Button>
          <Button type="submit" form="guardian-form" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
