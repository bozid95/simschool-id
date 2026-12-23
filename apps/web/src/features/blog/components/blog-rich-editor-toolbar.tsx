import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  ImageUp,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo2,
  Table2,
  Underline as UnderlineIcon,
  Undo2,
  Video,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { normalizeImageUrl } from '../types';

export function BlogRichEditorToolbar({
  editor,
  uploading,
  onUploadFiles,
}: {
  editor: Editor;
  uploading: boolean;
  onUploadFiles: (files: File[]) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [showImageBar, setShowImageBar] = useState(false);
  const [imgUrl, setImgUrl] = useState('');
  const [imgAlt, setImgAlt] = useState('');
  const [showLinkBar, setShowLinkBar] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [showYoutubeBar, setShowYoutubeBar] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length > 0) onUploadFiles(files);
  };

  const handleInsertImageUrl = () => {
    const clean = normalizeImageUrl(imgUrl.trim());
    if (!clean) {
      toast.error('URL gambar harus diawali http:// atau https://');
      return;
    }
    editor
      .chain()
      .focus()
      .setImage({ src: clean, alt: imgAlt.trim() || 'Dokumentasi kegiatan' })
      .run();
    setImgUrl('');
    setImgAlt('');
    setShowImageBar(false);
  };

  const handleInsertLink = () => {
    const clean = linkUrl.trim();
    if (!clean) {
      editor.chain().focus().unsetLink().run();
      setShowLinkBar(false);
      return;
    }
    if (!/^https?:\/\/\S+$/i.test(clean)) {
      toast.error('URL tautan harus diawali http:// atau https://');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: clean }).run();
    setLinkUrl('');
    setShowLinkBar(false);
  };

  const handleInsertYoutube = () => {
    const clean = youtubeUrl.trim();
    if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(clean)) {
      toast.error('Masukkan tautan YouTube yang valid (youtube.com atau youtu.be).');
      return;
    }
    editor.chain().focus().setYoutubeVideo({ src: clean }).run();
    setYoutubeUrl('');
    setShowYoutubeBar(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          title="Urungkan (Ctrl+Z)"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          title="Ulangi (Ctrl+Y)"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="size-4" aria-hidden="true" />
        </Button>
        <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />

        <Button
          type="button"
          variant={editor.isActive('heading', { level: 2 }) ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Subjudul (H2)"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('heading', { level: 3 }) ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Sub-subjudul (H3)"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="size-4" aria-hidden="true" />
        </Button>
        <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />

        <Button
          type="button"
          variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Tebal (Ctrl+B)"
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('italic') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Miring (Ctrl+I)"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('underline') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Garis bawah (Ctrl+U)"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('code') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Kode"
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="size-4" aria-hidden="true" />
        </Button>
        <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />

        <Button
          type="button"
          variant={editor.isActive({ textAlign: 'left' }) ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Rata kiri"
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
        >
          <AlignLeft className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive({ textAlign: 'center' }) ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Rata tengah"
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
        >
          <AlignCenter className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive({ textAlign: 'right' }) ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Rata kanan"
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
        >
          <AlignRight className="size-4" aria-hidden="true" />
        </Button>
        <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />

        <Button
          type="button"
          variant={editor.isActive('bulletList') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Daftar poin"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('orderedList') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Daftar bernomor"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant={editor.isActive('blockquote') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Kutipan"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="size-4" aria-hidden="true" />
        </Button>
        <span className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />

        <Button
          type="button"
          variant={showLinkBar || editor.isActive('link') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 px-2"
          title="Sisipkan tautan"
          onClick={() => {
            setLinkUrl(String(editor.getAttributes('link').href ?? ''));
            setShowLinkBar((v) => !v);
            setShowImageBar(false);
            setShowYoutubeBar(false);
          }}
        >
          <Link2 className="size-4" aria-hidden="true" />
        </Button>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          aria-label="Unggah gambar ke artikel"
          className="hidden"
          onChange={handleFileInput}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="h-8 gap-1.5 px-2.5 text-xs"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <ImageUp className="size-3.5" aria-hidden="true" />
          )}
          {uploading ? 'Mengunggah...' : 'Unggah Gambar'}
        </Button>

        <Button
          type="button"
          variant={showImageBar ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 gap-1 px-2 text-xs"
          title="Sisipkan gambar via URL"
          onClick={() => {
            setShowImageBar((v) => !v);
            setShowLinkBar(false);
            setShowYoutubeBar(false);
          }}
        >
          <ImagePlus className="size-3.5" aria-hidden="true" />
          URL
        </Button>

        <Button
          type="button"
          variant={editor.isActive('table') ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 gap-1 px-2 text-xs"
          title="Sisipkan tabel 3×3"
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
        >
          <Table2 className="size-3.5" aria-hidden="true" />
          Tabel
        </Button>

        <Button
          type="button"
          variant={showYoutubeBar ? 'secondary' : 'ghost'}
          size="sm"
          className="h-8 gap-1 px-2 text-xs"
          title="Sematkan video YouTube"
          onClick={() => {
            setShowYoutubeBar((v) => !v);
            setShowImageBar(false);
            setShowLinkBar(false);
          }}
        >
          <Video className="size-3.5 text-red-600" aria-hidden="true" />
          YouTube
        </Button>
      </div>

      {editor.isActive('table') && (
        <div className="flex flex-wrap items-center gap-1 border-b bg-muted/20 px-2.5 py-1.5 text-xs">
          <span className="mr-1 font-medium text-muted-foreground">Tabel:</span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-6 px-2 text-xs"
            onClick={() => editor.chain().focus().addRowAfter().run()}
          >
            + Baris
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-6 px-2 text-xs"
            onClick={() => editor.chain().focus().addColumnAfter().run()}
          >
            + Kolom
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-6 px-2 text-xs"
            onClick={() => editor.chain().focus().deleteRow().run()}
          >
            - Baris
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-6 px-2 text-xs"
            onClick={() => editor.chain().focus().deleteColumn().run()}
          >
            - Kolom
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-6 px-2 text-xs text-destructive"
            onClick={() => editor.chain().focus().deleteTable().run()}
          >
            Hapus Tabel
          </Button>
        </div>
      )}

      {showYoutubeBar && (
        <div className="grid grid-cols-1 gap-2 border-b bg-muted/20 p-2.5 sm:grid-cols-12">
          <Input
            className="h-8 text-xs sm:col-span-9"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="Tempel link YouTube (https://www.youtube.com/watch?v=... atau https://youtu.be/...)"
          />
          <Button
            type="button"
            size="sm"
            className="h-8 sm:col-span-3"
            onClick={handleInsertYoutube}
          >
            Sematkan Video
          </Button>
        </div>
      )}

      {showImageBar && (
        <div className="grid grid-cols-1 gap-2 border-b bg-muted/20 p-2.5 sm:grid-cols-12">
          <Input
            className="h-8 text-xs sm:col-span-6"
            value={imgUrl}
            onChange={(e) => setImgUrl(e.target.value)}
            placeholder="Tempel URL gambar (https://...)"
          />
          <Input
            className="h-8 text-xs sm:col-span-4"
            value={imgAlt}
            onChange={(e) => setImgAlt(e.target.value)}
            placeholder="Keterangan gambar (opsional)"
          />
          <Button
            type="button"
            size="sm"
            className="h-8 sm:col-span-2"
            onClick={handleInsertImageUrl}
          >
            Sisipkan
          </Button>
        </div>
      )}

      {showLinkBar && (
        <div className="grid grid-cols-1 gap-2 border-b bg-muted/20 p-2.5 sm:grid-cols-12">
          <Input
            className="h-8 text-xs sm:col-span-9"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://... (kosongkan untuk menghapus tautan)"
          />
          <Button type="button" size="sm" className="h-8 sm:col-span-3" onClick={handleInsertLink}>
            Simpan Tautan
          </Button>
        </div>
      )}
    </>
  );
}
