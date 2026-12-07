import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DOC_ARTICLES } from './guide-articles';
import { ArticleDocumentation, OverviewDocumentation } from './guide-documentation';
import { DOC_GROUPS } from './guide-flows';
import { NAV_ITEMS } from './guide-nav';

export function GuideContent({
  activeKey,
  onSelectTopic,
  publicMode = false,
}: {
  activeKey: string;
  onSelectTopic: (key: string) => void;
  publicMode?: boolean;
}) {
  const [search, setSearch] = useState('');
  const trimmedSearch = search.trim().toLowerCase();

  const visibleArticles = useMemo(
    () => DOC_ARTICLES.filter((a) => publicMode || !a.publicOnly),
    [publicMode],
  );

  const visibleNavItems = useMemo(
    () => NAV_ITEMS.filter((i) => publicMode || !i.publicOnly),
    [publicMode],
  );

  const searchResults = useMemo(() => {
    if (!trimmedSearch) return [];
    return visibleArticles.filter((sec) => {
      const hay = [
        sec.title,
        sec.summary,
        ...(sec.concepts ?? []),
        ...sec.steps.flatMap((st) => [st.title, st.detail]),
        ...sec.faqs.flatMap((f) => [f.question, f.cause, f.solution]),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(trimmedSearch);
    });
  }, [trimmedSearch, visibleArticles]);

  const activeIndex = visibleNavItems.findIndex((i) => i.key === activeKey);
  const prevItem = activeIndex > 0 ? visibleNavItems[activeIndex - 1] : null;
  const nextItem =
    activeIndex >= 0 && activeIndex < visibleNavItems.length - 1
      ? visibleNavItems[activeIndex + 1]
      : null;
  const activeArticle = visibleArticles.find((a) => a.key === activeKey);

  const selectTopic = (key: string) => {
    onSelectTopic(key);
    setSearch('');
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <aside className="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-20 lg:w-64">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Cari dokumentasi / Q&A..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="lg:hidden">
          <Select value={activeKey} onValueChange={selectTopic}>
            <SelectTrigger>
              <SelectValue placeholder="Pilih topik dokumentasi" />
            </SelectTrigger>
            <SelectContent>
              {visibleNavItems.map((item) => (
                <SelectItem key={item.key} value={item.key}>
                  {item.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <nav
          aria-label="Daftar isi dokumentasi"
          className="hidden flex-col gap-4 rounded-xl border bg-card p-3 shadow-xs lg:flex"
        >
          {DOC_GROUPS.map((group) => {
            const items = visibleNavItems.filter((i) => i.group === group.key);
            if (items.length === 0) return null;
            return (
              <div key={group.key} className="flex flex-col gap-1">
                <div className="px-2 text-2xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.label}
                </div>
                {items.map((item) => {
                  const isActive = !trimmedSearch && activeKey === item.key;
                  const ItemIcon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => selectTopic(item.key)}
                      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                    >
                      <ItemIcon className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.title}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        {trimmedSearch ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Ditemukan <strong>{searchResults.length}</strong> topik untuk &ldquo;{search}
                &rdquo;
              </p>
              <Button type="button" variant="ghost" size="sm" onClick={() => setSearch('')}>
                Hapus pencarian
              </Button>
            </div>
            {searchResults.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  Tidak ada dokumentasi atau Q&amp;A yang cocok dengan kata kunci tersebut.
                </CardContent>
              </Card>
            ) : (
              searchResults.map((sec) => (
                <Card key={sec.key}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex size-8 items-center justify-center rounded-lg ${sec.badgeColor}`}
                        >
                          <sec.icon className="size-4" aria-hidden="true" />
                        </span>
                        <div>
                          <CardTitle className="text-base">{sec.title}</CardTitle>
                          <CardDescription className="text-xs">{sec.summary}</CardDescription>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => selectTopic(sec.key)}
                      >
                        Baca topik
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2 text-xs text-muted-foreground">
                    <div>
                      <strong>Langkah:</strong> {sec.steps.map((s) => s.title).join(' · ')}
                    </div>
                    {sec.faqs.length > 0 && (
                      <div>
                        <strong>Q&amp;A:</strong> {sec.faqs.map((f) => f.question).join(' · ')}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        ) : activeKey === 'overview' ? (
          <OverviewDocumentation onSelectTopic={selectTopic} publicMode={publicMode} />
        ) : activeArticle ? (
          <ArticleDocumentation
            article={activeArticle}
            onSelectTopic={selectTopic}
            publicMode={publicMode}
          />
        ) : null}

        {!trimmedSearch && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            {prevItem ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => selectTopic(prevItem.key)}
                className="gap-2"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>{prevItem.title}</span>
              </Button>
            ) : (
              <span />
            )}
            {nextItem && (
              <Button
                type="button"
                variant="outline"
                onClick={() => selectTopic(nextItem.key)}
                className="ml-auto gap-2"
              >
                <span>{nextItem.title}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
