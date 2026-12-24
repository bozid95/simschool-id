import { Navigate, useSearchParams } from 'react-router';

import { PagesTab } from '../components/website-pages-tab';
import { WebsiteSectionShell } from '../components/website-section-shell';

export function Component() {
  const [searchParams] = useSearchParams();
  if (searchParams.get('tab') === 'downloads') {
    return <Navigate to="/blog/downloads" replace />;
  }

  return (
    <WebsiteSectionShell
      title="Halaman Statis"
      description="Kelola halaman profil tambahan seperti struktur organisasi, kurikulum, fasilitas, dan tata tertib."
      initialTab="pages"
      hideSaveBar
    >
      {({ settings, canManage }) => <PagesTab settings={settings} canManage={canManage} />}
    </WebsiteSectionShell>
  );
}
