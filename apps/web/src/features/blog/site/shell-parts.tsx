import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ChevronDown,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
} from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { loginHref, portalHref } from '../site-shell-utils';
import { type ShellContext, telHref } from './shell-types';

export function LogoMark({
  ctx,
  className,
  iconClassName = 'size-5',
}: {
  ctx: ShellContext;
  className?: string;
  iconClassName?: string;
}) {
  if (ctx.logoUrl) {
    return (
      <div
        className={cn(
          'flex shrink-0 items-center justify-center',
          className,
          'rounded-none border-0 bg-transparent p-0 shadow-none ring-0',
        )}
      >
        <img src={ctx.logoUrl} alt="" className="size-full object-contain" />
      </div>
    );
  }
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden bg-sidebar text-sidebar-primary',
        className,
      )}
    >
      <GraduationCap className={iconClassName} aria-hidden="true" />
    </div>
  );
}

export function MobileMenu({
  ctx,
  triggerClassName,
}: {
  ctx: ShellContext;
  triggerClassName?: string;
}) {
  return (
    <Sheet open={ctx.menuOpen} onOpenChange={ctx.setMenuOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className={cn('size-11 shrink-0 md:hidden', triggerClassName)}
          aria-label="Buka menu navigasi"
          aria-expanded={ctx.menuOpen}
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] max-w-sm pb-[env(safe-area-inset-bottom)]">
        <SheetHeader className="border-b">
          <SheetTitle>{ctx.schoolName}</SheetTitle>
          <SheetDescription>Navigasi website {ctx.terms.unit.toLowerCase()}</SheetDescription>
        </SheetHeader>
        <nav aria-label="Menu seluler" className="flex flex-1 flex-col gap-1 overflow-y-auto px-4">
          <button
            type="button"
            aria-label="Cari di website"
            onClick={() => {
              ctx.setMenuOpen(false);
              ctx.openSearch();
            }}
            className="mb-2 flex min-h-11 items-center gap-2.5 rounded-md border bg-muted/40 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
            <span>Cari di website...</span>
          </button>
          {ctx.navItems.map((item) => (
            <div key={`${item.label}-${item.to}`} className="flex flex-col">
              {item.isGroup ? (
                <div className="flex min-h-11 items-center px-3 text-sm font-semibold text-muted-foreground">
                  {item.label}
                </div>
              ) : item.external ? (
                <a
                  href={item.to}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => ctx.setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between rounded-md px-3 text-base font-medium text-foreground hover:bg-muted"
                >
                  <span>{item.label}</span>
                  <ExternalLink className="size-3.5 opacity-60" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  to={item.to}
                  onClick={() => ctx.onNavigate(item.to)}
                  aria-current={item.active ? 'page' : undefined}
                  className={`flex min-h-12 items-center rounded-md px-3 text-base font-medium ${
                    item.active ? 'bg-muted text-primary' : 'text-foreground hover:bg-muted'
                  }`}
                >
                  {item.label}
                </Link>
              )}
              {item.children && item.children.length > 0 && (
                <div className="mb-1 ml-4 flex flex-col gap-0.5 border-l pl-3">
                  {item.children.map((child) =>
                    child.external ? (
                      <a
                        key={`${child.label}-${child.to}`}
                        href={child.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => ctx.setMenuOpen(false)}
                        className="flex min-h-10 items-center justify-between rounded-md px-3 text-sm text-foreground/90 hover:bg-muted"
                      >
                        <span>{child.label}</span>
                        <ExternalLink className="size-3 opacity-60" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        key={`${child.label}-${child.to}`}
                        to={child.to}
                        onClick={() => ctx.onNavigate(child.to)}
                        aria-current={child.active ? 'page' : undefined}
                        className={`flex min-h-10 items-center rounded-md px-3 text-sm ${
                          child.active
                            ? 'bg-muted font-medium text-primary'
                            : 'text-foreground/90 hover:bg-muted'
                        }`}
                      >
                        {child.label}
                      </Link>
                    ),
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="flex flex-col gap-2 border-t p-4">
          <Button asChild size="lg" variant="outline" className="h-11 w-full">
            <Link to={portalHref(ctx)} onClick={() => ctx.setMenuOpen(false)}>
              Portal Siswa
            </Link>
          </Button>
          <Button asChild size="lg" className="h-11 w-full">
            <Link to={loginHref(ctx)} onClick={() => ctx.setMenuOpen(false)}>
              Portal Admin
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SearchButton({ ctx, className }: { ctx: ShellContext; className?: string }) {
  return (
    <button
      type="button"
      aria-label="Cari di website"
      title="Cari di website (Ctrl+K)"
      onClick={ctx.openSearch}
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-md opacity-80 transition-opacity hover:opacity-100',
        className,
      )}
    >
      <Search className="size-4" aria-hidden="true" />
    </button>
  );
}

export function NavLinks({
  ctx,
  className,
  linkClassName,
  separator,
}: {
  ctx: ShellContext;
  className?: string;
  linkClassName: (active: boolean) => string;
  separator?: ReactNode;
}) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!openKey) return;
    const onDown = (e: MouseEvent) => {
      if (listRef.current && !listRef.current.contains(e.target as Node)) setOpenKey(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenKey(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openKey]);

  return (
    <ul ref={listRef} className={className}>
      {ctx.navItems.map((item, idx) => {
        const key = `${item.label}-${item.to}`;
        const hasKids = Boolean(item.children && item.children.length > 0);
        const isOpen = hasKids && openKey === key;
        const chevron = hasKids && (
          <ChevronDown
            className={cn(
              'size-3.5 opacity-70 transition-transform group-hover:rotate-180',
              isOpen && 'rotate-180',
            )}
            aria-hidden="true"
          />
        );
        return (
          <li key={key} className={cn('relative flex items-center', hasKids && 'group')}>
            {idx > 0 && separator}
            {item.isGroup ? (
              <button
                type="button"
                aria-haspopup={hasKids ? 'menu' : undefined}
                aria-expanded={hasKids ? isOpen : undefined}
                onClick={() => hasKids && setOpenKey(isOpen ? null : key)}
                className={cn(
                  'inline-flex items-center gap-1 whitespace-nowrap',
                  linkClassName(item.active),
                )}
              >
                {item.label}
                {chevron}
              </button>
            ) : item.external ? (
              <a
                href={item.to}
                target="_blank"
                rel="noopener noreferrer"
                aria-haspopup={hasKids ? 'menu' : undefined}
                aria-expanded={hasKids ? isOpen : undefined}
                onClick={(e) => {
                  if (hasKids && !isOpen) {
                    e.preventDefault();
                    setOpenKey(key);
                  } else {
                    setOpenKey(null);
                  }
                }}
                className={cn(
                  'inline-flex items-center gap-1 whitespace-nowrap',
                  linkClassName(false),
                )}
              >
                {item.label}
                {chevron}
              </a>
            ) : (
              <Link
                to={item.to}
                aria-haspopup={hasKids ? 'menu' : undefined}
                aria-expanded={hasKids ? isOpen : undefined}
                onClick={(e) => {
                  if (hasKids && !isOpen) {
                    e.preventDefault();
                    setOpenKey(key);
                  } else {
                    setOpenKey(null);
                    ctx.onNavigate(item.to);
                  }
                }}
                aria-current={item.active ? 'page' : undefined}
                className={cn(
                  'inline-flex items-center gap-1 whitespace-nowrap',
                  linkClassName(item.active),
                )}
              >
                {item.label}
                {chevron}
              </Link>
            )}
            {hasKids && (
              <div
                className={cn(
                  'absolute top-full left-0 z-50 min-w-48 pt-1.5 transition-all duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100',
                  isOpen ? 'visible opacity-100' : 'invisible opacity-0',
                )}
              >
                <ul
                  role="menu"
                  className="flex flex-col rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-lg"
                >
                  {item.children!.map((child) => (
                    <li key={`${child.label}-${child.to}`} role="none">
                      {child.external ? (
                        <a
                          role="menuitem"
                          href={child.to}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setOpenKey(null)}
                          className="flex items-center justify-between rounded-md px-3 py-2 text-sm text-popover-foreground transition-colors hover:bg-muted"
                        >
                          <span>{child.label}</span>
                          <ExternalLink className="size-3 opacity-60" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          role="menuitem"
                          to={child.to}
                          onClick={() => {
                            setOpenKey(null);
                            ctx.onNavigate(child.to);
                          }}
                          className={`block rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted ${
                            child.active
                              ? 'bg-muted/70 font-medium text-primary'
                              : 'text-popover-foreground'
                          }`}
                        >
                          {child.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

type SocialKey = 'instagram' | 'youtube' | 'tiktok' | 'facebook';

const SOCIAL_PATHS: Record<SocialKey, ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="M10 9.5 15 12l-5 2.5v-5Z" fill="currentColor" stroke="none" />
    </>
  ),
  tiktok: <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />,
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
};

function SocialSvg({ kind }: { kind: SocialKey }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
      aria-hidden="true"
    >
      {SOCIAL_PATHS[kind]}
    </svg>
  );
}

export function ContactList({
  ctx,
  className,
  iconClassName,
  linkClassName,
}: {
  ctx: ShellContext;
  className?: string;
  iconClassName?: string;
  linkClassName?: string;
}) {
  const w = ctx.website;
  const waDigits = (w?.whatsappNumber ?? '').replace(/\D/g, '');
  const waNormalized = waDigits.startsWith('0') ? `62${waDigits.slice(1)}` : waDigits;
  const waHref = waNormalized ? `https://wa.me/${waNormalized}` : '';
  const socials = (
    [
      ['instagram', 'Instagram', w?.socialInstagram],
      ['youtube', 'YouTube', w?.socialYoutube],
      ['tiktok', 'TikTok', w?.socialTiktok],
      ['facebook', 'Facebook', w?.socialFacebook],
    ] as [SocialKey, string, string | undefined][]
  )
    .filter((entry): entry is [SocialKey, string, string] => Boolean(entry[2]?.trim()))
    .map(([kind, label, url]) => ({ kind, label, url: url.trim() }));

  if (!w || !(w.address || w.phone || waHref || w.email || socials.length > 0)) return null;
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {(w.address || w.phone || waHref || w.email) && (
        <ul className="flex flex-col gap-2.5 text-sm">
          {w.address && (
            <li className="flex items-start gap-2">
              <MapPin className={cn('mt-0.5 size-4 shrink-0', iconClassName)} aria-hidden="true" />
              <span className="wrap-break-word">{w.address}</span>
            </li>
          )}
          {w.phone && (
            <li className="flex items-center gap-2">
              <Phone className={cn('size-4 shrink-0', iconClassName)} aria-hidden="true" />
              <a href={telHref(w.phone)} className={cn('hover:underline', linkClassName)}>
                {w.phone}
              </a>
            </li>
          )}
          {waHref && (
            <li className="flex items-center gap-2">
              <MessageCircle className={cn('size-4 shrink-0', iconClassName)} aria-hidden="true" />
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn('hover:underline', linkClassName)}
              >
                WhatsApp: {w.whatsappNumber}
              </a>
            </li>
          )}
          {w.email && (
            <li className="flex items-center gap-2">
              <Mail className={cn('size-4 shrink-0', iconClassName)} aria-hidden="true" />
              <a
                href={`mailto:${w.email}`}
                className={cn('break-all hover:underline', linkClassName)}
              >
                {w.email}
              </a>
            </li>
          )}
        </ul>
      )}
      {socials.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {socials.map((s) => (
            <a
              key={s.kind}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              title={s.label}
              className="inline-flex size-9 items-center justify-center rounded-full border border-current/30 opacity-90 transition-all hover:scale-105 hover:border-current/70 hover:bg-current/10 hover:opacity-100"
            >
              <SocialSvg kind={s.kind} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function LinkColumn({
  title,
  links,
  titleClassName,
  linkClassName,
}: {
  title: string;
  links: { to: string; label: string }[];
  titleClassName?: string;
  linkClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className={cn('mb-1 font-semibold', titleClassName)}>{title}</div>
      <ul className="flex flex-col gap-1.5">
        {links.map((l) => (
          <li key={l.to + l.label}>
            <Link
              to={l.to}
              className={cn(
                'inline-flex min-h-9 items-center transition-opacity hover:underline md:min-h-7',
                linkClassName,
              )}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
