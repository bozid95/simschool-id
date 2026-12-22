import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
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
  Underline as UnderlineIcon,
  Undo2,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { uploadBlogImageFile } from '../blog-media';
import { normalizeImageUrl } from '../types';
import { ResizableImage } from './resizable-image-extension';

function isHtmlContent(raw: string): boolean {
  return /<\/?(p|h[1-6]|ul|ol|li|blockquote|img|figure|strong|em|u|a|br|pre|div)\b/i.test(raw);
}

function escapeHtmlText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function legacyMarkdownToHtml(raw: string): string {
  if (!raw.trim() || isHtmlContent(raw)) return raw;
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    const img = /^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/.exec(t);
    if (img) {
      out.push(
        `<img src="${img[2]}" alt="${escapeHtmlText(img[1])}" data-width="100%" data-align="center" />`,
      );
      continue;
    }
    if (t.startsWith('### ')) {
      out.push(`<h3>${escapeHtmlText(t.slice(4))}</h3>`);
      continue;
    }
    if (t.startsWith('## ')) {
      out.push(`<h2>${escapeHtmlText(t.slice(3))}</h2>`);
      continue;
    }
    if (t.startsWith('> ')) {
      out.push(`<blockquote><p>${escapeHtmlText(t.slice(2))}</p></blockquote>`);
      continue;
    }
    const inline = escapeHtmlText(t)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(
        /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
      );
    out.push(`<p>${inline}</p>`);
  }
  return out.join('');
}

export function BlogRichEditor({
  value,
  onChange,
  placeholder = 'Tulis berita di sini... Bisa unggah, tarik (drag & drop), atau tempel (Ctrl+V) gambar langsung ke tulisan.',
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showImageBar, setShowImageBar] = useState(false);
  const [imgUrl, setImgUrl] = useState('');
  const [imgAlt, setImgAlt] = useState('');
  const [showLinkBar, setShowLinkBar] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const handleImageFiles = async (files: File[]) => {
    const activeEditor = editorRef.current;
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (images.length === 0 || !activeEditor) return;
    setUploading(true);
    try {
      for (const file of images) {
        const url = await uploadBlogImageFile(file);
        activeEditor
          .chain()
          .focus()
          .setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, '') })
          .run();
      }
      toast.success(
        images.length > 1
          ? `${images.length} gambar berhasil diunggah.`
          : 'Gambar berhasil diunggah. Klik gambar untuk mengatur ukuran.',
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' },
      }),
      ResizableImage.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: legacyMarkdownToHtml(value),
    editorProps: {
      attributes: {
        class:
          'min-h-[420px] max-md:min-h-[300px] px-4 py-3 text-sm leading-relaxed text-foreground focus:outline-none [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_a]:text-primary [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs',
      },
      handlePaste: (_view, event) => {
        const items = Array.from(event.clipboardData?.items ?? []);
        const imageFiles = items
          .filter((item) => item.type.startsWith('image/'))
          .map((item) => item.getAsFile())
          .filter((f): f is File => f !== null);
        if (imageFiles.length > 0) {
          event.preventDefault();
          void handleImageFiles(imageFiles);
          return true;
        }
        return false;
      },
      handleDrop: (_view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((f) =>
          f.type.startsWith('image/'),
        );
        if (files.length > 0) {
          event.preventDefault();
          void handleImageFiles(files);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.isEmpty ? '' : ed.getHTML();
      onChange(html);
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length > 0) void handleImageFiles(files);
  };

  const handleInsertImageUrl = () => {
    const clean = normalizeImageUrl(imgUrl.trim());
    if (!clean) {
      toast.error('URL gambar harus diawali http:// atau https://');
      return;
    }
    editor
      ?.chain()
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
      editor?.chain().focus().unsetLink().run();
      setShowLinkBar(false);
      return;
    }
    if (!/^https?:\/\/\S+$/i.test(clean)) {
      toast.error('URL tautan harus diawali http:// atau https://');
      return;
    }
    editor?.chain().focus().extendMarkRange('link').setLink({ href: clean }).run();
    setLinkUrl('');
    setShowLinkBar(false);
  };

  if (!editor) return null;

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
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
          }}
        >
          <ImagePlus className="size-3.5" aria-hidden="true" />
          URL
        </Button>
      </div>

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

      <EditorContent editor={editor} />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-3 py-1.5 text-[11px] text-muted-foreground">
        <span>
          Tips: Copy-paste (Ctrl+V) atau tarik gambar langsung ke editor. Klik gambar untuk resize.
        </span>
        <span>{editor.getText().trim().length} karakter</span>
      </div>
    </div>
  );
}
