import { WebsiteSectionShell } from '../components/website-section-shell';
import { TeachersTab } from '../components/website-teachers-tab';

export function Component() {
  return (
    <WebsiteSectionShell
      title="Direktori PTK"
      description="Atur tampilan daftar Guru & Tenaga Kependidikan publik di /guru (aman tanpa NIP/HP), lengkapi foto dan jabatan."
      initialTab="teachers"
      hideSaveBar
    >
      {({ settings, canManage, teachers }) => (
        <TeachersTab settings={settings} canManage={canManage} teachers={teachers} />
      )}
    </WebsiteSectionShell>
  );
}
