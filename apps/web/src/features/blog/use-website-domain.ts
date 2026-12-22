import { useQuery } from '@tanstack/react-query';

import { getPublicInstitutionPortal } from '@/features/platform/institution-api';
import { api } from '@/lib/api';
import { siteHome } from '@/lib/site-host';

export type SchoolDomainStatus = 'NONE' | 'REQUESTED' | 'PENDING' | 'ACTIVE';

export type SchoolDomainView = {
  slug: string | null;
  customDomain: string | null;
  status: SchoolDomainStatus;
  requestedAt: string | null;
  verifiedAt: string | null;
  appDomain: string;
  appDomainIps: string[];
};

export type DnsCheck = { ok: boolean; message: string };

export const websiteDomainKey = ['blog', 'website', 'domain'] as const;

export function useWebsiteDomain(enabled = true) {
  return useQuery({
    queryKey: websiteDomainKey,
    queryFn: () => api.get<SchoolDomainView>('/blog/website/domain'),
    enabled,
    staleTime: 60_000,
  });
}

export function useSchoolWebsiteHref(
  schoolSlug: string | null | undefined,
  canManageDomain: boolean,
): { href: string; external: boolean } | null {
  const { data: domain } = useWebsiteDomain(canManageDomain);
  const { data: institution } = useQuery({
    queryKey: ['public', 'institution'],
    queryFn: getPublicInstitutionPortal,
    staleTime: 60_000,
    retry: false,
  });

  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname.toLowerCase().replace(/\.$/, '') : '';
  const activeDomain = domain?.status === 'ACTIVE' ? domain.customDomain?.trim() || null : null;
  const dedicatedDomain =
    activeDomain && activeDomain.toLowerCase().replace(/\.$/, '') !== currentHost
      ? activeDomain
      : null;

  if (dedicatedDomain) {
    return { href: `https://${dedicatedDomain}/`, external: true };
  }
  if (!schoolSlug) return null;

  const isMultiSchool = (institution?.schools.length ?? 0) > 1;
  const hasInstitutionHome =
    institution?.settings.useAsHomePage === true ||
    (!!institution?.settings.customDomain &&
      institution.settings.customDomain.toLowerCase().replace(/\.$/, '') === currentHost);

  if (isMultiSchool || hasInstitutionHome) {
    return { href: `/site/${schoolSlug}`, external: false };
  }
  return { href: siteHome(schoolSlug), external: false };
}
