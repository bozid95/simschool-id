import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

import { cn } from 'cn';

import type { PortalNavItem } from './portal-nav';
import { formatBadgeCount, usePortalBadges } from './use-portal-badges';

export function PortalServices({ items, modules }: { items: PortalNavItem[]; modules: string[] }) {
  const badges = usePortalBadges(modules);
  if (!items.length) return null;

  const attentionAlerts = items
    .map((item) => {
      const b = item.module ? badges[item.module] : undefined;
      return b && b.count > 0 ? { item, badge: b } : null;
    })
    .filter(
      (entry): entry is { item: PortalNavItem; badge: { count: number; text: string } } =>
        entry !== null,
    );

  return (
    <section className="flex flex-col gap-3" aria-labelledby="services-heading">
      <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="services-heading" className="text-sm font-semibold text-foreground">
            Layanan Siswa
          </h2>
          <span className="text-[11px] text-muted-foreground">{items.length} layanan aktif</span>
        </div>

        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {items.map((item) => {
            const badge = item.module ? badges[item.module] : undefined;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col items-center gap-1.5 rounded-xl p-1 text-center transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span
                  className={cn(
                    'relative flex size-12 items-center justify-center rounded-2xl shadow-2xs transition-transform group-active:scale-95',
                    item.iconBg,
                  )}
                >
                  <item.icon className="size-5" aria-hidden="true" />
                  {badge && badge.count > 0 && (
                    <span
                      className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] leading-none font-bold text-white ring-2 ring-card tabular-nums"
                      aria-label={`${badge.count} perlu tindakan`}
                    >
                      {formatBadgeCount(badge.count)}
                    </span>
                  )}
                </span>
                <span className="line-clamp-1 w-full text-[11px] leading-tight font-medium text-foreground/90">
                  {item.shortLabel ?? item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {attentionAlerts.length > 0 && (
        <div className="flex flex-col gap-2">
          {attentionAlerts.map(({ item, badge }) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-amber-950 transition-colors hover:bg-amber-100/70 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-xl',
                  item.iconBg,
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 text-xs font-medium">{badge.text}</span>
              <ChevronRight className="size-4 shrink-0 opacity-60" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
