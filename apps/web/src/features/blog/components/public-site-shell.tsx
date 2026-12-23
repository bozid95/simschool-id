import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router';

import { applySchoolFavicon } from '@/lib/seo';
import { customDomainRedirectUrl, siteBase, siteHome } from '@/lib/site-host';
import { applySchoolTheme } from '@/lib/theme';

import { getPublicWebsiteHome } from '../api';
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
  activeNav: 'home' | 'blog' | 'ppdb';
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
  const { hash } = useLocation();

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
    ...((website?.albums?.length ?? 0) > 0
      ? [{ to: `${base}/galeri`, label: 'Galeri', active: false }]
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
    if (t === 'galeri') return { to: `${base}/galeri`, label, active: false };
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
            roots.push(kids.length > 0 ? { ...resolved, children: kids } : resolved);
          }
          return roots;
        })()
      : null;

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
    navItems: customNavItems ?? defaultNavItems,
    onNavigate,
    menuOpen,
    setMenuOpen,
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
    },
    terms: {
      unit: terms.unit,
      program: terms.program,
    },
    homeUrl: home,
    blogUrl: `${base}/blog`,
    ppdbUrl: `${base}/ppdb`,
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

  return (
    <div
      className={`simschool-custom-site flex min-h-svh flex-col text-foreground antialiased ${variant.page}`}
    >
      {scopedSiteCss && <style>{scopedSiteCss}</style>}
      <div className="simschool-site-header">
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
    </div>
  );
}
