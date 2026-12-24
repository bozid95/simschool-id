import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';

import type { WebsiteEventItem } from '../types';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

const CATEGORY_DOT_CLASS: Record<WebsiteEventItem['category'], string> = {
  akademik: 'bg-primary',
  kesiswaan: 'bg-emerald-500',
  libur: 'bg-rose-500',
  umum: 'bg-amber-500',
};

const CATEGORY_LEGEND: { key: WebsiteEventItem['category']; label: string }[] = [
  { key: 'akademik', label: 'Akademik' },
  { key: 'kesiswaan', label: 'Kesiswaan' },
  { key: 'libur', label: 'Libur' },
  { key: 'umum', label: 'Umum' },
];

export function toYmd(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function eventMatchesDate(ev: WebsiteEventItem, ymd: string): boolean {
  if (!ev.startDate) return false;
  const end = ev.endDate && ev.endDate >= ev.startDate ? ev.endDate : ev.startDate;
  return ymd >= ev.startDate && ymd <= end;
}

export function formatMonthLabel(year: number, monthIndex: number): string {
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
    new Date(year, monthIndex, 1),
  );
}

export function formatFullDateLabel(ymd: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!match) return ymd;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

interface CalendarCell {
  ymd: string;
  day: number;
  inCurrentMonth: boolean;
}

function buildMonthCells(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const prevDate = new Date(year, monthIndex - 1, prevMonthDays - i);
    cells.push({
      ymd: toYmd(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate()),
      day: prevDate.getDate(),
      inCurrentMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      ymd: toYmd(year, monthIndex, d),
      day: d,
      inCurrentMonth: true,
    });
  }

  const remaining = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
  for (let d = 1; d <= remaining; d++) {
    const nextDate = new Date(year, monthIndex + 1, d);
    cells.push({
      ymd: toYmd(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate()),
      day: nextDate.getDate(),
      inCurrentMonth: false,
    });
  }

  return cells;
}

export function PublicAgendaCalendar({
  year,
  monthIndex,
  todayYmd,
  selectedDate,
  events,
  onSelectDate,
  onChangeMonth,
  onJumpToday,
}: {
  year: number;
  monthIndex: number;
  todayYmd: string;
  selectedDate: string | null;
  events: WebsiteEventItem[];
  onSelectDate: (ymd: string) => void;
  onChangeMonth: (year: number, monthIndex: number) => void;
  onJumpToday: () => void;
}) {
  const cells = useMemo(() => buildMonthCells(year, monthIndex), [year, monthIndex]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, WebsiteEventItem[]>();
    for (const cell of cells) {
      const matched = events.filter((ev) => eventMatchesDate(ev, cell.ymd));
      if (matched.length > 0) map.set(cell.ymd, matched);
    }
    return map;
  }, [cells, events]);

  const handlePrev = () => {
    if (monthIndex === 0) onChangeMonth(year - 1, 11);
    else onChangeMonth(year, monthIndex - 1);
  };

  const handleNext = () => {
    if (monthIndex === 11) onChangeMonth(year + 1, 0);
    else onChangeMonth(year, monthIndex + 1);
  };

  const monthLabel = formatMonthLabel(year, monthIndex);

  return (
    <div className="rounded-xl border border-border/75 bg-card p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            onClick={handlePrev}
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            onClick={handleNext}
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <h2 className="text-sm font-semibold tracking-tight text-foreground capitalize sm:text-base">
          {monthLabel}
        </h2>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2.5 text-xs"
          onClick={onJumpToday}
        >
          Hari ini
        </Button>
      </div>

      <div className="mb-1.5 grid grid-cols-7 text-center">
        {WEEKDAYS.map((dayName) => (
          <div
            key={dayName}
            className="py-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
          >
            {dayName}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1" role="grid" aria-label={`Kalender ${monthLabel}`}>
        {cells.map((cell) => {
          const dayEvents = eventsByDate.get(cell.ymd) ?? [];
          const hasEvents = dayEvents.length > 0;
          const isSelected = selectedDate === cell.ymd;
          const isToday = cell.ymd === todayYmd;
          const uniqueCats = Array.from(new Set(dayEvents.map((ev) => ev.category))).slice(0, 3);
          const ariaLabel = hasEvents
            ? `${formatFullDateLabel(cell.ymd)}, ${dayEvents.length} agenda`
            : formatFullDateLabel(cell.ymd);

          return (
            <button
              key={cell.ymd}
              type="button"
              onClick={() => onSelectDate(cell.ymd)}
              aria-label={ariaLabel}
              aria-pressed={isSelected}
              data-has-events={hasEvents ? 'true' : undefined}
              className={`relative flex h-11 flex-col items-center justify-center rounded-lg text-sm transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                isSelected
                  ? 'bg-primary font-semibold text-primary-foreground shadow-xs'
                  : hasEvents
                    ? 'bg-primary/8 font-medium text-foreground hover:bg-primary/15'
                    : cell.inCurrentMonth
                      ? 'text-foreground hover:bg-muted/70'
                      : 'text-muted-foreground/45 hover:bg-muted/40'
              } ${isToday && !isSelected ? 'ring-1 ring-primary/50' : ''}`}
            >
              <span className="leading-none tabular-nums">{cell.day}</span>
              <span
                className="mt-1 flex h-1.5 items-center justify-center gap-0.5"
                aria-hidden="true"
              >
                {uniqueCats.map((cat) => (
                  <span
                    key={cat}
                    className={`size-1.5 rounded-full ${
                      isSelected ? 'bg-primary-foreground/90' : CATEGORY_DOT_CLASS[cat]
                    }`}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
        {CATEGORY_LEGEND.map((item) => (
          <span key={item.key} className="inline-flex items-center gap-1.5">
            <span
              className={`size-2 rounded-full ${CATEGORY_DOT_CLASS[item.key]}`}
              aria-hidden="true"
            />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
