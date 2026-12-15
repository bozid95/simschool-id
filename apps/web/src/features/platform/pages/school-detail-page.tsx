import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  FileText,
  Loader2,
  Pencil,
  PlayCircle,
  Plus,
  PauseCircle,
  Wallet,
} from 'lucide-react';

import { Link } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';

import { StatCard } from '@/components/stat-card';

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

import { Skeleton } from '@/components/ui/skeleton';

import { formatDateTimeWib } from '@/features/core/types';

import { formatRupiah } from '@/lib/format';

import { getInstitutionOption } from '@/lib/institution';

import { formatLastActive, SCHOOL_MODULE_LABELS } from '../types';

import { EditIdentityDialog } from '../components/edit-identity-dialog';

import { SchoolStatusBadge } from '../components/school-status';

import { SuspendDialog } from '../components/suspend-dialog';
import { CreatePlatformInvoiceDialog } from '../components/create-platform-invoice-dialog';
import { RecordPaymentDialog } from '../components/record-payment-dialog';
import { SchoolDetailTabs } from '../components/school-detail-tabs';
import { useSchoolDetailState } from '../components/use-school-detail-state';

export function Component() {
  const school = useSchoolDetailState();
  const {
    extendTarget,
    setExtendTarget,
    extendDate,
    setExtendDate,
    identityOpen,
    setIdentityOpen,
    statusOpen,
    setStatusOpen,
    voidTarget,
    setVoidTarget,
    voidReason,
    setVoidReason,
    data,
    isLoading,
    error,
    openCreateInvoice,
    voidMut,
    mutateSub,
    isMutatingSub,
  } = school;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col gap-4">
        <Button asChild variant="outline" size="sm" className="w-fit">
          <Link to="/platform/schools">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke daftar sekolah
          </Link>
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error?.message ?? 'Sekolah tidak ditemukan'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const activeSubsCount = data.subscriptions.filter((s) => s.status === 'ACTIVE').length;
  const totalPaidPlatform = data.platformPayments
    .filter((p) => p.status === 'VALID')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link to="/platform/schools">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke daftar sekolah
          </Link>
        </Button>
        <PageHeader
          title={
            <span className="flex flex-wrap items-center gap-2">
              {data.name}
              <SchoolStatusBadge status={data.status} />
            </span>
          }
          description={`${getInstitutionOption(data.institutionType).description} • Slug: ${data.slug ?? '—'}${data.npsn ? ` • NPSN ${data.npsn}` : ''} • Zona waktu ${data.timezone} • ${data.activeStudents.toLocaleString('id-ID')} siswa aktif • Terakhir aktif: ${formatLastActive(data.lastActiveAt).toLowerCase()}`}
          actions={
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => setIdentityOpen(true)}>
                <Pencil className="size-4" aria-hidden="true" />
                Ubah Identitas
              </Button>
              <Button
                type="button"
                variant={data.status === 'ACTIVE' ? 'outline' : 'default'}
                className={data.status === 'ACTIVE' ? 'text-destructive' : undefined}
                onClick={() => setStatusOpen(true)}
              >
                {data.status === 'ACTIVE' ? (
                  <PauseCircle className="size-4" aria-hidden="true" />
                ) : (
                  <PlayCircle className="size-4" aria-hidden="true" />
                )}
                {data.status === 'ACTIVE' ? 'Tangguhkan' : 'Aktifkan Kembali'}
              </Button>
              <Button type="button" onClick={openCreateInvoice}>
                <Plus className="size-4" aria-hidden="true" />
                Buat Invoice Langganan
              </Button>
            </div>
          }
        />
      </div>

      {data.status === 'SUSPENDED' && (
        <Alert variant="destructive">
          <PauseCircle className="size-4" />
          <AlertDescription>
            Sekolah ditangguhkan
            {data.suspendedAt ? ` sejak ${formatDateTimeWib(data.suspendedAt)}` : ''}. Alasan:{' '}
            {data.suspendedReason ?? '—'}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="Modul Aktif"
          value={activeSubsCount.toLocaleString('id-ID')}
          icon={CalendarClock}
          color="blue"
        />
        <StatCard
          title="Tagihan Belum Lunas"
          value={formatRupiah(data.unpaidAmount)}
          subtitle={`${data.unpaidInvoicesCount} invoice menunggu pembayaran`}
          icon={FileText}
          color="amber"
        />
        <StatCard
          title="Total Pembayaran Langganan"
          value={formatRupiah(totalPaidPlatform)}
          subtitle={`${data.platformPayments.filter((p) => p.status === 'VALID').length} pembayaran sah`}
          icon={Wallet}
          color="emerald"
        />
      </div>

      <SchoolDetailTabs school={school} />

      {identityOpen && (
        <EditIdentityDialog school={data} open={identityOpen} onOpenChange={setIdentityOpen} />
      )}
      <SuspendDialog school={data} open={statusOpen} onOpenChange={setStatusOpen} />

      <Dialog open={!!extendTarget} onOpenChange={(o) => !o && setExtendTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Atur Masa Berlaku —{' '}
              {extendTarget ? (SCHOOL_MODULE_LABELS[extendTarget] ?? extendTarget) : ''}
            </DialogTitle>
            <DialogDescription>
              Pilih tanggal berakhir langganan modul untuk {data.name}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 py-2">
            <Label htmlFor="extend-date">Berlaku sampai tanggal</Label>
            <Input
              id="extend-date"
              type="date"
              value={extendDate}
              onChange={(e) => setExtendDate(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setExtendTarget(null)}>
              Batal
            </Button>
            <Button
              type="button"
              disabled={!extendDate || isMutatingSub}
              onClick={() => {
                if (!extendTarget || !extendDate) return;
                mutateSub({ moduleKey: extendTarget, action: 'extend', to: extendDate });
              }}
            >
              {isMutatingSub && <Loader2 className="animate-spin" aria-hidden="true" />}
              Simpan Tanggal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CreatePlatformInvoiceDialog school={school} />

      <RecordPaymentDialog school={school} />

      <Dialog open={!!voidTarget} onOpenChange={(o) => !o && setVoidTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Batalkan Invoice — {voidTarget?.number}</DialogTitle>
            <DialogDescription>
              Invoice yang sudah dibatalkan tidak dapat dibayar lagi.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 py-2">
            <Label htmlFor="void-reason">Alasan Pembatalan</Label>
            <Input
              id="void-reason"
              required
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder="Misal: Salah nominal atau ganti paket"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setVoidTarget(null)}>
              Tutup
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!voidReason.trim() || voidMut.isPending}
              onClick={() => {
                if (!voidTarget || !voidReason.trim()) return;
                voidMut.mutate({ invoiceId: voidTarget.id, reason: voidReason.trim() });
              }}
            >
              {voidMut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Batalkan Invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
