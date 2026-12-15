import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router';

import { CONTACT_EMAIL, REPO_URL } from '../landing-content';

export function LandingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-7 sm:py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center text-sm text-slate-500 sm:gap-4 md:flex-row md:text-left">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <GraduationCap className="size-4 shrink-0 text-[#1e3a8a]" aria-hidden="true" />
          <span>© {new Date().getFullYear()} SIMSchool · simschool.web.id</span>
          <a
            href={`${REPO_URL}/releases`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-[#172554]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1e3a8a] ring-1 ring-[#172554]/20 transition-colors hover:bg-[#172554]/15"
          >
            v{__APP_VERSION__}
          </a>
        </div>
        <nav
          aria-label="Tautan footer"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
        >
          <Link to="/" className="hover:text-slate-900">
            Beranda
          </Link>
          <Link to="/tema" className="hover:text-slate-900">
            Tema
          </Link>
          <Link to="/panduan" className="hover:text-slate-900">
            Panduan
          </Link>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-slate-900">
            GitHub
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-slate-900">
            Kontak
          </a>
        </nav>
      </div>
    </footer>
  );
}
