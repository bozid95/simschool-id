import { useQuery } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Navigate, useParams } from 'react-router';

import { ErrorView } from '@/components/error-view';
import { PartnerLogoMarquee } from '@/components/partner-logo-marquee';
import { getPublicInstitutionPortal } from '@/features/platform/institution-api';
import { InstitutionLandingView } from '@/features/platform/pages/institution-landing-page';
import { api, ApiError } from '@/lib/api';
import { usePageSeo } from '@/lib/seo';
import { isDedicatedSchoolDomain, isPrimaryHost, SELF_HOSTED, siteBase } from '@/lib/site-host';

import { getDefaultPublicWebsiteHome, getPublicWebsiteHome } from '../api';
import { HomeCommunityShowcase } from '../components/home-community-showcase';
import { countShowcaseBands, THEME_STYLES } from '../components/home-community-showcase-utils';
import { HomePopupModal } from '../components/home-popup-modal';
import { HomeContentSkeleton, PublicPageSkeleton } from '../components/public-page-skeleton';
import {
  AnnouncementTicker,
  COMMUNITY_REACT_LAYOUTS,
  CustomTemplateHomeLayout,
  HOME_LAYOUTS,
} from '../home-layouts';
import { PublicSiteShell } from '../components/public-site-shell';
import { useSiteSlug } from '../use-site-slug';
import { SchoolLocationSection } from '../components/school-location-section';
import { getInstitutionTerms, resolvePrograms } from '../site-terms';
import { normalizeImageUrl } from '../types';

