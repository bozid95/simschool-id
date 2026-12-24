import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { IslamicPattern } from '../home-layouts/shared';
import { SiteCopyright } from '../components/site-copyright';
import { footerGroups, loginHref, portalHref } from '../site-shell-utils';
import {
  LogoMark,
  MobileMenu,
  ContactList,
  LinkColumn,
  NavLinks,
  SearchButton,
} from './shell-parts';
import { type ShellContext, telHref } from './shell-types';

export function MadrasahHeader({ ctx }: { ctx: ShellContext }) {
  const topTagline = ctx.website?.tagline?.trim();
  const hasTopBar = Boolean(topTagline || ctx.website?.phone || ctx.website?.email);
  return (
    <>
      {hasTopBar && (
        <div className="hidden border-b border-white/10 bg-sidebar/95 text-xs text-white/80 lg:block">
          <div className="mx-auto flex h-9 max-w-6xl items-center justify-between gap-4 px-4">
            <span className="truncate font-medium tracking-wide">{topTagline}</span>
            <div className="flex shrink-0 items-center gap-4">
              {ctx.website?.phone && (
                <a href={telHref(ctx.website.phone)} className="hover:text-white hover:underline">
                  {ctx.website.phone}
                </a>
              )}
              {ctx.website?.email && (
                <a href={`mailto:${ctx.website.email}`} className="hover:text-white hover:underline">
                  {ctx.website.email}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="sticky top-0 z-30 overflow-hidden bg-sidebar text-white lg:static">
        <IslamicPattern className="text-white/[0.06]" />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 lg:flex-col lg:justify-center lg:gap-2 lg:py-6">
          <Link
            to={ctx.home}
            className="flex min-h-11 min-w-0 items-center gap-3 lg:flex-col lg:gap-2 lg:text-center"
          >
            <LogoMark
              ctx={ctx}
              className="size-11 rounded-full border-2 border-sidebar-primary bg-white/10 lg:size-16"
              iconClassName="size-6 lg:size-8"
            />
            <span className="min-w-0">
              <span className="block truncate font-serif text-lg font-bold sm:text-2xl lg:text-3xl lg:whitespace-normal">
                {ctx.schoolName}
              </span>
              <span className="hidden text-xs tracking-[0.16em] text-sidebar-primary uppercase sm:block">
                {ctx.tagline}
              </span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            <SearchButton ctx={ctx} className="text-white/85 hover:text-white" />
            <MobileMenu
              ctx={ctx}
              triggerClassName="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white md:inline-flex lg:hidden"
            />
          </div>
        </div>
      </div>
      <header className="sticky top-0 z-30 hidden border-b-2 border-sidebar-primary bg-background/95 backdrop-blur lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4">
          <nav aria-label="Navigasi utama" className="flex items-center gap-1">
            <NavLinks
              ctx={ctx}
              className="flex items-center gap-1"
              linkClassName={(active) =>
                `inline-flex min-h-12 items-center px-3 font-serif text-[15px] font-semibold whitespace-nowrap transition-colors xl:px-4 ${
                  active ? 'text-primary' : 'text-foreground/80 hover:text-primary'
                }`
              }
            />
            <SearchButton ctx={ctx} className="text-foreground/80 hover:text-primary" />
          </nav>
          <span className="mx-2 h-5 w-px bg-border" aria-hidden="true" />
          <Link
            to={portalHref(ctx)}
            className="inline-flex min-h-12 items-center px-2 text-sm font-medium whitespace-nowrap hover:text-primary"
          >
            Portal Siswa
          </Link>
          <Button asChild size="sm" className="rounded-full">
            <Link to={loginHref(ctx)}>Portal Admin</Link>
          </Button>
        </div>
      </header>
    </>
  );
}

export function MadrasahFooter({ ctx }: { ctx: ShellContext }) {
  const groups = footerGroups(ctx);
  const link = 'text-white/80 hover:text-sidebar-primary';
  const title = 'text-xs font-semibold tracking-widest text-sidebar-primary uppercase';
  return (
    <footer
      id="kontak"
      className="relative scroll-mt-20 overflow-hidden border-t-4 border-sidebar-primary bg-sidebar text-white"
    >
      <IslamicPattern className="text-white/[0.05]" />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-3">
          <div className="flex items-center gap-3">
            <LogoMark
              ctx={ctx}
              className="size-12 rounded-full border-2 border-sidebar-primary bg-white/10"
              iconClassName="size-6"
            />
            <div className="font-serif text-xl font-bold">{ctx.schoolName}</div>
          </div>
          <p className="text-sm leading-relaxed text-white/80">{ctx.tagline}</p>
        </div>
        <div className="lg:col-span-2">
          <LinkColumn
            title="Profil"
            links={groups.profile}
            titleClassName={title}
            linkClassName={link}
          />
        </div>
        {groups.directory.length > 0 && (
          <div className="lg:col-span-2">
            <LinkColumn
              title="Direktori"
              links={groups.directory}
              titleClassName={title}
              linkClassName={link}
            />
          </div>
        )}
        <div className="lg:col-span-2">
          <LinkColumn
            title="Layanan"
            links={groups.services}
            titleClassName={title}
            linkClassName={link}
          />
        </div>
        <div className="flex flex-col gap-2.5 lg:col-span-3">
          <div className={title}>Kontak</div>
          <ContactList
            ctx={ctx}
            className="text-white/80"
            iconClassName="text-sidebar-primary"
            linkClassName="hover:text-white"
          />
        </div>
      </div>
      <div className="relative border-t border-white/15 px-4 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-xs text-white/75">
        <SiteCopyright ctx={ctx} />
      </div>
    </footer>
  );
}
