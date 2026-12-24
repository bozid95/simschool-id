import { useMemo } from 'react';

import { normalizeImageUrl } from '@/features/blog/types';
import { cn } from '@/lib/utils';

export type PartnerMarqueeItem = {
  id: string;
  name: string;
  logoUrl?: string | null;
  category?: string;
  websiteUrl?: string;
};

function getMonogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return 'MT';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function isSafeHttpUrl(raw: string | undefined): raw is string {
  return Boolean(raw && /^https?:\/\/\S+$/i.test(raw.trim()));
}

function PartnerCard({
  partner,
  accentColor,
}: {
  partner: PartnerMarqueeItem;
  accentColor?: string;
}) {
  const logoSrc = normalizeImageUrl(partner.logoUrl);
  const href = isSafeHttpUrl(partner.websiteUrl) ? partner.websiteUrl.trim() : null;

  const cardInner = (
    <div
      className={cn(
        'group/partner flex w-[144px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-3 text-center shadow-xs transition-all duration-200 sm:w-[184px] sm:gap-2.5 sm:px-4 sm:py-4',
        href ? 'hover:border-primary/45 hover:shadow-md' : 'hover:border-border hover:shadow-sm',
      )}
    >
      <div className="flex h-10 w-full items-center justify-center sm:h-12">
        {logoSrc ? (
          <img
            src={logoSrc}
            alt={partner.name}
            loading="lazy"
            className="h-9 max-w-[116px] object-contain opacity-90 grayscale-[25%] transition-all duration-200 group-hover/partner:opacity-100 group-hover/partner:grayscale-0 sm:h-12 sm:max-w-[136px]"
          />
        ) : (
          <span
            className="flex size-11 items-center justify-center rounded-xl border border-border/60 bg-muted/60 text-xs font-bold tracking-wider text-foreground/80"
            style={accentColor ? { color: accentColor } : undefined}
            aria-hidden="true"
          >
            {getMonogram(partner.name)}
          </span>
        )}
      </div>

      <p
        className="w-full truncate text-xs font-semibold text-foreground/90 sm:text-sm"
        title={partner.name}
      >
        {partner.name}
      </p>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="block rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label={partner.name}
      >
        {cardInner}
      </a>
    );
  }

  return cardInner;
}

export function PartnerLogoMarquee({
  partners,
  title,
  eyebrow = 'Jejaring & Kolaborasi',
  surfaceClass = 'bg-background',
  accentColor,
  id,
}: {
  partners: PartnerMarqueeItem[];
  title?: string;
  eyebrow?: string;
  surfaceClass?: string;
  accentColor?: string;
  id?: string;
}) {
  const validPartners = useMemo(() => partners.filter((p) => p.name.trim().length > 0), [partners]);

  const trackItems = useMemo(() => {
    if (validPartners.length === 0) return [];
    const repeatCount = Math.max(1, Math.ceil(8 / validPartners.length));
    const singleHalf: Array<{ key: string; partner: PartnerMarqueeItem }> = [];
    for (let r = 0; r < repeatCount; r += 1) {
      for (const p of validPartners) {
        singleHalf.push({ key: `${r}-${p.id}`, partner: p });
      }
    }
    return singleHalf;
  }, [validPartners]);

  if (validPartners.length === 0) return null;

  const heading = title?.trim() || 'Mitra & Kerja Sama';
  const durationSeconds = Math.max(24, Math.round(trackItems.length * 4.2));

  return (
    <section
      id={id}
      aria-label={heading}
      className={cn('overflow-hidden border-t border-border/60 py-14 sm:py-16', surfaceClass)}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 text-center">
          <p
            className="text-xs font-semibold tracking-[0.16em] text-primary uppercase"
            style={accentColor ? { color: accentColor } : undefined}
          >
            {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {heading}
          </h2>
        </div>
      </div>

      <div className="simschool-marquee simschool-marquee-mask relative mx-auto max-w-7xl overflow-hidden py-1">
        <div
          className="simschool-marquee-track"
          style={{ animationDuration: `${durationSeconds}s` }}
        >
          <div className="flex shrink-0 items-center gap-3 pr-3 sm:gap-4 sm:pr-4">
            {trackItems.map(({ key, partner }) => (
              <PartnerCard key={`a-${key}`} partner={partner} accentColor={accentColor} />
            ))}
          </div>
          <div
            className="flex shrink-0 items-center gap-3 pr-3 sm:gap-4 sm:pr-4"
            aria-hidden="true"
          >
            {trackItems.map(({ key, partner }) => (
              <PartnerCard key={`b-${key}`} partner={partner} accentColor={accentColor} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
