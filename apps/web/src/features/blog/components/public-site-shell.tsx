import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Link, useLocation } from 'react-router';

import { applySchoolFavicon } from '@/lib/seo';
import { customDomainRedirectUrl, siteBase, siteHome } from '@/lib/site-host';
import { applySchoolTheme } from '@/lib/theme';

import { getPublicWebsiteHome } from '../api';
import { PublicSiteSearchDialog } from './public-site-search-dialog';
import {
  renderSanitizedCustomBlock,
  sanitizeAndScopeSiteCss,
} from '../home-layouts/custom-template-utils';
import {
  GradientFooter,
  GradientHeader,
  MinimalFooter,
  MinimalHeader,
  NatureFooter,
  NatureHeader,
  PlayfulFooter,
  PlayfulHeader,
  PrestigeFooter,
  PrestigeHeader,
} from './site-shell-themes';
import { getInstitutionTerms, leaderTitle, resolvePrograms } from '../site-terms';
import type { WebsiteConfig, WebsiteLayoutPreset } from '../types';
import { BentoHeader, BentoFooter } from '../site/bento-shell';
import { ClassicHeader, ClassicFooter } from '../site/classic-shell';
import { MadrasahHeader, MadrasahFooter } from '../site/madrasah-shell';
import { ModernHeader, ModernFooter } from '../site/modern-shell';
import { PortalHeader, PortalFooter } from '../site/portal-shell';
import type { ShellContext } from '../site/shell-types';
import { VocationalHeader, VocationalFooter } from '../site/vocational-shell';

type PublicSiteShellProps = {
  schoolSlug: string;
  schoolName?: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  activeNav: 'home' | 'blog' | 'ppdb' | 'agenda' | 'guru' | 'ekskul' | 'prestasi' | 'unduhan';
  website?: WebsiteConfig;
  majors?: { code: string; name: string }[];
  activeAcademicYear?: string | null;
  ppdbOpen?: boolean;
  children: ReactNode;
};

const SHELL_VARIANTS: Record<
  WebsiteLayoutPreset,
  {
    Header: (p: { ctx: ShellContext }) => ReactNode;
    Footer: (p: { ctx: ShellContext }) => ReactNode;
    page: string;
  }
> = {
  classic: { Header: ClassicHeader, Footer: ClassicFooter, page: 'bg-background' },
  'modern-split': { Header: ModernHeader, Footer: ModernFooter, page: 'bg-background' },
  portal: { Header: PortalHeader, Footer: PortalFooter, page: 'bg-background' },
  vocational: { Header: VocationalHeader, Footer: VocationalFooter, page: 'bg-zinc-50' },
  madrasah: { Header: MadrasahHeader, Footer: MadrasahFooter, page: 'bg-[#fbfaf6]' },
  minimal: { Header: MinimalHeader, Footer: MinimalFooter, page: 'bg-white' },
  playful: { Header: PlayfulHeader, Footer: PlayfulFooter, page: 'bg-[#fffaf0]' },
  prestige: { Header: PrestigeHeader, Footer: PrestigeFooter, page: 'bg-[#faf8f3]' },
  nature: { Header: NatureHeader, Footer: NatureFooter, page: 'bg-[#f6f4ec]' },
  gradient: { Header: GradientHeader, Footer: GradientFooter, page: 'bg-slate-50' },
  pkbm: { Header: ClassicHeader, Footer: ClassicFooter, page: 'bg-[#f3f8f9]' },
  bento: { Header: BentoHeader, Footer: BentoFooter, page: 'bg-background' },
};

