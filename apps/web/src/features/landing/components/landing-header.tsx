import { BookOpen, Code2, GraduationCap, Home, Menu, Palette, Play, Rocket, X } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router';

import { REPO_URL } from '../landing-content';

export type LandingNavKey = 'home' | 'themes' | 'guide';

export function LandingHeader({
  active = 'home',
  onAnchorClick,
  onBrandClick,
}: {
  active?: LandingNavKey;
  onAnchorClick?: (e: MouseEvent<HTMLAnchorElement>, id: string) => void;
  onBrandClick?: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navPill = (isActive: boolean) =>
    `h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors ${
      isActive ? 'bg-slate-100 font-semibold text-[#172554]' : 'text-slate-700 hover:bg-slate-100'
    }`;

  const mobileRow = (isActive: boolean) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-[#172554]/8 font-semibold text-[#172554]' : 'text-slate-700 hover:bg-slate-100'
    }`;

  const closeAndAnchor = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    setMobileOpen(false);
    onAnchorClick?.(e, id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-4 md:h-16 md:gap-4">
        <Link
          to="/"
          onClick={() => {
            setMobileOpen(false);
            onBrandClick?.();
          }}
          className="flex shrink-0 items-center gap-2 sm:gap-2.5"
          aria-label="SIMSchool — beranda"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-[#172554] text-[#fbbf24] md:size-9">
            <GraduationCap className="size-4 md:size-5" aria-hidden="true" />
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900 md:text-lg">
            SIMSchool
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-1.5 md:gap-2">
          {active !== 'home' && (
            <Link to="/" className={`hidden md:inline-flex ${navPill(false)}`}>
              Beranda
            </Link>
          )}
          <Link to="/tema" className={`hidden md:inline-flex ${navPill(active === 'themes')}`}>
            Tema
          </Link>
          <Link to="/panduan" className={`hidden md:inline-flex ${navPill(active === 'guide')}`}>
            Panduan
          </Link>
          {onAnchorClick ? (
            <a
              href="#demo"
              onClick={(e) => onAnchorClick(e, 'demo')}
              className={`hidden md:inline-flex ${navPill(false)}`}
            >
              Demo
            </a>
          ) : (
            <Link to="/#demo" className={`hidden md:inline-flex ${navPill(false)}`}>
              Demo
            </Link>
          )}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={`hidden gap-1.5 md:inline-flex ${navPill(false)}`}
          >
            <Code2 className="size-4" aria-hidden="true" />
            GitHub
          </a>
          {onAnchorClick ? (
            <a
              href="#mulai"
              onClick={(e) => closeAndAnchor(e, 'mulai')}
              className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full bg-[#172554] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a] sm:h-9 sm:px-4 sm:text-sm md:h-10 md:px-5"
            >
              Mulai
            </a>
          ) : (
            <Link
              to="/#mulai"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full bg-[#172554] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a] sm:h-9 sm:px-4 sm:text-sm md:h-10 md:px-5"
            >
              Mulai
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 sm:size-9 md:hidden"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200/80 bg-white px-3 py-3 shadow-lg md:hidden">
          <nav aria-label="Menu mobile" className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={mobileRow(active === 'home')}
            >
              <Home className="size-4 shrink-0" aria-hidden="true" />
              Beranda
            </Link>
            <Link
              to="/tema"
              onClick={() => setMobileOpen(false)}
              className={mobileRow(active === 'themes')}
            >
              <Palette className="size-4 shrink-0" aria-hidden="true" />
              Galeri Tema
            </Link>
            <Link
              to="/panduan"
              onClick={() => setMobileOpen(false)}
              className={mobileRow(active === 'guide')}
            >
              <BookOpen className="size-4 shrink-0" aria-hidden="true" />
              Panduan
            </Link>
            {onAnchorClick ? (
              <a
                href="#demo"
                onClick={(e) => closeAndAnchor(e, 'demo')}
                className={mobileRow(false)}
              >
                <Play className="size-4 shrink-0" aria-hidden="true" />
                Coba Demo
              </a>
            ) : (
              <Link to="/#demo" onClick={() => setMobileOpen(false)} className={mobileRow(false)}>
                <Play className="size-4 shrink-0" aria-hidden="true" />
                Coba Demo
              </Link>
            )}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileOpen(false)}
              className={mobileRow(false)}
            >
              <Code2 className="size-4 shrink-0" aria-hidden="true" />
              GitHub
            </a>
            {onAnchorClick ? (
              <a
                href="#mulai"
                onClick={(e) => closeAndAnchor(e, 'mulai')}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-[#172554] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]"
              >
                <Rocket className="size-4 shrink-0" aria-hidden="true" />
                Mulai Sekarang
              </a>
            ) : (
              <Link
                to="/#mulai"
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-[#172554] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]"
              >
                <Rocket className="size-4 shrink-0" aria-hidden="true" />
                Mulai Sekarang
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
