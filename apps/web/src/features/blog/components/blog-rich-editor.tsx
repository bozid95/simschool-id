import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableRow } from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Youtube from '@tiptap/extension-youtube';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { uploadBlogImageFile } from '../blog-media';
import { BlogRichEditorToolbar } from './blog-rich-editor-toolbar';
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
  const editorRef = useRef<Editor | null>(null);
  const [uploading, setUploading] = useState(false);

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
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube.configure({ nocookie: true, controls: true, width: 640, height: 360 }),
      Placeholder.configure({ placeholder }),
    ],
    content: legacyMarkdownToHtml(value),
    editorProps: {
      attributes: {
        class:
          'min-h-[420px] max-md:min-h-[300px] px-4 py-3 text-sm leading-relaxed text-foreground focus:outline-none [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_a]:text-primary [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:bg-muted/60 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border [&_td]:px-3 [&_td]:py-2 [&_iframe]:my-4 [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-lg',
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

  if (!editor) return null;

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <BlogRichEditorToolbar
        editor={editor}
        uploading={uploading}
        onUploadFiles={(files) => void handleImageFiles(files)}
      />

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
