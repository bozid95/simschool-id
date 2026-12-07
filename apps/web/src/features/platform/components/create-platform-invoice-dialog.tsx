import { Loader2, Plus, Trash2 } from 'lucide-react';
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
import { draftItem } from '../types';
import type { SchoolDetailState } from './use-school-detail-state';

export function CreatePlatformInvoiceDialog({ school }: { school: SchoolDetailState }) {
  const {
    createInvMut,
    createInvOpen,
    data,
    dueDate,
    invItems,
    invNotes,
    paidModules,
    periodEnd,
    periodStart,
    prices,
    setCreateInvOpen,
    setDueDate,
    setInvItems,
    setInvNotes,
    setPeriodEnd,
    setPeriodStart,
  } = school;
  if (!data) return null;

  return (
    <Dialog open={createInvOpen} onOpenChange={setCreateInvOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Buat Invoice Langganan</DialogTitle>
          <DialogDescription>Tagihan langganan modul SaaS untuk {data.name}.</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createInvMut.mutate({
              schoolId: data.id,
              periodStart,
              periodEnd,
              dueDate,
              notes: invNotes.trim() || undefined,
              items: invItems.map((it) => ({
                moduleKey: it.moduleKey,
                description: it.description.trim(),
                amount: Number(it.amount),
              })),
            });
          }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-period-start">Mulai Periode</Label>
              <Input
                id="inv-period-start"
                type="date"
                required
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-period-end">Akhir Periode</Label>
              <Input
                id="inv-period-end"
                type="date"
                required
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-due-date">Jatuh Tempo</Label>
              <Input
                id="inv-due-date"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Rincian Modul</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setInvItems((prev) => [...prev, draftItem(paidModules[0] ?? 'finance', prices)])
                }
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Tambah Item
              </Button>
            </div>
            {invItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 items-end gap-2 rounded-md border p-2.5">
                <div className="col-span-12 flex flex-col gap-1 sm:col-span-3">
                  <Label className="text-xs">Modul</Label>
                  <Select
                    value={item.moduleKey}
                    onValueChange={(val) =>
                      setInvItems((prev) =>
                        prev.map((it, i) => (i === idx ? draftItem(val, prices) : it)),
                      )
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(prices ?? []).map((p) => (
                        <SelectItem key={p.moduleKey} value={p.moduleKey}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-12 flex flex-col gap-1 sm:col-span-5">
                  <Label className="text-xs">Deskripsi</Label>
                  <Input
                    required
                    value={item.description}
                    onChange={(e) =>
                      setInvItems((prev) =>
                        prev.map((it, i) =>
                          i === idx ? { ...it, description: e.target.value } : it,
                        ),
                      )
                    }
                  />
                </div>
                <div className="col-span-10 flex flex-col gap-1 sm:col-span-3">
                  <Label className="text-xs">Nominal (Rp)</Label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={item.amount}
                    onChange={(e) =>
                      setInvItems((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, amount: e.target.value } : it)),
                      )
                    }
                  />
                </div>
                <div className="col-span-2 flex justify-end sm:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={invItems.length <= 1}
                    onClick={() => setInvItems((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Hapus item"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="inv-notes">Catatan (opsional)</Label>
            <Input
              id="inv-notes"
              value={invNotes}
              onChange={(e) => setInvNotes(e.target.value)}
              placeholder="Misal: Perpanjangan semester ganjil"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCreateInvOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={createInvMut.isPending}>
              {createInvMut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Buat Invoice
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
