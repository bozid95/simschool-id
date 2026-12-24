import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { cn } from '@/lib/utils';

import type { ThemeTokens } from './home-community-showcase-utils';

export function SectionHeader({
  eyebrow,
  title,
  href,
  linkLabel,
  theme,
  compact = false,
}: {
  eyebrow: string;
  title: string;
  href: string;
  linkLabel: string;
  theme: ThemeTokens;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <span
          className={cn(
            'text-[11px] font-semibold tracking-[0.14em] uppercase',
            theme.eyebrow,
          )}
        >
          {eyebrow}
        </span>
        <h2
          className={cn(
            'text-foreground',
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl',
            theme.heading,
          )}
        >
          {title}
        </h2>
      </div>
      <Link
        to={href}
        className={cn(
          'group inline-flex items-center gap-1 text-xs font-medium hover:underline sm:text-sm',
          theme.eyebrow,
        )}
      >
        <span>{linkLabel}</span>
        <ArrowRight
          className="size-3.5 transition-transform group-hover:translate-x-0.5 sm:size-4"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
