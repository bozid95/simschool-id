import * as React from 'react';
import { CalendarDays } from 'lucide-react';
import { cn } from 'cn';

import { Input } from '@/components/ui/input';
import { formatDateId } from '@/features/core/types';

type DateInputProps = Omit<React.ComponentProps<'input'>, 'type'>;

/**
 * Input tanggal dengan tampilan format Indonesia (mis. "1 Jul 2026"),
 * tetap memakai date picker native lewat input date transparan di atasnya.
 */
export function DateInput({ className, id, value, disabled, onClick, ...props }: DateInputProps) {
  const ymd = typeof value === 'string' ? value.slice(0, 10) : '';
  const display = ymd ? formatDateId(ymd) : '';

  return (
    <div className="relative">
      <input
        id={id}
        type="date"
        value={ymd}
        disabled={disabled}
        {...props}
        onClick={(e) => {
          onClick?.(e);
          if (!disabled) {
            try {
              e.currentTarget.showPicker?.();
            } catch {
              // Beberapa browser menolak showPicker(); picker native tetap bisa dibuka manual.
            }
          }
        }}
        className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <Input
        type="text"
        value={display}
        placeholder="Pilih tanggal"
        readOnly
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        className={cn(
          'pointer-events-none pr-9 peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50',
          className,
        )}
      />
      <CalendarDays
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
    </div>
  );
}
