import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  PlayCircle,
  RefreshCw,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ProctorFilter = 'ALL' | 'IN_PROGRESS' | 'SUBMITTED' | 'NOT_STARTED' | 'FLAGGED';

export type ProctorStats = {
  total: number;
  inProgress: number;
  submitted: number;
  notStarted: number;
  flagged: number;
  online: number;
};

export function ProctorTokenBanner({
  token,
  canManage,
  isRegenerating,
  onCopy,
  onRegenerate,
}: {
  token: string | null | undefined;
  canManage: boolean;
  isRegenerating: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-blue-700/30 bg-gradient-to-r from-blue-600 to-indigo-700 px-5 py-4 text-white shadow-sm">
      <KeyRound
        className="pointer-events-none absolute -right-4 -bottom-5 size-28 text-white/10"
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25">
            <KeyRound className="size-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-white/80 uppercase">
              Token Ujian Aktif
            </div>
            <div className="mt-0.5 font-mono text-2xl font-bold tracking-[0.25em] text-white uppercase sm:text-3xl">
              {token ?? '••••••'}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {token && (
            <Button
              variant="secondary"
              size="sm"
              className="bg-white text-blue-700 hover:bg-white/90"
              onClick={onCopy}
            >
              <Copy className="size-4" aria-hidden="true" />
              Salin Token
            </Button>
          )}
          {canManage && (
            <Button
              variant="outline"
              size="sm"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              disabled={isRegenerating}
              onClick={onRegenerate}
            >
              <RefreshCw
                className={`size-4 ${isRegenerating ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Ganti Token
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProctorKpiStrip({
  stats,
  activeFilter,
  onSelectFilter,
}: {
  stats: ProctorStats;
  activeFilter: ProctorFilter;
  onSelectFilter: (next: ProctorFilter) => void;
}) {
  const toggle = (target: Exclude<ProctorFilter, 'ALL'>) =>
    onSelectFilter(activeFilter === target ? 'ALL' : target);

  const items: {
    key: Exclude<ProctorFilter, 'ALL'>;
    label: string;
    value: number;
    hint: string;
    icon: typeof PlayCircle;
    gradient: string;
    ring: string;
  }[] = [
    {
      key: 'IN_PROGRESS',
      label: 'Sedang Mengerjakan',
      value: stats.inProgress,
      hint: `${stats.online} online sekarang`,
      icon: PlayCircle,
      gradient: 'border-emerald-700/40 bg-gradient-to-br from-emerald-600 to-teal-700 text-white',
      ring: 'ring-2 ring-emerald-400 ring-offset-2',
    },
    {
      key: 'SUBMITTED',
      label: 'Selesai',
      value: stats.submitted,
      hint: `dari ${stats.total} peserta`,
      icon: CheckCircle2,
      gradient: 'border-blue-700/40 bg-gradient-to-br from-blue-600 to-indigo-700 text-white',
      ring: 'ring-2 ring-blue-400 ring-offset-2',
    },
    {
      key: 'NOT_STARTED',
      label: 'Belum Mulai',
      value: stats.notStarted,
      hint: 'Menunggu login siswa',
      icon: Clock,
      gradient: 'border-amber-600/40 bg-gradient-to-br from-amber-500 to-orange-600 text-white',
      ring: 'ring-2 ring-amber-400 ring-offset-2',
    },
    {
      key: 'FLAGGED',
      label: 'Perlu Perhatian',
      value: stats.flagged,
      hint: stats.flagged > 0 ? 'Terkunci / pelanggaran' : 'Tidak ada kendala',
      icon: AlertTriangle,
      gradient: 'border-rose-700/40 bg-gradient-to-br from-rose-600 to-red-700 text-white',
      ring: 'ring-2 ring-rose-400 ring-offset-2',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeFilter === item.key;
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(item.key)}
            className={cn(
              'group relative flex min-h-[112px] cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              item.gradient,
              active && item.ring,
            )}
          >
            <Icon
              className="pointer-events-none absolute -right-3 -bottom-3 size-20 text-white/10 transition-transform duration-300 group-hover:scale-105"
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-white/90">{item.label}</span>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/20 text-white ring-1 ring-white/25">
                <Icon className="size-3.5" aria-hidden="true" />
              </span>
            </div>
            <div className="relative z-10 mt-2">
              <div className="text-2xl font-bold tracking-tight text-white tabular-nums">
                {item.value}
              </div>
              <div className="text-xs text-white/80">{item.hint}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
