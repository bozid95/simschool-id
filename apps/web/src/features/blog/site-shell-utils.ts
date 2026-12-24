import { appHref } from '@/lib/site-host';
import type { ShellContext } from './site/shell-types';

export function footerGroups(ctx: ShellContext) {
  const { base, home, website: w } = ctx;
  return {
    profile: [
      { to: home, label: 'Beranda' },
      ...(ctx.hasPrincipal ? [{ to: `${home}#sambutan`, label: `Sambutan ${ctx.leader}` }] : []),
      ...(ctx.hasVisionMission ? [{ to: `${home}#visi-misi`, label: 'Visi & Misi' }] : []),
      ...(ctx.majors.length > 0 ? [{ to: `${home}#program`, label: ctx.terms.program }] : []),
      { to: `${base}/blog`, label: 'Berita & Pengumuman' },
      ...((w?.events?.length ?? 0) > 0 ? [{ to: `${base}/agenda`, label: 'Agenda' }] : []),
    ],
    directory: [
      ...(w?.showTeachersPublic !== false ? [{ to: `${base}/guru`, label: 'Guru & PTK' }] : []),
      ...(w?.showExtracurricularsPublic !== false
        ? [{ to: `${base}/ekskul`, label: 'Ekstrakurikuler' }]
        : []),
      ...((w?.achievements?.length ?? 0) > 0
        ? [{ to: `${base}/prestasi`, label: 'Prestasi' }]
        : []),
      ...((w?.albums?.length ?? 0) > 0 ? [{ to: `${base}/galeri`, label: 'Galeri' }] : []),
      ...((w?.downloads?.length ?? 0) > 0 ? [{ to: `${base}/unduhan`, label: 'Unduhan' }] : []),
    ],
    services: [
      ...(ctx.ppdbOpen ? [{ to: `${base}/ppdb`, label: 'SPMB Online' }] : []),
      { to: portalHref(ctx), label: 'Portal Siswa' },
      { to: loginHref(ctx), label: 'Portal Admin' },
    ],
  };
}

export const copyright = (ctx: ShellContext) =>
  `© ${new Date().getFullYear()} ${ctx.schoolName}. Hak cipta dilindungi.`;

export const loginHref = (ctx: ShellContext) =>
  appHref(`/login?school=${encodeURIComponent(ctx.slug)}`);

export const portalHref = (ctx: ShellContext) =>
  appHref(`/portal/login?school=${encodeURIComponent(ctx.slug)}`);
