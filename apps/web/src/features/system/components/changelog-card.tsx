import type { ReactNode } from 'react';

export interface ChangelogSection {
  title: string;
  items: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string | null;
  sections: ChangelogSection[];
}

/** Parser ringan untuk format Keep a Changelog di CHANGELOG.md. */
export function parseChangelog(raw: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  const blocks = raw.split(/\r?\n(?=## \[)/);

  for (const block of blocks) {
    const heading = /^## \[([^\]]+)\](?:\s*-\s*(\S+))?/.exec(block);
    if (!heading) continue;

    const version = heading[1].trim();
    const date = heading[2]?.trim() ?? null;
    const sections: ChangelogSection[] = [];
    let current: ChangelogSection | null = null;

    for (const line of block.split(/\r?\n/).slice(1)) {
      const subHeading = /^###\s+(.+)$/.exec(line.trim());
      if (subHeading) {
        current = { title: subHeading[1].trim(), items: [] };
        sections.push(current);
        continue;
      }
      const bullet = /^-\s+(.+)$/.exec(line.trim());
      if (bullet) {
        if (!current) {
          current = { title: 'Perubahan', items: [] };
          sections.push(current);
        }
        current.items.push(bullet[1].trim());
      }
    }

    if (sections.some((s) => s.items.length > 0)) {
      entries.push({ version, date, sections });
    }
  }

  return entries;
}

/** Render teks inline sederhana (**tebal**, _miring_, `kode`) tanpa dangerouslySetInnerHTML. */
export function renderInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|_[^_]+_)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-medium text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (
      (part.startsWith('*') && part.endsWith('*')) ||
      (part.startsWith('_') && part.endsWith('_'))
    ) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}