export function PublicSiteShell({
  schoolSlug,
  schoolName = 'Website Sekolah',
  logoUrl,
  primaryColor,
  accentColor,
  activeNav,
  website: websiteProp,
  majors: majorsProp,
  activeAcademicYear: activeYearProp,
  ppdbOpen: ppdbOpenProp,
  children,
}: PublicSiteShellProps) {
  const base = siteBase(schoolSlug);
  const home = siteHome(schoolSlug);
  const isHome = activeNav === 'home';
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dismissedAnnouncementKey, setDismissedAnnouncementKey] = useState<string | null>(null);
  const { hash, pathname } = useLocation();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { data: shellHome } = useQuery({
    queryKey: ['public-website-home', schoolSlug],
    queryFn: () => getPublicWebsiteHome(schoolSlug),
    enabled: !!schoolSlug,
    staleTime: 60 * 1000,
  });

  const redirectTo = customDomainRedirectUrl(schoolSlug, shellHome?.school.customDomain);
  useEffect(() => {
    if (redirectTo) window.location.replace(redirectTo);
  }, [redirectTo]);

  const website = websiteProp ?? shellHome?.website;
  const rawMajors = (majorsProp ?? shellHome?.majors ?? []).map((m) => ({
    imageUrl: null,
    summary: '',
    ...m,
  }));
  const activeAcademicYear = activeYearProp ?? shellHome?.stats.activeAcademicYear;
  const ppdbOpen = ppdbOpenProp ?? shellHome?.ppdbOpen ?? false;
  const { items: majors, terms } = resolvePrograms(
    website,
    rawMajors,
    getInstitutionTerms(website?.institutionType),
  );
  const hasPrincipal = !!(website?.principalName || website?.principalMessage);
  const hasVisionMission = !!(website?.vision || website?.missions.length);
  const variant = SHELL_VARIANTS[website?.layoutPreset ?? 'classic'] ?? SHELL_VARIANTS.classic;

  useEffect(() => {
    applySchoolTheme(primaryColor, accentColor);
    applySchoolFavicon(logoUrl);
  }, [primaryColor, accentColor, logoUrl]);

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const raf = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [hash]);

  const onNavigate = (to: string) => {
    setMenuOpen(false);
    const hashIdx = to.indexOf('#');
    if (hashIdx !== -1 && isHome) {
      const id = to.slice(hashIdx + 1);
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (to === home && isHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const defaultNavItems = [
    { to: home, label: 'Beranda', active: isHome },
    ...(hasPrincipal ? [{ to: `${home}#sambutan`, label: 'Sambutan', active: false }] : []),
    ...(hasVisionMission ? [{ to: `${home}#visi-misi`, label: 'Visi & Misi', active: false }] : []),
    ...(majors.length > 0 ? [{ to: `${home}#program`, label: terms.program, active: false }] : []),
    { to: `${base}/blog`, label: 'Berita', active: activeNav === 'blog' },
    ...((website?.events?.length ?? 0) > 0
      ? [{ to: `${base}/agenda`, label: 'Agenda', active: activeNav === 'agenda' }]
      : []),
    ...((shellHome?.publicTeachers?.length ?? 0) > 0 && website?.showTeachersPublic !== false
      ? [{ to: `${base}/guru`, label: 'PTK', active: activeNav === 'guru' }]
      : []),
    ...((shellHome?.publicExtracurriculars?.length ?? 0) > 0 &&
    website?.showExtracurricularsPublic !== false
      ? [{ to: `${base}/ekskul`, label: 'Ekskul', active: activeNav === 'ekskul' }]
      : []),
    ...((website?.achievements?.length ?? 0) > 0
      ? [{ to: `${base}/prestasi`, label: 'Prestasi', active: activeNav === 'prestasi' }]
      : []),
    ...((website?.albums?.length ?? 0) > 0
      ? [{ to: `${base}/galeri`, label: 'Galeri', active: false }]
      : []),
    ...((website?.downloads?.length ?? 0) > 0
      ? [{ to: `${base}/unduhan`, label: 'Unduhan', active: activeNav === 'unduhan' }]
      : []),
    ...(website?.pages ?? [])
      .filter((p) => p.showInNav && p.slug && p.title)
      .slice(0, 4)
      .map((p) => ({ to: `${base}/p/${p.slug}`, label: p.title, active: false })),
    ...(ppdbOpen ? [{ to: `${base}/ppdb`, label: 'SPMB', active: activeNav === 'ppdb' }] : []),
  ];

  const resolveNavTarget = (
    label: string,
    target: string,
  ): {
    to: string;
    label: string;
    active: boolean;
    external?: boolean;
    isGroup?: boolean;
  } | null => {
    const t = target.trim();
    if (t === 'group') return { to: '#menu-group', label, active: false, isGroup: true };
    if (t === 'home') return { to: home, label, active: isHome };
    if (t === 'sambutan') {
      return hasPrincipal ? { to: `${home}#sambutan`, label, active: false } : null;
    }
    if (t === 'visi-misi') {
      return hasVisionMission ? { to: `${home}#visi-misi`, label, active: false } : null;
    }
    if (t === 'program') {
      return majors.length > 0 || (website?.programs?.length ?? 0) > 0
        ? { to: `${home}#program`, label, active: false }
        : null;
    }
    if (t === 'blog') return { to: `${base}/blog`, label, active: activeNav === 'blog' };
    if (t === 'agenda') return { to: `${base}/agenda`, label, active: activeNav === 'agenda' };
    if (t === 'guru') return { to: `${base}/guru`, label, active: activeNav === 'guru' };
    if (t === 'ekskul') return { to: `${base}/ekskul`, label, active: activeNav === 'ekskul' };
    if (t === 'prestasi') {
      return { to: `${base}/prestasi`, label, active: activeNav === 'prestasi' };
    }
    if (t === 'galeri') return { to: `${base}/galeri`, label, active: false };
    if (t === 'unduhan') return { to: `${base}/unduhan`, label, active: activeNav === 'unduhan' };
    if (t === 'ppdb') {
      return ppdbOpen ? { to: `${base}/ppdb`, label, active: activeNav === 'ppdb' } : null;
    }
    if (t.startsWith('page:')) {
      const slug = t.slice(5);
      return slug ? { to: `${base}/p/${slug}`, label, active: false } : null;
    }
    if (/^https?:\/\/\S+$/i.test(t)) {
      return { to: t, label, active: false, external: true };
    }
    return null;
  };

  const customNavItems =
    (website?.navItems?.length ?? 0) > 0
      ? (() => {
          const visible = (website?.navItems ?? []).filter(
            (item) => item.visible !== false && item.label.trim() && item.target.trim(),
          );
          const childrenMap = new Map<string, ShellContext['navItems']>();
          for (const item of visible) {
            if (!item.parentId) continue;
            const resolved = resolveNavTarget(item.label, item.target);
            if (!resolved || resolved.isGroup) continue;
            const list = childrenMap.get(item.parentId) ?? [];
            list.push(resolved);
            childrenMap.set(item.parentId, list);
          }
          const roots: ShellContext['navItems'] = [];
          for (const item of visible) {
            if (item.parentId) continue;
            const resolved = resolveNavTarget(item.label, item.target);
            if (!resolved) continue;
            const kids = childrenMap.get(item.id) ?? [];
            if (resolved.isGroup && kids.length === 0) continue;
            roots.push(
              kids.length > 0
                ? {
                    ...resolved,
                    active: resolved.active || kids.some((k) => k.active),
                    children: kids,
                  }
                : resolved,
            );
          }
          return roots;
        })()
      : null;

  const navFallback =
    defaultNavItems.length > 6
      ? [
          ...defaultNavItems.slice(0, 5),
          {
            to: '#menu-group',
            label: 'Lainnya',
            active: defaultNavItems.slice(5).some((i) => i.active),
            isGroup: true,
            children: defaultNavItems.slice(5),
          },
        ]
      : defaultNavItems;

  const ctx: ShellContext = {
    base,
    home,
    slug: schoolSlug,
    schoolName,
    logoUrl,
    tagline: website?.tagline || `Website Resmi ${terms.unit}`,
    website,
    majors,
    activeAcademicYear,
    ppdbOpen,
    terms,
    leader: website ? leaderTitle(website, terms) : terms.leader,
    hasPrincipal,
    hasVisionMission,
    navItems: customNavItems ?? navFallback,
    onNavigate,
    menuOpen,
    setMenuOpen,
    openSearch: () => setSearchOpen(true),
  };

  const { Header, Footer } = variant;
  const scopedSiteCss = website?.customCss?.trim()
    ? sanitizeAndScopeSiteCss(website.customCss, { primaryColor, accentColor })
    : '';
  const shellCtxData = {
    school: {
      name: schoolName,
      slug: schoolSlug,
      logoUrl: logoUrl ?? '',
      primaryColor: primaryColor ?? '#172554',
      accentColor: accentColor ?? '#d97706',
    },
    website: {
      tagline: ctx.tagline,
      address: website?.address ?? '',
      phone: website?.phone ?? '',
      email: website?.email ?? '',
      socialInstagram: website?.socialInstagram ?? '',
      socialYoutube: website?.socialYoutube ?? '',
      socialTiktok: website?.socialTiktok ?? '',
      socialFacebook: website?.socialFacebook ?? '',
      whatsappNumber: website?.whatsappNumber ?? '',
    },
    terms: {
      unit: terms.unit,
      program: terms.program,
    },
    homeUrl: home,
    blogUrl: `${base}/blog`,
    ppdbUrl: `${base}/ppdb`,
    agendaUrl: `${base}/agenda`,
    teachersUrl: `${base}/guru`,
    extracurricularsUrl: `${base}/ekskul`,
    achievementsUrl: `${base}/prestasi`,
    downloadsUrl: `${base}/unduhan`,
    galleryUrl: `${base}/galeri`,
    ppdbOpen,
  };
  const customHeaderHtml = website?.customHeaderHtml?.trim()
    ? renderSanitizedCustomBlock(website.customHeaderHtml, shellCtxData)
    : '';
  const customFooterHtml = website?.customFooterHtml?.trim()
    ? renderSanitizedCustomBlock(website.customFooterHtml, shellCtxData)
    : '';

  const waDigits = (website?.whatsappNumber ?? '').replace(/\D/g, '');
  const waNormalized = waDigits.startsWith('0') ? `62${waDigits.slice(1)}` : waDigits;
  const waHref = waNormalized
    ? `https://wa.me/${waNormalized}${website?.whatsappMessage?.trim() ? `?text=${encodeURIComponent(website.whatsappMessage.trim())}` : ''}`
    : '';

  const ann = website?.announcement;
  const annText = ann?.text?.trim() ?? '';
  const annExpiresAt = ann?.expiresAt?.trim() ?? '';
  const todayYmd = new Date().toLocaleDateString('sv-SE');
  const annKey = `${annText}|${ann?.linkUrl ?? ''}|${annExpiresAt}`;
  const showAnnouncement =
    !!ann?.enabled &&
    annText.length > 0 &&
    (!annExpiresAt || annExpiresAt >= todayYmd) &&
    dismissedAnnouncementKey !== annKey;
  const annLinkUrl = ann?.linkUrl?.trim() ?? '';
  const annLinkLabel = ann?.linkLabel?.trim() || 'Selengkapnya';
  const annIsExternal = /^https?:\/\//i.test(annLinkUrl);
  const annResolvedInternal =
    annLinkUrl && !annIsExternal
      ? `${base}${annLinkUrl.startsWith('/') ? annLinkUrl : `/${annLinkUrl}`}`
      : '';

  return (
    <div
      className={`simschool-custom-site flex min-h-svh flex-col text-foreground antialiased ${variant.page}`}
    >
      {scopedSiteCss && <style>{scopedSiteCss}</style>}
      {showAnnouncement && (
        <div
          role="region"
          aria-label="Pengumuman penting"
          className="relative z-30 text-white"
          style={{ backgroundColor: primaryColor || 'var(--primary)' }}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2 pr-10 text-xs font-medium sm:text-sm">
            <p className="truncate text-center">{annText}</p>
            {annLinkUrl &&
              (annIsExternal ? (
                <a
                  href={annLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full px-3 py-0.5 text-xs font-semibold text-zinc-950 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accentColor || '#fbbf24' }}
                >
                  {annLinkLabel}
                </a>
              ) : (
                <Link
                  to={annResolvedInternal}
                  className="shrink-0 rounded-full px-3 py-0.5 text-xs font-semibold text-zinc-950 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accentColor || '#fbbf24' }}
                >
                  {annLinkLabel}
                </Link>
              ))}
            <button
              type="button"
              aria-label="Tutup pengumuman"
              onClick={() => setDismissedAnnouncementKey(annKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      <div
        className={
          customHeaderHtml
            ? 'simschool-site-header sticky top-0 z-40'
            : 'simschool-site-header contents'
        }
      >
        {customHeaderHtml ? (
          <header dangerouslySetInnerHTML={{ __html: customHeaderHtml }} />
        ) : (
          <Header ctx={ctx} />
        )}
      </div>
      <div className="simschool-site-main flex flex-1 flex-col">{children}</div>
      <div className="simschool-site-footer">
        {customFooterHtml ? (
          <footer dangerouslySetInnerHTML={{ __html: customFooterHtml }} />
        ) : (
          <Footer ctx={ctx} />
        )}
      </div>
      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat WhatsApp"
          title="Hubungi via WhatsApp"
          className="fixed right-4 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-700"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
      <PublicSiteSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        schoolSlug={schoolSlug}
        base={base}
        home={shellHome}
      />
    </div>
  );
}
