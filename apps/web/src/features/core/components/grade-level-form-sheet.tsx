import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useInstitutionTerms } from '@/features/auth/use-institution-terms';
import { NONE } from '@/lib/select-values';
import { useCreateGradeLevel, useUpdateGradeLevel } from '../hooks';
import type { GradeLevel } from '../types';

const PHASE_OPTIONS = [
  'Fondasi',
  'Fase A',
  'Fase B',
  'Fase C',
  'Fase D',
  'Fase E',
  'Fase F',
];

const gradeSchema = z.object({
  name: z.string().trim().min(1, 'Nama tingkat wajib diisi').max(50, 'Maksimal 50 karakter'),
  order: z.coerce.number().int('Harus bilangan bulat').min(1, 'Minimal 1').max(100, 'Maksimal 100'),
  phase: z.string().optional(),
});

type GradeFormValues = z.infer<typeof gradeSchema>;

export function GradeLevelFormSheet({
  open,
  onOpenChange,
  grade,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  grade: GradeLevel | null;
}) {
  const terms = useInstitutionTerms();
  const isEdit = !!grade;
  const createMutation = useCreateGradeLevel();
  const updateMutation = useUpdateGradeLevel();
  const mutation = isEdit ? updateMutation : createMutation;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof gradeSchema>, unknown, GradeFormValues>({
    resolver: zodResolver(gradeSchema),
    defaultValues: { name: '', order: 1, phase: NONE },
  });

  useEffect(() => {
    if (!open) return;
    createMutation.reset();
    updateMutation.reset();
    reset(
      grade
        ? { name: grade.name, order: grade.order, phase: grade.phase ?? NONE }
        : { name: '', order: 1, phase: NONE },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, grade, reset]);

  const onSubmit = (values: GradeFormValues) => {
    const payload = {
      name: values.name,
      order: values.order,
      phase: values.phase && values.phase !== NONE ? values.phase : null,
    };
    if (isEdit && grade) {
      updateMutation.mutate(
        { id: grade.id, ...payload },
        {
          onSuccess: () => {
            toast.success('Tingkat berhasil diperbarui');
            onOpenChange(false);
          },
        },
      );
      return;
    }
    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success('Tingkat baru berhasil ditambahkan');
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah tingkat' : 'Tambah tingkat'}</DialogTitle>
          <DialogDescription>
            Contoh: X (urutan 10), XI (urutan 11), XII (urutan 12).
          </DialogDescription>
        </DialogHeader>

        <form
          id="grade-form"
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
            <Label htmlFor="grade-name">Nama tingkat</Label>
            <Input
              id="grade-name"
              placeholder={`Contoh: ${terms.gradeExamples.split(',')[0]}`}
              {...register('name')}
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="grade-order">Urutan</Label>
            <Input
              id="grade-order"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              {...register('order')}
            />
            {errors.order && <p className="text-sm text-destructive">{errors.order.message}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="grade-phase">Fase (opsional)</Label>
            <Controller
              control={control}
              name="phase"
              render={({ field }) => (
                <Select value={field.value ?? NONE} onValueChange={field.onChange}>
                  <SelectTrigger id="grade-phase" className="w-full">
                    <SelectValue placeholder="Belum ditentukan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>Belum ditentukan</SelectItem>
                    {PHASE_OPTIONS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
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
          <Button type="submit" form="grade-form" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
