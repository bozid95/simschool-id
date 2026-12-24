import { useSearchParams } from 'react-router';

import { TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { WebsiteBackupCard } from '../components/website-backup-card';
import { WebsiteDomainSection } from '../components/website-domain-card';
import { MenuTab } from '../components/website-menu-tab';
import { WebsiteSectionShell } from '../components/website-section-shell';
import { ThemeTab } from '../components/website-theme-tab';
import { LAYOUT_PRESET_OPTIONS } from '../website-layout-presets';

const VALID_TABS = new Set(['theme', 'menu', 'domain']);

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab') ?? '';
  const initialTab = VALID_TABS.has(queryTab) ? queryTab : 'theme';

  return (
    <WebsiteSectionShell
      title="Tampilan & Domain"
      description="Atur tema layout beranda, struktur menu navigasi, dan domain khusus website sekolah."
      initialTab={initialTab}
      hideSaveBar={(settings) => settings.tab === 'domain'}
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
      tabsList={({ settings, canManage, initialConfig }) => (
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="theme">
            Tema Website ({LAYOUT_PRESET_OPTIONS.length + (initialConfig.installedThemes?.length ?? 0)})
          </TabsTrigger>
          <TabsTrigger value="menu">
            Menu Navigasi{settings.navItems.length > 0 ? ` (${settings.navItems.length})` : ''}
          </TabsTrigger>
          {canManage && <TabsTrigger value="domain">Domain Website</TabsTrigger>}
        </TabsList>
      )}
      afterForm={({ canManage, schoolName }) =>
        canManage ? (
          <TabsContent value="domain" className="mt-0">
            <WebsiteDomainSection schoolName={schoolName} />
          </TabsContent>
        ) : null
      }
    >
      {({ settings, canManage, initialConfig, schoolSlug }) => (
        <>
          <ThemeTab settings={settings} canManage={canManage} />
          {canManage && (
            <TabsContent value="theme" forceMount className="mt-4 data-[state=inactive]:hidden">
              <WebsiteBackupCard
                settings={settings}
                initialConfig={initialConfig}
                schoolSlug={schoolSlug}
              />
            </TabsContent>
          )}
          <MenuTab settings={settings} canManage={canManage} />
        </>
      )}
    </WebsiteSectionShell>
  );
}
