import { useSearchParams } from 'react-router';

import { TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { BlogMediaManager } from '../components/blog-media-manager';
import { GalleryTab } from '../components/website-gallery-tab';
import { WebsiteSectionShell } from '../components/website-section-shell';

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const initialTab = queryTab === 'media' ? 'media' : 'gallery';

  return (
    <WebsiteSectionShell
      title="Galeri & Media"
      description="Kelola album foto kegiatan untuk halaman /galeri dan pustaka gambar website sekolah."
      initialTab={initialTab}
      hideSaveBar
      onTabChange={(nextTab) => {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            next.set('tab', nextTab === 'media' ? 'media' : 'albums');
            return next;
          },
          { replace: true },
        );
      }}
      tabsList={({ settings }) => (
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="gallery">Album Galeri ({settings.albums.length})</TabsTrigger>
          <TabsTrigger value="media">Pustaka Media</TabsTrigger>
        </TabsList>
      )}
      afterForm={({ canManage }) => (
        <TabsContent value="media" className="mt-0">
          <BlogMediaManager canManage={canManage} />
        </TabsContent>
      )}
    >
      {({ settings, canManage }) => <GalleryTab settings={settings} canManage={canManage} />}
    </WebsiteSectionShell>
  );
}
