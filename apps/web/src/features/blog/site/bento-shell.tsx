import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { SiteCopyright } from '../components/site-copyright';
import { footerGroups, loginHref, portalHref } from '../site-shell-utils';
import {
  ContactList,
  LinkColumn,
  LogoMark,
  MobileMenu,
  NavLinks,
  SearchButton,
} from './shell-parts';
import type { ShellContext } from './shell-types';

export function BentoHeader({ ctx }: { ctx: ShellContext }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <Link to={ctx.home} className="flex min-h-10 min-w-0 items-center gap-2.5">
          <LogoMark ctx={ctx} className="size-9 rounded-xl" />
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight sm:text-base">
              {ctx.schoolName}
            </div>
          </div>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center rounded-full border border-border/75 bg-muted/45 px-2 py-1 xl:flex"
        >
          <NavLinks
            ctx={ctx}
            className="flex items-center gap-0.5"
            linkClassName={(active) =>
              `inline-flex min-h-8 items-center rounded-full px-3 text-sm font-medium transition-colors ${
                active
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`
            }
          />
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <SearchButton
            ctx={ctx}
            className="rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          />
          <Button
            asChild
            size="sm"
            variant="outline"
            className="hidden h-9 rounded-full px-4 md:inline-flex"
          >
            <Link to={portalHref(ctx)}>Portal Siswa</Link>
          </Button>
          <Button asChild size="sm" className="hidden h-9 rounded-full px-4 md:inline-flex">
            <Link to={loginHref(ctx)}>Portal Admin</Link>
          </Button>
          <MobileMenu ctx={ctx} triggerClassName="rounded-full md:inline-flex xl:hidden" />
        </div>
      </div>
    </header>
  );
}

export function BentoFooter({ ctx }: { ctx: ShellContext }) {
  const groups = footerGroups(ctx);
  const link = 'text-white/70 hover:text-white';
  return (
    <footer id="kontak" className="scroll-mt-20 border-t border-white/10 bg-zinc-950 text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-3">
          <div className="flex items-center gap-2.5 text-base font-bold tracking-tight text-white">
            <LogoMark ctx={ctx} className="size-9 rounded-xl border border-white/15 bg-white/10" />
            {ctx.schoolName}
          </div>
          <p className="text-sm leading-relaxed text-white/70">{ctx.tagline}</p>
        </div>
        <div className="lg:col-span-2">
          <LinkColumn
            title="Profil"
            links={groups.profile}
            titleClassName="text-white"
            linkClassName={link}
          />
        </div>
        {groups.directory.length > 0 && (
          <div className="lg:col-span-2">
            <LinkColumn
              title="Direktori"
              links={groups.directory}
              titleClassName="text-white"
              linkClassName={link}
            />
          </div>
        )}
        <div className="lg:col-span-2">
          <LinkColumn
            title="Layanan"
            links={groups.services}
            titleClassName="text-white"
            linkClassName={link}
          />
        </div>
        <div className="flex flex-col gap-2.5 lg:col-span-3">
          <div className="text-sm font-semibold text-white">Kontak {ctx.terms.unit}</div>
          <ContactList
            ctx={ctx}
            className="text-white/75"
            iconClassName="text-sidebar-primary"
            linkClassName="hover:text-white"
          />
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-xs text-white/75">
        <SiteCopyright ctx={ctx} />
      </div>
    </footer>
  );
}
