import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';

import { softCard } from '../styles';

export function PortalPageHeader({
  description,
  action,
}: {
  title?: string;
  description?: string;
  backTo?: string;
  backLabel?: string;
  action?: ReactNode;
}) {
  if (!description && !action) return null;
  return (
    <div className="flex items-center justify-between gap-3 px-0.5">
      {description ? (
        <p className="min-w-0 text-xs leading-relaxed text-muted-foreground">{description}</p>
      ) : (
        <span />
      )}
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function PortalEmpty({
  icon: Icon,
  title,
  description,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  compact?: boolean;
}) {
  return (
    <Card
      size="sm"
      className={`${softCard} items-center gap-2 px-6 text-center ${compact ? 'py-7' : 'py-10'}`}
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/8 text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">{description}</p>
      )}
    </Card>
  );
}

export type StatusTone = 'attention' | 'success' | 'neutral';
