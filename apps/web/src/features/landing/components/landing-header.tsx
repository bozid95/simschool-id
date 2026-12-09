import { Code2, GraduationCap } from 'lucide-react';
import type { MouseEvent } from 'react';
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
  const navPill = (isActive: boolean) =>
    `inline-flex h-9 items-center rounded-full px-3 text-sm font-medium transition-colors sm:h-10 sm:px-4 ${
      isActive ? 'bg-slate-100 font-semibold text-[#172554]' : 'text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-4">
        <Link
          to="/"
          onClick={onBrandClick}
          className="flex shrink-0 items-center gap-2 sm:gap-2.5"
          aria-label="SIMSchool — beranda"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-[#172554] text-[#fbbf24] sm:size-9">
            <GraduationCap className="size-4 sm:size-5" aria-hidden="true" />
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            SIMSchool
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
          {active !== 'home' && (
            <Link to="/" className={`hidden sm:inline-flex ${navPill(false)}`}>
              Beranda
            </Link>
          )}
          <Link to="/tema" className={navPill(active === 'themes')}>
            Tema
          </Link>
          <Link to="/panduan" className={navPill(active === 'guide')}>
            Panduan
          </Link>
          {onAnchorClick ? (
            <a
              href="#demo"
              onClick={(e) => onAnchorClick(e, 'demo')}
              className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 md:inline-flex"
            >
              Demo
            </a>
          ) : (
            <Link
              to="/#demo"
              className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 md:inline-flex"
            >
              Demo
            </Link>
          )}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 sm:inline-flex"
          >
            <Code2 className="size-4" aria-hidden="true" />
            GitHub
          </a>
          {onAnchorClick ? (
            <a
              href="#mulai"
              onClick={(e) => onAnchorClick(e, 'mulai')}
              className="inline-flex h-9 items-center rounded-full bg-[#172554] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a] sm:h-10 sm:px-5"
            >
              Mulai
            </a>
          ) : (
            <Link
              to="/#mulai"
              className="inline-flex h-9 items-center rounded-full bg-[#172554] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1e3a8a] sm:h-10 sm:px-5"
            >
              Mulai
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
