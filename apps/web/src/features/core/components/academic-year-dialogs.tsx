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

import {
  useCreateAcademicYear,
  useCreateTerm,
  useUpdateAcademicYear,
  useUpdateTerm,
} from '../hooks';
import { formatDateId, type AcademicYear, type Term } from '../types';

const dateRangeSchema = z
  .object({
    name: z.string().trim().min(1, 'Nama wajib diisi').max(50, 'Maksimal 50 karakter'),
    startDate: z.string().min(1, 'Tanggal mulai wajib diisi'),
    endDate: z.string().min(1, 'Tanggal selesai wajib diisi'),
  })
  .refine((v) => v.startDate < v.endDate, {
    message: 'Tanggal selesai harus setelah tanggal mulai',
    path: ['endDate'],
  });

type DateRangeForm = z.infer<typeof dateRangeSchema>;

export function AcademicYearFormSheet({
  open,
  onOpenChange,
  year,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  year: AcademicYear | null;
}) {
  const isEdit = !!year;
  const createMutation = useCreateAcademicYear();
  const updateMutation = useUpdateAcademicYear();
  const mutation = isEdit ? updateMutation : createMutation;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DateRangeForm>({
    resolver: zodResolver(dateRangeSchema),
    defaultValues: { name: '', startDate: '', endDate: '' },
  });

  useEffect(() => {
    if (!open) return;
    createMutation.reset();
    updateMutation.reset();
    reset(
      year
        ? { name: year.name, startDate: year.startDate, endDate: year.endDate }
        : { name: '', startDate: '', endDate: '' },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, year, reset]);

  const onSubmit = (values: DateRangeForm) => {
    if (isEdit && year) {
      updateMutation.mutate(
        { id: year.id, ...values },
        {
          onSuccess: () => {
            toast.success('Tahun ajaran berhasil diperbarui');
            onOpenChange(false);
          },
        },
      );
      return;
    }
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success('Tahun ajaran baru berhasil ditambahkan');
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah tahun ajaran' : 'Tambah tahun ajaran'}</DialogTitle>
          <DialogDescription>Contoh: 2026/2027 (1 Juli 2026 s.d. 30 Juni 2027).</DialogDescription>
        </DialogHeader>

        <form
          id="year-form"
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
            <Label htmlFor="year-name">Nama tahun ajaran</Label>
            <Input id="year-name" placeholder="Contoh: 2026/2027" {...register('name')} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="year-start">Tanggal mulai</Label>
              <Input id="year-start" type="date" {...register('startDate')} />
              {errors.startDate && (
                <p className="text-sm text-destructive">{errors.startDate.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="year-end">Tanggal selesai</Label>
              <Input id="year-end" type="date" {...register('endDate')} />
              {errors.endDate && (
                <p className="text-sm text-destructive">{errors.endDate.message}</p>
              )}
            </div>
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
          <Button type="submit" form="year-form" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TermFormSheet({
  open,
  onOpenChange,
  academicYear,
  term,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYear: AcademicYear | null;
  term: Term | null;
}) {
  const isEdit = !!term;
  const createMutation = useCreateTerm();
  const updateMutation = useUpdateTerm();
  const mutation = isEdit ? updateMutation : createMutation;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DateRangeForm>({
    resolver: zodResolver(dateRangeSchema),
    defaultValues: { name: '', startDate: '', endDate: '' },
  });

  useEffect(() => {
    if (!open) return;
    createMutation.reset();
    updateMutation.reset();
    reset(
      term
        ? { name: term.name, startDate: term.startDate, endDate: term.endDate }
        : {
            name: '',
            startDate: academicYear?.startDate ?? '',
            endDate: academicYear?.endDate ?? '',
          },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, term, academicYear, reset]);

  const onSubmit = (values: DateRangeForm) => {
    if (!academicYear) return;
    if (isEdit && term) {
      updateMutation.mutate(
        { academicYearId: academicYear.id, termId: term.id, ...values },
        {
          onSuccess: () => {
            toast.success('Semester berhasil diperbarui');
            onOpenChange(false);
          },
        },
      );
      return;
    }
    createMutation.mutate(
      { academicYearId: academicYear.id, ...values },
      {
        onSuccess: () => {
          toast.success('Semester baru berhasil ditambahkan');
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah semester' : 'Tambah semester'}</DialogTitle>
          <DialogDescription>
            {academicYear
              ? `Tahun ajaran ${academicYear.name} (${formatDateId(academicYear.startDate)} – ${formatDateId(academicYear.endDate)})`
              : ''}
          </DialogDescription>
        </DialogHeader>

        <form
          id="term-form"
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
            <Label htmlFor="term-name">Nama semester</Label>
            <Input id="term-name" placeholder="Contoh: Ganjil" {...register('name')} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="term-start">Tanggal mulai</Label>
              <Input id="term-start" type="date" {...register('startDate')} />
              {errors.startDate && (
                <p className="text-sm text-destructive">{errors.startDate.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="term-end">Tanggal selesai</Label>
              <Input id="term-end" type="date" {...register('endDate')} />
              {errors.endDate && (
                <p className="text-sm text-destructive">{errors.endDate.message}</p>
              )}
            </div>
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
          <Button type="submit" form="term-form" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
