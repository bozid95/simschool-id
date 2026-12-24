import { WebsiteAgendaEditor } from '../components/website-agenda-tab';
import { WebsiteSectionShell } from '../components/website-section-shell';

export function Component() {
  return (
    <WebsiteSectionShell
      title="Agenda Kegiatan"
      description="Kelola jadwal kegiatan akademik, kesiswaan, dan hari penting sekolah yang tampil di halaman /agenda."
      initialTab="agenda"
      hideSaveBar
      useTabs={false}
    >
      {({ initialConfig, canManage }) => (
        <WebsiteAgendaEditor
          key={JSON.stringify(initialConfig.events ?? [])}
          initialEvents={initialConfig.events ?? []}
          canManage={canManage}
        />
      )}
    </WebsiteSectionShell>
  );
}
