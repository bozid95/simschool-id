import { useQuery } from '@tanstack/react-query';

import { getPortalDashboard, portalKeys } from '../api';
import {
  getPortalDiscipline,
  getPortalExams,
  getPortalLibrary,
  getPortalVoting,
} from '../portal-modules-api';

export interface PortalModuleBadge {
  /** Jumlah item yang perlu ditindaklanjuti (0 berarti tidak ada notifikasi). */
  count: number;
  /** Ringkasan singkat untuk banner pengingat di beranda. */
  text: string;
}

const BADGE_STALE_MS = 60_000;

export function usePortalBadges(
  modules: string[],
  enabled = true,
): Record<string, PortalModuleBadge> {
  const has = (m: string) => enabled && modules.includes(m);

  const dashboard = useQuery({
    queryKey: portalKeys.dashboard,
    queryFn: getPortalDashboard,
    enabled: has('finance'),
    staleTime: BADGE_STALE_MS,
  });

  const exams = useQuery({
    queryKey: ['portal', 'exams'],
    queryFn: getPortalExams,
    enabled: has('cbt'),
    staleTime: BADGE_STALE_MS,
  });

  const voting = useQuery({
    queryKey: ['portal', 'voting'],
    queryFn: getPortalVoting,
    enabled: has('evoting'),
    staleTime: BADGE_STALE_MS,
  });

  const library = useQuery({
    queryKey: ['portal', 'library'],
    queryFn: getPortalLibrary,
    enabled: has('library'),
    staleTime: BADGE_STALE_MS,
  });

  const discipline = useQuery({
    queryKey: ['portal', 'discipline'],
    queryFn: getPortalDiscipline,
    enabled: has('discipline'),
    staleTime: BADGE_STALE_MS,
  });

  const badges: Record<string, PortalModuleBadge> = {};

  const unpaid = dashboard.data?.financeSummary?.unpaidCount ?? 0;
  if (unpaid > 0) {
    const overdue = dashboard.data?.financeSummary?.overdueCount ?? 0;
    badges.finance = {
      count: unpaid,
      text: overdue
        ? `${unpaid} tagihan SPP belum lunas (${overdue} lewat jatuh tempo)`
        : `${unpaid} tagihan SPP menunggu pembayaran`,
    };
  }

  if (exams.data) {
    const open = exams.data.filter((e) => e.phase === 'OPEN');
    const running = open.filter((e) => e.attempt?.status === 'IN_PROGRESS').length;
    const waiting = open.filter((e) => !e.attempt).length;
    const total = running + waiting;
    if (total > 0) {
      badges.cbt = {
        count: total,
        text: running
          ? `${running} ujian sedang dikerjakan`
          : `${waiting} ujian online menunggu dikerjakan`,
      };
    }
  }

  if (voting.data) {
    const pending = voting.data.filter((e) => e.phase === 'OPEN' && !e.votedAt).length;
    if (pending > 0) {
      badges.evoting = {
        count: pending,
        text: `${pending} pemilihan OSIS menunggu suaramu`,
      };
    }
  }

  if (library.data) {
    const overdue = library.data.active.filter((l) => l.isOverdue).length;
    if (overdue > 0) {
      badges.library = {
        count: overdue,
        text: `${overdue} buku perpustakaan melewati batas pengembalian`,
      };
    }
  }

  if (discipline.data?.threshold) {
    badges.discipline = {
      count: 1,
      text: `Catatan tata tertib: ${discipline.data.points} poin (${discipline.data.threshold.label})`,
    };
  }

  return badges;
}

export function formatBadgeCount(count: number): string {
  return count > 9 ? '9+' : String(count);
}
