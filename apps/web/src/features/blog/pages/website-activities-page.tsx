import { useSearchParams } from 'react-router';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';

import { AchievementsTab } from '../components/website-achievements-tab';
import { ExtracurricularsTab } from '../components/website-extracurriculars-tab';
import { WebsiteSectionShell } from '../components/website-section-shell';

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab =
    searchParams.get('tab') === 'achievements' ? 'achievements' : 'extracurriculars';

  return (
    <WebsiteSectionShell
      title="Ekskul & Prestasi"
      description="Kelola daftar ekstrakurikuler (sinkron dari Akademik + kustom) dan prestasi sekolah di /ekskul serta /prestasi."
      initialTab={initialTab}
      hideSaveBar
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
      tabsList={({ settings }) => (
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="extracurriculars">Ekstrakurikuler</TabsTrigger>
          <TabsTrigger value="achievements">
            Prestasi ({settings.achievements.length})
          </TabsTrigger>
        </TabsList>
      )}
    >
      {({ settings, canManage, extracurriculars }) => (
        <>
          <ExtracurricularsTab
            settings={settings}
            canManage={canManage}
            extracurriculars={extracurriculars}
          />
          <AchievementsTab settings={settings} canManage={canManage} />
        </>
      )}
    </WebsiteSectionShell>
  );
}
