import { LayoutGrid } from 'lucide-react';
import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from 'cn';

import { groupServicesByCategory, type PortalNavItem } from './portal-nav';
import { formatBadgeCount, type PortalModuleBadge } from './use-portal-badges';

export function MobileMoreButton({
  items,
  barPaths,
  badges,
}: {
  items: PortalNavItem[];
  barPaths: string[];
  badges: Record<string, PortalModuleBadge>;
}) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const active = items.some(
    (item) =>
      !barPaths.includes(item.to) && (pathname === item.to || pathname.startsWith(`${item.to}/`)),
  );
  const groups = groupServicesByCategory(items);

  const hiddenBadgeCount = items.reduce((sum, item) => {
    if (barPaths.includes(item.to) || !item.module) return sum;
    return sum + (badges[item.module]?.count ?? 0);
  }, 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          'flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
          active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <span
          className={cn(
            'relative flex h-8 w-12 items-center justify-center rounded-full transition-colors',
            active && 'bg-primary/12 text-primary',
          )}
        >
          <LayoutGrid className="size-4.5" aria-hidden="true" />
          {hiddenBadgeCount > 0 && (
            <span
              className="absolute top-0 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] leading-none font-bold text-white ring-2 ring-background tabular-nums"
              aria-label={`${hiddenBadgeCount} layanan perlu tindakan`}
            >
              {formatBadgeCount(hiddenBadgeCount)}
            </span>
          )}
        </span>
        <span className={active ? 'font-semibold' : ''}>Layanan</span>
      </button>

      <SheetContent
        side="bottom"
        className="mx-auto max-h-[82dvh] max-w-lg overflow-y-auto rounded-t-3xl px-4 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto mt-1 h-1.5 w-10 rounded-full bg-muted" aria-hidden="true" />
        <SheetHeader className="px-1 pb-2 text-left">
          <SheetTitle className="text-base">Semua Layanan Siswa</SheetTitle>
          <SheetDescription className="text-xs">
            Pilih layanan sekolah yang ingin dibuka.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-5 pb-2">
          {groups.map((group) => (
            <section key={group.key}>
              <h3 className="mb-2.5 px-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {group.label}
              </h3>
              <ul className="grid grid-cols-4 gap-x-2 gap-y-3.5">
                {group.items.map((item) => {
                  const badge = item.module ? badges[item.module] : undefined;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex flex-col items-center gap-1.5 rounded-2xl p-1.5 text-center transition-colors hover:bg-muted/60',
                            isActive && 'bg-primary/8',
                          )
                        }
                      >
                        <span
                          className={cn(
                            'relative flex size-12 items-center justify-center rounded-2xl shadow-2xs transition-transform active:scale-95',
                            item.iconBg,
                          )}
                        >
                          <item.icon className="size-5" aria-hidden="true" />
                          {badge && badge.count > 0 && (
                            <span
                              className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] leading-none font-bold text-white ring-2 ring-background tabular-nums"
                              aria-label={`${badge.count} perlu tindakan`}
                            >
                              {formatBadgeCount(badge.count)}
                            </span>
                          )}
                        </span>
                        <span className="line-clamp-2 text-[11px] leading-tight font-medium text-foreground">
                          {item.shortLabel ?? item.label}
                        </span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
