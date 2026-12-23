import { AlertCircle, ExternalLink, Loader2, Save } from 'lucide-react';

import { type ReactNode } from 'react';

import { Link, useSearchParams } from 'react-router';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';

import { PageHeader } from '@/components/layout/page-header';

import { Alert, AlertDescription } from '@/components/ui/alert';

import { Button } from '@/components/ui/button';

import { Skeleton } from '@/components/ui/skeleton';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { useMe } from '@/features/auth/use-me';

import { useWebsiteSettings } from '../hooks';

import { useSchoolWebsiteHref } from '../use-website-domain';

import { WebsiteDomainSection } from '../components/website-domain-card';

import { type WebsiteConfig } from '../types';
import { LAYOUT_PRESET_OPTIONS } from '../website-layout-presets';
import { useWebsiteSettingsForm } from '../components/use-website-settings-form';
import { ContactTab } from '../components/website-contact-tab';
import { GalleryTab } from '../components/website-gallery-tab';
import { HeroTab } from '../components/website-hero-tab';
import { MajorsTab } from '../components/website-majors-tab';
import { MenuTab } from '../components/website-menu-tab';
import { PagesTab } from '../components/website-pages-tab';
import { WebsitePreviewDialog } from '../components/website-preview-dialog';
import { ProfileTab } from '../components/website-profile-tab';
import { ThemeTab } from '../components/website-theme-tab';

function WebsiteSettingsForm({
  initialConfig,
  majors,
  canManage,
  domainTab,
  initialTab,
  websiteHref,
  onTabChange,
}: {
  initialConfig: WebsiteConfig;
  majors: { code: string; name: string }[];
  canManage: boolean;
  domainTab?: ReactNode;
  initialTab?: string;
  websiteHref?: string;
  onTabChange?: (nextTab: string) => void;
}) {
  const settings = useWebsiteSettingsForm({ initialConfig, majors, initialTab, websiteHref });
  const {
    updateMut,
    hasUnsavedChanges,
    tab,
    setTab,
    programs,
    pages,
    albums,
    navItems,
    programLabel,
    majorUrlError,
    handleSubmit,
    onSubmit,
  } = settings;
  useUnsavedChanges(canManage && hasUnsavedChanges && !updateMut.isPending);

  const handleTabChange = (nextTab: string) => {
    setTab(nextTab);
    onTabChange?.(nextTab);
  };

  return (
    <Tabs value={tab} onValueChange={handleTabChange} className="flex flex-col gap-6">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="theme">
          Tema ({LAYOUT_PRESET_OPTIONS.length + (initialConfig.installedThemes?.length ?? 0)})
        </TabsTrigger>
        <TabsTrigger value="hero">Beranda &amp; Hero</TabsTrigger>
        <TabsTrigger value="profile">Sambutan &amp; Visi Misi</TabsTrigger>
        <TabsTrigger value="majors">
          {programLabel} ({majors.length > 0 ? majors.length : programs.length})
        </TabsTrigger>
        <TabsTrigger value="pages">Halaman ({pages.length})</TabsTrigger>
        <TabsTrigger value="gallery">Galeri ({albums.length})</TabsTrigger>
        <TabsTrigger value="menu">
          Menu{navItems.length > 0 ? ` (${navItems.length})` : ''}
        </TabsTrigger>
        <TabsTrigger value="contact">Kontak &amp; Alamat</TabsTrigger>
        {domainTab && <TabsTrigger value="domain">Domain Website</TabsTrigger>}
      </TabsList>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        {(updateMut.error || majorUrlError) && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{majorUrlError ?? updateMut.error?.message}</AlertDescription>
          </Alert>
        )}

        <ThemeTab settings={settings} canManage={canManage} />

        <HeroTab settings={settings} canManage={canManage} />

        <ProfileTab settings={settings} canManage={canManage} />

        <MajorsTab settings={settings} canManage={canManage} majors={majors} />

        <PagesTab settings={settings} canManage={canManage} />

        <GalleryTab settings={settings} canManage={canManage} />

        <MenuTab settings={settings} canManage={canManage} />

        <ContactTab settings={settings} canManage={canManage} />

        {canManage && tab !== 'domain' && (
          <div
            className={
              hasUnsavedChanges
                ? 'sticky bottom-3 z-30 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-background/95 px-4 py-3 shadow-lg backdrop-blur'
                : 'flex justify-end'
            }
          >
            {hasUnsavedChanges && (
              <span className="text-sm font-medium text-foreground">
                Ada perubahan yang belum disimpan.
              </span>
            )}
            <Button type="submit" disabled={updateMut.isPending}>
              {updateMut.isPending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {hasUnsavedChanges ? 'Simpan Perubahan Sekarang' : 'Simpan pengaturan website'}
            </Button>
          </div>
        )}
      </form>
      {domainTab && (
        <TabsContent value="domain" className="mt-0">
          {domainTab}
        </TabsContent>
      )}
    </Tabs>
  );
}

export function Component() {
  const { data: me } = useMe();
  const [searchParams, setSearchParams] = useSearchParams();
  const canManage = !!me?.permissions.includes('blog.category.manage');
  const { data, isLoading, error } = useWebsiteSettings();
  const websiteLink = useSchoolWebsiteHref(data?.schoolSlug, canManage);
  const validTabs = new Set([
    'theme',
    'hero',
    'profile',
    'majors',
    'pages',
    'gallery',
    'menu',
    'contact',
    'domain',
  ]);
  const queryTab = searchParams.get('tab') ?? '';
  const initialTab = validTabs.has(queryTab) ? queryTab : 'theme';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Pengaturan website sekolah"
        description="Atur konten halaman utama publik: hero, sambutan kepala sekolah, visi misi, foto jurusan, dan kontak."
        actions={
          websiteLink ? (
            <div className="flex flex-wrap items-center gap-2">
              <WebsitePreviewDialog href={websiteLink.href} external={websiteLink.external} />
              <Button asChild variant="outline">
                {websiteLink.external ? (
                  <a href={websiteLink.href} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Lihat website publik
                  </a>
                ) : (
                  <Link to={websiteLink.href} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Lihat website publik
                  </Link>
                )}
              </Button>
            </div>
          ) : undefined
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {isLoading || !data ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <WebsiteSettingsForm
          key={`${JSON.stringify(data.config)}-${data.majors.length}`}
          initialConfig={data.config}
          majors={data.majors}
          canManage={canManage}
          initialTab={initialTab}
          websiteHref={websiteLink?.href}
          onTabChange={(nextTab) => {
            setSearchParams(
              (prev) => {
                const next = new URLSearchParams(prev);
                next.set('tab', nextTab);
                return next;
              },
              { replace: true },
            );
          }}
          domainTab={
            !canManage ? undefined : (
              <WebsiteDomainSection schoolName={me?.school.name ?? 'sekolah'} />
            )
          }
        />
      )}
    </div>
  );
}