export function Component() {
  const { schoolSlug: routeSchoolSlug } = useParams();
  const schoolSlug = useSiteSlug() || undefined;
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname.toLowerCase().replace(/\.$/, '') : '';
  const isDedicatedSchoolHost = isDedicatedSchoolDomain() && !isPrimaryHost(currentHost);
  const isExplicitSchoolSite = Boolean(routeSchoolSlug) || isDedicatedSchoolHost;
  const institutionQ = useQuery({
    queryKey: ['public', 'institution'],
    queryFn: getPublicInstitutionPortal,
    enabled: !isExplicitSchoolSite,
    retry: false,
  });
  const institutionCustomDomain = institutionQ.data?.settings.customDomain?.toLowerCase() ?? '';
  const showInstitutionHome =
    !isExplicitSchoolSite &&
    (institutionQ.data?.settings.useAsHomePage === true ||
      (!!institutionCustomDomain && currentHost === institutionCustomDomain));

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-website-home', schoolSlug ?? '__default__'],
    queryFn: () => (schoolSlug ? getPublicWebsiteHome(schoolSlug) : getDefaultPublicWebsiteHome()),
    enabled: isExplicitSchoolSite || (!institutionQ.isLoading && !showInstitutionHome),
  });

  const setupStatusQ = useQuery({
    queryKey: ['public', 'setup', 'status'],
    queryFn: () => api.get<{ needsSetup: boolean }>('/public/setup/status'),
    enabled: SELF_HOSTED && !routeSchoolSlug && Boolean(error),
    retry: false,
  });

  usePageSeo({
    title: data
      ? data.website.tagline
        ? `${data.school.name} — ${data.website.tagline}`
        : data.school.name
      : 'Website Sekolah',
    description: data
      ? data.website.heroSubtitle ||
        data.website.vision ||
        `Website resmi ${data.school.name}. Informasi profil sekolah, program keahlian, dan berita terbaru.`
      : undefined,
    imageUrl: data
      ? data.website.heroImageUrl
        ? normalizeImageUrl(data.website.heroImageUrl)
        : data.school.logoUrl
      : undefined,
    siteName: data?.school.name,
    themeColor: data?.school.primaryColor,
    jsonLd: data
      ? {
          '@context': 'https://schema.org',
          '@type': 'School',
          name: data.school.name,
          ...(data.website.phone ? { telephone: data.website.phone } : {}),
          ...(data.website.email ? { email: data.website.email } : {}),
          ...(data.website.address
            ? {
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: data.website.address,
                },
              }
            : {}),
          ...(data.website.latitude != null && data.website.longitude != null
            ? {
                geo: {
                  '@type': 'GeoCoordinates',
                  latitude: data.website.latitude,
                  longitude: data.website.longitude,
                },
              }
            : {}),
        }
      : null,
  });

  if (showInstitutionHome && institutionQ.data) {
    return <InstitutionLandingView data={institutionQ.data} />;
  }

  if (setupStatusQ.data?.needsSetup) {
    return <Navigate to="/setup" replace />;
  }

  if ((!isExplicitSchoolSite && institutionQ.isLoading) || isLoading || setupStatusQ.isLoading) {
    return <PublicPageSkeleton variant="home" />;
  }

  if (error || !data) {
    return <ErrorView code={error instanceof ApiError ? String(error.status) : '404'} fullScreen />;
  }

  const { school, website, stats, majors } = data;
  const heroTitle = website.heroTitle || school.name;
  const presetKey = website.layoutPreset ?? 'classic';
  const hasCustomTemplate = !!website.customHtml?.trim();
  const Layout = hasCustomTemplate
    ? CustomTemplateHomeLayout
    : (COMMUNITY_REACT_LAYOUTS[presetKey] ?? HOME_LAYOUTS[presetKey] ?? HOME_LAYOUTS.classic);
  const programs = resolvePrograms(website, majors, getInstitutionTerms(website.institutionType));
  const terms = programs.terms;
  const base = siteBase(school.slug);
  const homeData = { ...data, ppdbOpen: data.ppdbHomeOpen ?? data.ppdbOpen };
  const showcaseBandCount = hasCustomTemplate ? 0 : countShowcaseBands(homeData);
  const partners = website.partners ?? [];
  const hasPartners = !hasCustomTemplate && partners.length > 0;
  const locationTheme = THEME_STYLES[presetKey] ?? THEME_STYLES.classic;
  const partnersSurface = showcaseBandCount % 2 === 1 ? locationTheme.bandA : locationTheme.bandB;
  const locationSurface =
    (showcaseBandCount + (hasPartners ? 1 : 0)) % 2 === 1
      ? locationTheme.bandA
      : locationTheme.bandB;
  const partnersTitle =
    website.partnersTitle?.trim() ||
    (website.institutionType === 'smk' ? 'Mitra Industri & DUDI' : 'Mitra & Kerja Sama');

  return (
    <PublicSiteShell
      schoolSlug={school.slug}
      schoolName={school.name}
      logoUrl={school.logoUrl}
      primaryColor={school.primaryColor}
      accentColor={school.accentColor}
      activeNav="home"
      website={website}
      majors={majors}
      activeAcademicYear={stats.activeAcademicYear}
      ppdbOpen={data.ppdbOpen}
    >
      <AnnouncementTicker
        posts={data.pinnedPosts}
        schoolSlug={school.slug}
        variant={website.layoutPreset}
      />
      <Suspense fallback={<HomeContentSkeleton />}>
        <Layout
          key={presetKey}
          data={{ ...homeData, majors: programs.items }}
          heroTitle={heroTitle}
          terms={terms}
        />
      </Suspense>
      {!hasCustomTemplate && (
        <HomeCommunityShowcase data={homeData} base={base} preset={presetKey} />
      )}
      {hasPartners && (
        <PartnerLogoMarquee
          id="mitra"
          partners={partners}
          title={partnersTitle}
          surfaceClass={partnersSurface}
          accentColor={school.primaryColor ?? undefined}
        />
      )}
      <SchoolLocationSection
        schoolName={school.name}
        address={website.address}
        latitude={website.latitude}
        longitude={website.longitude}
        preset={presetKey}
        surfaceClass={locationSurface}
      />
      <HomePopupModal schoolId={school.slug} base={base} popup={website.popup} />
    </PublicSiteShell>
  );
}
