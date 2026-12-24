import {
  Award,
  CalendarDays,
  Download,
  FileText,
  Newspaper,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { postHref } from '../home-layouts/utils';
import type { PublicWebsiteHome } from '../types';

type SearchResultItem = {
  id: string;
  title: string;
  subtitle?: string;
  to: string;
  external?: boolean;
};

type SearchGroup = {
  key: string;
  label: string;
  icon: typeof Newspaper;
  items: SearchResultItem[];
};

export function PublicSiteSearchDialog({
  open,
  onOpenChange,
  schoolSlug,
  base,
  home,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolSlug: string;
  base: string;
  home?: PublicWebsiteHome;
}) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const handleOpenChange = (next: boolean) => {
    if (!next) setQuery('');
    onOpenChange(next);
  };

  const groups = useMemo<SearchGroup[]>(() => {
    if (!home) return [];
    const q = query.trim().toLowerCase();
    const matches = (...fields: (string | null | undefined)[]) => {
      if (!q) return true;
      return fields.some((f) => (f ?? '').toLowerCase().includes(q));
    };

    const seenPosts = new Set<string>();
    const posts: SearchResultItem[] = [];
    for (const p of [...(home.pinnedPosts ?? []), ...(home.latestPosts ?? [])]) {
      if (seenPosts.has(p.id)) continue;
      seenPosts.add(p.id);
      if (matches(p.title, p.excerpt, p.category?.name)) {
        posts.push({
          id: p.id,
          title: p.title,
          subtitle: p.category?.name ?? p.excerpt ?? undefined,
          to: postHref(schoolSlug, p.slug),
        });
      }
    }

    const pages: SearchResultItem[] = (home.website.pages ?? [])
      .filter((p) => p.slug && p.title && matches(p.title, p.slug, p.content))
      .map((p) => ({
        id: p.slug,
        title: p.title,
        subtitle: `/p/${p.slug}`,
        to: `${base}/p/${p.slug}`,
      }));

    const events: SearchResultItem[] = (home.website.events ?? [])
      .filter((ev) => matches(ev.title, ev.location, ev.category, ev.description))
      .map((ev) => ({
        id: ev.id,
        title: ev.title,
        subtitle: [ev.startDate, ev.location].filter(Boolean).join(' · ') || undefined,
        to: `${base}/agenda`,
      }));

    const teachers: SearchResultItem[] =
      home.website.showTeachersPublic === false
        ? []
        : (home.publicTeachers ?? [])
            .filter((t) => matches(t.name, t.roleTitle, t.employmentType))
            .map((t) => ({
              id: t.id,
              title: t.name,
              subtitle: t.roleTitle || t.employmentType || undefined,
              to: `${base}/guru`,
            }));

    const ekskuls: SearchResultItem[] =
      home.website.showExtracurricularsPublic === false
        ? []
        : (home.publicExtracurriculars ?? [])
            .filter((ex) => matches(ex.name, ex.coachName, ex.schedule, ex.description))
            .map((ex) => ({
              id: ex.id,
              title: ex.name,
              subtitle: [ex.coachName, ex.schedule].filter(Boolean).join(' · ') || undefined,
              to: `${base}/ekskul`,
            }));

    const achievements: SearchResultItem[] = (home.website.achievements ?? [])
      .filter((ac) => matches(ac.title, ac.studentOrTeam, ac.level, ac.category, ac.year))
      .map((ac) => ({
        id: ac.id,
        title: ac.title,
        subtitle: [ac.studentOrTeam, ac.level, ac.year].filter(Boolean).join(' · ') || undefined,
        to: `${base}/prestasi`,
      }));

    const downloads: SearchResultItem[] = (home.website.downloads ?? [])
      .filter((dl) => matches(dl.title, dl.category, dl.description))
      .map((dl) => ({
        id: dl.id,
        title: dl.title,
        subtitle: dl.category || dl.description || undefined,
        to: dl.url,
        external: /^https?:\/\//i.test(dl.url),
      }));

    const limit = q ? 8 : 3;
    return [
      { key: 'posts', label: 'Berita & Pengumuman', icon: Newspaper, items: posts.slice(0, limit) },
      { key: 'pages', label: 'Halaman', icon: FileText, items: pages.slice(0, limit) },
      { key: 'events', label: 'Agenda Kegiatan', icon: CalendarDays, items: events.slice(0, limit) },
      { key: 'teachers', label: 'Guru & PTK', icon: Users, items: teachers.slice(0, limit) },
      { key: 'ekskul', label: 'Ekstrakurikuler', icon: Sparkles, items: ekskuls.slice(0, limit) },
      { key: 'achievements', label: 'Prestasi', icon: Award, items: achievements.slice(0, limit) },
      { key: 'downloads', label: 'Unduhan', icon: Download, items: downloads.slice(0, limit) },
    ].filter((g) => g.items.length > 0);
  }, [home, query, schoolSlug, base]);

  const handleSelect = (item: SearchResultItem) => {
    handleOpenChange(false);
    if (item.external) {
      window.open(item.to, '_blank', 'noopener,noreferrer');
    } else {
      void navigate(item.to);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex max-h-[82vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Cari di website</DialogTitle>
          <DialogDescription>
            Cari berita, halaman, agenda, guru, ekstrakurikuler, prestasi, atau dokumen unduhan.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 border-b px-3.5 py-2.5 pr-12">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari berita, halaman, agenda, guru, prestasi..."
            aria-label="Kata kunci pencarian"
            className="h-9 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
          />
          <kbd className="hidden shrink-0 rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {!home ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Memuat data website...
            </div>
          ) : groups.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Tidak ada hasil yang cocok dengan &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {groups.map((group) => {
                const Icon = group.icon;
                return (
                  <section key={group.key} className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 px-2 text-xs font-semibold text-muted-foreground">
                      <Icon className="size-3.5" aria-hidden="true" />
                      <span>{group.label}</span>
                    </div>
                    <ul className="flex flex-col gap-0.5">
                      {group.items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleSelect(item)}
                            className="flex w-full flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                          >
                            <span className="line-clamp-1 text-sm font-medium text-foreground">
                              {item.title}
                            </span>
                            {item.subtitle && (
                              <span className="line-clamp-1 text-xs text-muted-foreground">
                                {item.subtitle}
                              </span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
