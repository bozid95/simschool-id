interface RuntimeConfig {
  appDomain?: string;
  selfHosted?: boolean;
  demoMode?: boolean;
  demoAdminEmail?: string;
  demoAdminPassword?: string;
}

declare global {
  interface Window {
    __SIMSCHOOL_CONFIG__?: RuntimeConfig;
  }
}

const runtimeCfg: RuntimeConfig =
  typeof window !== 'undefined' && window.__SIMSCHOOL_CONFIG__ ? window.__SIMSCHOOL_CONFIG__ : {};

const fallbackHost =
  typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : '';

export const SELF_HOSTED =
  typeof runtimeCfg.selfHosted === 'boolean'
    ? runtimeCfg.selfHosted
    : import.meta.env.VITE_SELF_HOSTED === 'true';

export const APP_DOMAIN = (
  runtimeCfg.appDomain ||
  (import.meta.env.VITE_APP_DOMAIN as string | undefined) ||
  (SELF_HOSTED ? fallbackHost : '') ||
  'simschool.web.id'
)
  .trim()
  .toLowerCase();

export const PRIMARY_ORIGIN = `https://${APP_DOMAIN}`;

export const DEMO_MODE =
  typeof runtimeCfg.demoMode === 'boolean'
    ? runtimeCfg.demoMode
    : import.meta.env.VITE_DEMO_MODE === 'true';

export const DEMO_ADMIN_EMAIL =
  runtimeCfg.demoAdminEmail ||
  (import.meta.env.VITE_DEMO_ADMIN_EMAIL as string | undefined) ||
  'admin@smkcontoh.sch.id';

export const DEMO_ADMIN_PASSWORD =
  runtimeCfg.demoAdminPassword ||
  (import.meta.env.VITE_DEMO_ADMIN_PASSWORD as string | undefined) ||
  'Demo12345!';

let customDomainSlug: string | null = null;
let dedicatedSchoolDomain = false;

export function setCustomDomainSlug(slug: string | null, dedicated = false): void {
  customDomainSlug = slug;
  dedicatedSchoolDomain = Boolean(slug && dedicated);
}

export function getCustomDomainSlug(): string | null {
  return customDomainSlug;
}

export function isDedicatedSchoolDomain(): boolean {
  return dedicatedSchoolDomain;
}

export function isPrimaryHost(hostname: string = window.location.hostname): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  const app = APP_DOMAIN.replace(/^www\./, '');
  return (
    host === app ||
    host.endsWith(`.${app}`) ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    /^[\d.]+$/.test(host) ||
    host.includes(':')
  );
}

const onCustomDomainOf = (slug: string) =>
  dedicatedSchoolDomain &&
  !isPrimaryHost() &&
  customDomainSlug !== null &&
  customDomainSlug === slug;

export function siteBase(slug: string): string {
  return onCustomDomainOf(slug) ? '' : `/site/${slug}`;
}

export function siteHome(slug: string): string {
  return siteBase(slug) || '/';
}

export function appHref(path: string): string {
  return path;
}

export function customDomainRedirectUrl(
  slug: string,
  customDomain: string | null | undefined,
  loc: Pick<Location, 'hostname' | 'pathname' | 'search' | 'hash'> = window.location,
): string | null {
  if (SELF_HOSTED || !customDomain || customDomainSlug !== null) return null;
  const host = loc.hostname.toLowerCase();
  const app = APP_DOMAIN.replace(/^www\./, '');
  if (host !== app && host !== `www.${app}`) return null;
  const prefix = `/site/${slug}`;
  if (loc.pathname !== prefix && !loc.pathname.startsWith(`${prefix}/`)) return null;
  const rest = loc.pathname.slice(prefix.length) || '/';
  return `https://${customDomain}${rest}${loc.search}${loc.hash}`;
}
