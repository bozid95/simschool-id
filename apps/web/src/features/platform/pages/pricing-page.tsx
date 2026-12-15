import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layout/page-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { formatRupiah } from '@/lib/format';

import { PLATFORM_MODULE_LABELS, type PlatformModulePrice } from '../types';

const PRICES_KEY = ['platform', 'prices'] as const;

export function Component() {
  const { data, isLoading, error } = useQuery({
    queryKey: PRICES_KEY,
    queryFn: () => api.get<PlatformModulePrice[]>('/platform/prices'),
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Harga Modul"
        description="Harga langganan per bulan. Nilai ini otomatis terisi saat membuat invoice langganan dan masih bisa diubah per invoice. Invoice yang sudah dibuat tidak ikut berubah."
      />
      {isLoading ? (
        <Skeleton className="h-80 w-full max-w-2xl" />
      ) : error || !data ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error?.message ?? 'Gagal memuat harga modul'}</AlertDescription>
        </Alert>
      ) : (
        <PriceForm prices={data} />
      )}
    </div>
  );
}

function PriceForm({ prices }: { prices: PlatformModulePrice[] }) {
  const qc = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(prices.map((p) => [p.moduleKey, String(Number(p.monthlyPrice))])),
  );

  const changed = prices.filter(
    (p) => values[p.moduleKey] !== '' && Number(values[p.moduleKey]) !== Number(p.monthlyPrice),
  );
  useUnsavedChanges(changed.length > 0);

  const mut = useMutation({
    mutationFn: () =>
      api.put<PlatformModulePrice[]>('/platform/prices', {
        items: changed.map((p) => ({
          moduleKey: p.moduleKey,
          monthlyPrice: Number(values[p.moduleKey]),
        })),
      }),
    onSuccess: (next) => {
      qc.setQueryData(PRICES_KEY, next);
      toast.success('Harga modul disimpan');
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan harga modul'),
  });

  return (
    <Card className="max-w-2xl">
      <CardContent className="pt-6">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (changed.length) mut.mutate();
          }}
        >
          {prices.map((p) => (
            <div
              key={p.moduleKey}
              className="grid grid-cols-1 items-center gap-2 border-b pb-4 last:border-b-0 sm:grid-cols-[1fr_14rem]"
            >
              <div>
                <Label htmlFor={`price-${p.moduleKey}`} className="font-medium">
                  {PLATFORM_MODULE_LABELS[p.moduleKey] ?? p.name}
                </Label>
                <p className="text-xs text-muted-foreground">
                  Saat ini {formatRupiah(p.monthlyPrice)} / bulan
                </p>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">
                  Rp
                </span>
                <Input
                  id={`price-${p.moduleKey}`}
                  type="number"
                  min={0}
                  step={1000}
                  className="pl-9 text-right tabular-nums"
                  value={values[p.moduleKey] ?? ''}
                  onChange={(e) => setValues((v) => ({ ...v, [p.moduleKey]: e.target.value }))}
                />
              </div>
            </div>
          ))}
          <div className="flex justify-end">
            <Button type="submit" disabled={!changed.length || mut.isPending}>
              {mut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Simpan Harga
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
