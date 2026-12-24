import { Navigate, useSearchParams } from 'react-router';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';

import { ContactTab } from '../components/website-contact-tab';
import { HeroTab } from '../components/website-hero-tab';
import { MajorsTab } from '../components/website-majors-tab';
import { PartnersTab } from '../components/website-partners-tab';
import { ProfileTab } from '../components/website-profile-tab';
import { WebsiteSectionShell } from '../components/website-section-shell';

const VALID_TABS = new Set(['hero', 'profile', 'majors', 'partners', 'contact']);
const APPEARANCE_TABS = new Set(['theme', 'menu', 'domain']);

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab') ?? '';

  if (queryTab === 'pages') return <Navigate to="/blog/pages" replace />;
  if (queryTab === 'gallery') return <Navigate to="/blog/gallery" replace />;
  if (queryTab === 'agenda') return <Navigate to="/blog/agenda" replace />;
  if (queryTab === 'downloads') return <Navigate to="/blog/downloads" replace />;
  if (queryTab === 'teachers' || queryTab === 'people') {
    return <Navigate to="/blog/teachers" replace />;
  }
  if (queryTab === 'extracurriculars') {
    return <Navigate to="/blog/activities?tab=extracurriculars" replace />;
  }
  if (queryTab === 'achievements') {
    return <Navigate to="/blog/activities?tab=achievements" replace />;
  }
  if (APPEARANCE_TABS.has(queryTab)) {
    return <Navigate to={`/blog/appearance?tab=${queryTab}`} replace />;
  }

  const initialTab = VALID_TABS.has(queryTab) ? queryTab : 'hero';

  return (
    <WebsiteSectionShell
      title="Profil Beranda"
      description="Atur konten utama beranda publik: hero & banner, sambutan kepala sekolah, visi misi, program/jurusan, serta kontak & peta."
      initialTab={initialTab}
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
      tabsList={({ settings, majors }) => (
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="hero">Hero &amp; Banner</TabsTrigger>
          <TabsTrigger value="profile">Sambutan &amp; Visi Misi</TabsTrigger>
          <TabsTrigger value="majors">
            {settings.programLabel} ({majors.length > 0 ? majors.length : settings.programs.length})
          </TabsTrigger>
          <TabsTrigger value="partners">Mitra ({settings.partners.length})</TabsTrigger>
          <TabsTrigger value="contact">Kontak &amp; Peta</TabsTrigger>
        </TabsList>
      )}
    >
      {({ settings, canManage, majors }) => (
        <>
          <HeroTab settings={settings} canManage={canManage} />
          <ProfileTab settings={settings} canManage={canManage} />
          <MajorsTab settings={settings} canManage={canManage} majors={majors} />
          <PartnersTab settings={settings} canManage={canManage} />
          <ContactTab settings={settings} canManage={canManage} />
        </>
      )}
    </WebsiteSectionShell>
  );
}
