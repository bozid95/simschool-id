import { DownloadsTab } from '../components/website-downloads-tab';
import { WebsiteSectionShell } from '../components/website-section-shell';

export function Component() {
  return (
    <WebsiteSectionShell
      title="Dokumen Unduhan"
      description="Kelola tautan brosur SPMB, kalender pendidikan, tata tertib, dan dokumen resmi di halaman /unduhan."
      initialTab="downloads"
      hideSaveBar
    >
      {({ settings, canManage }) => <DownloadsTab settings={settings} canManage={canManage} />}
    </WebsiteSectionShell>
  );
}
