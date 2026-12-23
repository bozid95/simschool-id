import { useMemo, type ReactNode } from 'react';

import { normalizeImageUrl } from '../types';

const YOUTUBE_EMBED_RE =
  /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\/[a-zA-Z0-9_-]+/i;
const FORBIDDEN_ARTICLE_TAGS = new Set([
  'SCRIPT',
  'OBJECT',
  'EMBED',
  'LINK',
  'META',
  'BASE',
  'STYLE',
  'FORM',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'BUTTON',
]);

function sanitizeArticleHtml(rawHtml: string): string {
  if (typeof window === 'undefined' || !rawHtml) return '';
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const clean = (el: Element) => {
    for (const child of Array.from(el.children)) {
      const tag = child.tagName.toUpperCase();
      if (FORBIDDEN_ARTICLE_TAGS.has(tag)) {
        child.remove();
        continue;
      }
      if (tag === 'IFRAME') {
        const src = (child.getAttribute('src') ?? '').trim();
        if (!YOUTUBE_EMBED_RE.test(src)) {
          child.remove();
          continue;
        }
        child.setAttribute('allowfullscreen', 'true');
        child.setAttribute('loading', 'lazy');
      }
      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        const val = attr.value.trim();
        if (name.startsWith('on') || name === 'srcdoc') {
          child.removeAttribute(attr.name);
          continue;
        }
        if (
          (name === 'href' || name === 'src' || name === 'poster') &&
          (/^\s*javascript:/i.test(val) || /^\s*data:text\/html/i.test(val))
        ) {
          child.removeAttribute(attr.name);
        }
      }
      clean(child);
    }
  };
  clean(doc.body);
  return doc.body.innerHTML;
}

function isHtmlArticle(raw: string): boolean {
  return /<\/?(p|h[1-6]|ul|ol|li|blockquote|img|figure|strong|em|u|a|br|pre|div)\b/i.test(raw);
  return /<\/?(p|h[1-6]|ul|ol|li|blockquote|img|figure|strong|em|u|a|br|pre|div|table|iframe)\b/i.test(
    raw,
  );
}

function isSafeHttpUrl(url: string): boolean {
  return /^https?:\/\/\S+$/i.test(url.trim());
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+)\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm break-all text-foreground"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
      if (m && isSafeHttpUrl(m[2])) {
        nodes.push(
          <a
            key={key++}
            href={m[2]}
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            {m[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export function RichContent({ content }: { content: string }) {
  const htmlMode = isHtmlArticle(content);
  const safeHtml = useMemo(
    () => (htmlMode ? sanitizeArticleHtml(content) : ''),
    [content, htmlMode],
  );

  if (htmlMode) {
    return (
      <div
        className="space-y-3 text-base leading-relaxed text-foreground/90 [&_h2]:pt-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-foreground [&_h3]:pt-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_p]:leading-7 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-x-auto [&_table]:text-sm [&_th]:border [&_th]:bg-muted/60 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border [&_td]:px-3 [&_td]:py-2 [&_iframe]:my-4 [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-lg [&_iframe]:border"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    );
  }

  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '') {
      i += 1;
      continue;
    }

    const imgMatch = /^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/.exec(trimmed);
    if (imgMatch && isSafeHttpUrl(imgMatch[2])) {
      blocks.push(
        <figure key={key++} className="my-4 overflow-hidden rounded-lg border bg-muted/20">
          <img
            src={normalizeImageUrl(imgMatch[2])}
            alt={imgMatch[1] || 'Gambar artikel'}
            loading="lazy"
            decoding="async"
            width={1200}
            height={675}
            className="h-auto max-h-[460px] w-full object-cover"
          />
          {imgMatch[1] && (
            <figcaption className="border-t px-3 py-2 text-center text-sm text-muted-foreground">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>,
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3
          key={key++}
          className="scroll-mt-24 pt-2 text-lg font-semibold tracking-tight wrap-break-word text-foreground"
        >
          {renderInline(trimmed.slice(4))}
        </h3>,
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2
          key={key++}
          className="scroll-mt-24 pt-3 text-xl font-bold tracking-tight wrap-break-word text-foreground"
        >
          {renderInline(trimmed.slice(3))}
        </h2>,
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="border-l-2 border-primary bg-muted/30 py-2 pr-3 pl-4 text-base italic wrap-break-word text-muted-foreground"
        >
          {quoteLines.map((ql, idx) => (
            <p key={idx}>{renderInline(ql)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul
          key={key++}
          className="list-disc space-y-1.5 pl-6 text-base leading-relaxed wrap-break-word"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol
          key={key++}
          className="list-decimal space-y-1.5 pl-6 text-base leading-relaxed wrap-break-word"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={key++} className="text-base leading-[1.75] wrap-break-word text-foreground/90">
        {renderInline(paraLines.join(' '))}
      </p>,
    );
  }

  return <div className="flex min-w-0 flex-col gap-4 wrap-break-word">{blocks}</div>;
}
