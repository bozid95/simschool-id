import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
  draftItem,
  addDaysIso,
  type PlatformInvoice,
  type InvoiceDraftItem,
  todayIso,
  type PlatformModulePrice,
  type PlatformSchoolDetail,
  type PlatformPaymentMethod,
  type SubscriptionRow,
} from '../types';
import { usePlatformInvoiceColumns } from './use-platform-invoice-columns';
import { usePlatformPaymentColumns } from './use-platform-payment-columns';
import { useSubscriptionColumns } from './use-subscription-columns';

export function useSchoolDetailState() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const [extendTarget, setExtendTarget] = useState<string | null>(null);
  const [extendDate, setExtendDate] = useState('');
  const [createInvOpen, setCreateInvOpen] = useState(false);
  const [periodStart, setPeriodStart] = useState(todayIso);
  const [periodEnd, setPeriodEnd] = useState(() => addDaysIso(30));
  const [dueDate, setDueDate] = useState(() => addDaysIso(7));
  const [invNotes, setInvNotes] = useState('');
  const [invItems, setInvItems] = useState<InvoiceDraftItem[]>([]);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<PlatformInvoice | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PlatformPaymentMethod>('TRANSFER');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [activateSubs, setActivateSubs] = useState(true);
  const [voidTarget, setVoidTarget] = useState<PlatformInvoice | null>(null);
  const [voidReason, setVoidReason] = useState('');
  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['platform', 'school', id],
    queryFn: () => api.get<PlatformSchoolDetail>(`/platform/schools/${id}`),
    enabled: !!id,
  });
  const { data: prices } = useQuery({
    queryKey: ['platform', 'prices'],
    queryFn: () => api.get<PlatformModulePrice[]>('/platform/prices'),
  });
  const paidModules = useMemo(
    () => (prices ?? []).map((p) => p.moduleKey).filter((k) => k !== 'core'),
    [prices],
  );
  const openCreateInvoice = () => {
    const active = (data?.subscriptions ?? [])
      .filter((sub) => sub.status === 'ACTIVE' && sub.moduleKey !== 'core')
      .map((sub) => sub.moduleKey);
    const keys = active.length ? active : [paidModules[0] ?? 'finance'];
    setInvItems(keys.map((k) => draftItem(k, prices)));
    setCreateInvOpen(true);
  };
  const subMut = useMutation({
    mutationFn: (payload: {
      moduleKey: string;
      action: 'activate' | 'extend' | 'suspend' | 'cancel';
      to?: string;
    }) => api.patch(`/platform/schools/${id}/subscriptions`, payload),
    onSuccess: () => {
      toast.success('Langganan modul diperbarui');
      setExtendTarget(null);
      void qc.invalidateQueries({ queryKey: ['platform'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui langganan');
    },
  });
  const createInvMut = useMutation({
    mutationFn: (payload: {
      schoolId: string;
      periodStart: string;
      periodEnd: string;
      dueDate: string;
      notes?: string;
      items: { moduleKey: string; description: string; amount: number }[];
    }) => api.post('/platform/invoices', payload),
    onSuccess: () => {
      toast.success('Invoice langganan berhasil dibuat');
      setCreateInvOpen(false);
      setInvNotes('');
      void qc.invalidateQueries({ queryKey: ['platform'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal membuat invoice langganan');
    },
  });
  const payMut = useMutation({
    mutationFn: (payload: {
      invoiceId: string;
      amount: number;
      method: PlatformPaymentMethod;
      referenceNo?: string;
      notes?: string;
      activateSubscriptions: boolean;
    }) =>
      api.post(`/platform/invoices/${payload.invoiceId}/payments`, {
        amount: payload.amount,
        method: payload.method,
        referenceNo: payload.referenceNo,
        notes: payload.notes,
        activateSubscriptions: payload.activateSubscriptions,
      }),
    onSuccess: () => {
      toast.success('Pembayaran langganan berhasil dicatat');
      setPayTarget(null);
      void qc.invalidateQueries({ queryKey: ['platform'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal mencatat pembayaran');
    },
  });
  const voidMut = useMutation({
    mutationFn: (payload: { invoiceId: string; reason: string }) =>
      api.post(`/platform/invoices/${payload.invoiceId}/void`, { reason: payload.reason }),
    onSuccess: () => {
      toast.success('Invoice langganan dibatalkan');
      setVoidTarget(null);
      setVoidReason('');
      void qc.invalidateQueries({ queryKey: ['platform'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal membatalkan invoice');
    },
  });
  const subRows: SubscriptionRow[] = useMemo(() => {
    if (!data) return [];
    const byKey = new Map(data.subscriptions.map((s) => [s.moduleKey, s]));
    const keys = [
      ...new Set([
        ...paidModules,
        ...data.subscriptions.map((s) => s.moduleKey).filter((k) => k !== 'core'),
      ]),
    ];
    return keys.map(
      (key) =>
        byKey.get(key) ?? {
          moduleKey: key,
          status: 'NOT_SUBSCRIBED',
          startsAt: '',
          endsAt: null,
          moduleEnabled: false,
        },
    );
  }, [data, paidModules]);
  const { mutate: mutateSub, isPending: isMutatingSub } = subMut;
  const subColumns = useSubscriptionColumns({
    isMutatingSub,
    mutateSub,
    setExtendDate,
    setExtendTarget,
  });
  const schoolTz = data?.timezone;
  const paymentColumns = usePlatformPaymentColumns({ schoolTz });
  const invoiceColumns = usePlatformInvoiceColumns({
    data,
    setActivateSubs,
    setPayAmount,
    setPayMethod,
    setPayNotes,
    setPayRef,
    setPayTarget,
    setVoidReason,
    setVoidTarget,
  });

  return {
    id,
    qc,
    extendTarget,
    setExtendTarget,
    extendDate,
    setExtendDate,
    createInvOpen,
    setCreateInvOpen,
    periodStart,
    setPeriodStart,
    periodEnd,
    setPeriodEnd,
    dueDate,
    setDueDate,
    invNotes,
    setInvNotes,
    invItems,
    setInvItems,
    identityOpen,
    setIdentityOpen,
    statusOpen,
    setStatusOpen,
    payTarget,
    setPayTarget,
    payAmount,
    setPayAmount,
    payMethod,
    setPayMethod,
    payRef,
    setPayRef,
    payNotes,
    setPayNotes,
    activateSubs,
    setActivateSubs,
    voidTarget,
    setVoidTarget,
    voidReason,
    setVoidReason,
    data,
    isLoading,
    isFetching,
    error,
    refetch,
    prices,
    paidModules,
    openCreateInvoice,
    subMut,
    createInvMut,
    payMut,
    voidMut,
    subRows,
    mutateSub,
    isMutatingSub,
    subColumns,
    schoolTz,
    paymentColumns,
    invoiceColumns,
  };
}

export type SchoolDetailState = ReturnType<typeof useSchoolDetailState>;
