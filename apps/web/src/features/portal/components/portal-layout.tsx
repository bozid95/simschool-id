import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, School } from 'lucide-react';
import { useEffect } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router';

import { DemoBanner } from '@/components/layout/demo-banner';
import { Skeleton } from '@/components/ui/skeleton';
import { setAppTimeZone } from '@/lib/format';
import { useLetterhead } from '@/lib/print/use-letterhead';
import { applySchoolTheme } from '@/lib/theme';

import { getPortalMe, portalKeys } from '../api';
import { MobileMoreButton } from './portal-more';
import { bottomBarNav, findNavByPath, PORTAL_NAV, type PortalNavItem } from './portal-nav';
import { formatBadgeCount, usePortalBadges } from './use-portal-badges';

function getBackTarget(pathname: string, alumni: boolean): string | null {
  if (alumni) {
    if (pathname === '/portal/alumni') return null;
    return '/portal/alumni';
  }
  if (pathname === '/portal' || pathname === '/portal/') return null;
  if (pathname.startsWith('/portal/exams/')) return '/portal/exams';
  if (pathname.startsWith('/portal/report-cards/')) return '/portal/report-cards';
  return '/portal';
}

export function PortalLayout() {
  const { pathname } = useLocation();

  const meQ = useQuery({
    queryKey: portalKeys.me,
    queryFn: getPortalMe,
    retry: false,
  });
  const badges = usePortalBadges(
    meQ.data?.modules ?? [],
    !!meQ.data && !meQ.data.alumni && !meQ.data.mustChangePassword,
  );
  useLetterhead('/portal/letterhead', !!meQ.data && !meQ.data.mustChangePassword);

  useEffect(() => {
    if (meQ.data) {
      applySchoolTheme(meQ.data.school.primaryColor, meQ.data.school.accentColor);
      setAppTimeZone(meQ.data.school.timezone);
    }
  }, [meQ.data]);

  if (meQ.isLoading) {
    return (
      <div className="min-h-dvh bg-muted/40">
        <div className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4 bg-background p-4 sm:border-x sm:border-border/60">
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (meQ.isError || !meQ.data) {
    return <Navigate to="/portal/login" replace state={{ from: pathname }} />;
  }

  if (meQ.data.mustChangePassword && pathname !== '/portal/change-password') {
    return <Navigate to="/portal/change-password" replace />;
  }

  const profile = meQ.data;
  if (
    profile.alumni &&
    !pathname.startsWith('/portal/alumni') &&
    !pathname.startsWith('/portal/profile')
  ) {
    return <Navigate to="/portal/alumni" replace />;
  }

  const blocked = PORTAL_NAV.find(
    (item) =>
      pathname.startsWith(item.to) &&
      ((item.module && !profile.modules.includes(item.module)) ||
        (item.alumniOnly && !profile.alumni)),
  );
  if (blocked) return <Navigate to="/portal" replace />;

  const { bar, allServices } = bottomBarNav(profile.modules, profile.alumni);
  const barItems = bar.filter((item) => item.to !== '/portal/profile');
  const profileItem = bar.find((item) => item.to === '/portal/profile');
  const showMore = !profile.alumni && allServices.length > 0;
  const barCount = bar.length + (showMore ? 1 : 0);
  const backTo = getBackTarget(pathname, profile.alumni);
  const activeNav = findNavByPath(pathname);

  return (
    <div className="min-h-dvh bg-muted/40 text-foreground antialiased">
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col bg-linear-to-b from-primary/3 via-background to-muted/20 sm:border-x sm:border-border/60 sm:shadow-sm">
        <DemoBanner />

        <header className="sticky top-0 z-30 border-b border-border/50 bg-background/85 backdrop-blur-lg">
          <div className="flex h-14 items-center justify-between gap-3 px-4">
            {backTo ? (
              <div className="flex min-w-0 items-center gap-2.5">
                <Link
                  to={backTo}
                  aria-label="Kembali"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border/60 bg-background text-foreground transition-colors hover:bg-muted"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
                <div className="min-w-0">
                  <div className="truncate text-sm leading-tight font-semibold">
                    {activeNav?.label ?? profile.school.name}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {profile.school.name}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary">
                  {profile.school.logoUrl ? (
                    <img
                      src={profile.school.logoUrl}
                      alt={profile.school.name}
                      className="size-full bg-background object-contain p-0.5"
                    />
                  ) : (
                    <School className="size-4.5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm leading-tight font-semibold">
                    {profile.school.name}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {profile.alumni ? 'Portal Alumni' : 'Portal Siswa'}
                  </div>
                </div>
              </div>
            )}

            {profile.activeClass && (
              <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                {profile.activeClass.classroomName}
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 pt-4 pb-24">
          <Outlet />
        </main>

        <nav
          aria-label="Navigasi Portal Siswa"
          className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-lg border-t border-border/60 bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-10px_rgb(0_0_0/0.08)] backdrop-blur-lg sm:border-x"
        >
          <div
            className="grid px-1.5"
            style={{ gridTemplateColumns: `repeat(${barCount}, minmax(0, 1fr))` }}
          >
            {barItems.map((item) => (
              <BarLink
                key={item.to}
                item={item}
                badgeCount={item.module ? (badges[item.module]?.count ?? 0) : 0}
              />
            ))}
            {showMore && (
              <MobileMoreButton
                items={allServices}
                barPaths={bar.map((item) => item.to)}
                badges={badges}
              />
            )}
            {profileItem && <BarLink item={profileItem} badgeCount={0} />}
          </div>
        </nav>
      </div>
    </div>
  );
}

function BarLink({ item, badgeCount }: { item: PortalNavItem; badgeCount: number }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
          isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={`relative flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
              isActive ? 'bg-primary/12 text-primary' : ''
            }`}
          >
            <item.icon className="size-4.5" aria-hidden="true" />
            {badgeCount > 0 && (
              <span
                className="absolute top-0 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] leading-none font-bold text-white ring-2 ring-background tabular-nums"
                aria-label={`${badgeCount} perlu tindakan`}
              >
                {formatBadgeCount(badgeCount)}
              </span>
            )}
          </span>
          <span className={isActive ? 'font-semibold' : ''}>{item.shortLabel ?? item.label}</span>
        </>
      )}
    </NavLink>
  );
}
