import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { formatRupiah } from '@/lib/format';
import { type PlatformPaymentMethod } from '../types';
import type { SchoolDetailState } from './use-school-detail-state';

export function RecordPaymentDialog({ school }: { school: SchoolDetailState }) {
  const {
    activateSubs,
    payAmount,
    payMethod,
    payMut,
    payNotes,
    payRef,
    payTarget,
    setActivateSubs,
    setPayAmount,
    setPayMethod,
    setPayNotes,
    setPayRef,
    setPayTarget,
  } = school;

  return (
    <Dialog open={!!payTarget} onOpenChange={(o) => !o && setPayTarget(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Catat Pembayaran — {payTarget?.number}</DialogTitle>
          <DialogDescription>
            Sisa tagihan:{' '}
            {payTarget
              ? formatRupiah(Math.max(0, Number(payTarget.amount) - Number(payTarget.paidAmount)))
              : '—'}
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!payTarget) return;
            payMut.mutate({
              invoiceId: payTarget.id,
              amount: Number(payAmount),
              method: payMethod,
              referenceNo: payRef.trim() || undefined,
              notes: payNotes.trim() || undefined,
              activateSubscriptions: activateSubs,
            });
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pay-amount">Nominal Dibayar (Rp)</Label>
            <Input
              id="pay-amount"
              type="number"
              min={1}
              required
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pay-method">Metode Pembayaran</Label>
            <Select
              value={payMethod}
              onValueChange={(val) => setPayMethod(val as PlatformPaymentMethod)}
            >
              <SelectTrigger id="pay-method" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TRANSFER">Transfer Bank</SelectItem>
                <SelectItem value="VA">Virtual Account</SelectItem>
                <SelectItem value="QRIS">QRIS</SelectItem>
                <SelectItem value="CASH">Tunai</SelectItem>
                <SelectItem value="OTHER">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pay-ref">No. Referensi / Bukti Transfer (opsional)</Label>
            <Input
              id="pay-ref"
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="Misal: TRF-20261130-01"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pay-notes">Catatan (opsional)</Label>
            <Input id="pay-notes" value={payNotes} onChange={(e) => setPayNotes(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 pt-1 text-sm">
            <Checkbox checked={activateSubs} onCheckedChange={(c) => setActivateSubs(c === true)} />
            Aktifkan / perpanjang langganan modul otomatis jika lunas
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPayTarget(null)}>
              Batal
            </Button>
            <Button type="submit" disabled={payMut.isPending}>
              {payMut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Simpan Pembayaran
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
