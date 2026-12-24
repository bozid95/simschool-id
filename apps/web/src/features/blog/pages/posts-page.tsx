import { Archive, ExternalLink, Eye, Pencil, Pin, Plus, Send, Trash2 } from 'lucide-react';
import { useUrlState, useUrlNumber, useUrlSearch } from '@/hooks/use-url-state';
import { RowActions, RowActionButton } from '@/components/row-actions';
import { FilterBar, FilterField, SearchFilter, SelectFilter } from '@/components/filter-bar';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { PageHeader } from '@/components/layout/page-header';
import { SearchableSelect } from '@/components/searchable-select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMe } from '@/features/auth/use-me';
import { api } from '@/lib/api';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import {
  useArchiveBlogPost,
  useBlogCategories,
  useBlogPosts,
  useDeleteBlogPost,
  usePublishBlogPost,
} from '../hooks';
import { POST_STATUS_LABELS, type BlogPostListItem, type PostStatus } from '../types';
import { useSchoolWebsiteHref } from '../use-website-domain';
import { ALL } from '@/lib/select-values';
import { CategoriesPanel } from './categories-page';

function isScheduledPost(p: BlogPostListItem): boolean {
  if (p.status !== 'PUBLISHED' || !p.publishedAt) return false;
  const t = new Date(p.publishedAt).getTime();
  return !Number.isNaN(t) && t > Date.now();
}

function formatScheduledDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function statusVariant(status: PostStatus): 'default' | 'secondary' | 'outline' {
  if (status === 'PUBLISHED') return 'default';
  if (status === 'DRAFT') return 'secondary';
  return 'outline';
}

export function Component() {
  const { data: me } = useMe();
  const perms = new Set(me?.permissions ?? []);
  const canWrite = perms.has('blog.post.write');
  const canManage = perms.has('blog.category.manage');
  const { data: dashboard } = useQuery({
    queryKey: ['blog', 'dashboard'],
    queryFn: () => api.get<{ schoolSlug: string | null }>('/blog/dashboard'),
  });
  const schoolSlug = dashboard?.schoolSlug;
  const websiteLink = useSchoolWebsiteHref(schoolSlug, canManage);
  const canPublish = perms.has('blog.post.publish');

  const [search, setSearch] = useUrlSearch();
  const [status, setStatus] = useUrlState('status', ALL, [ALL, 'PUBLISHED', 'DRAFT', 'ARCHIVED']);
  const [categoryId, setCategoryId] = useUrlState('category', ALL);
  const [page, setPage] = useUrlNumber('page', 1);
  const [pageSize, setPageSize] = useUrlNumber('size', 20);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);

  const { data: categories = [] } = useBlogCategories();
  const {
    data: postsRes,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useBlogPosts({
    page,
    pageSize,
    search: debouncedSearch || undefined,
    status: status !== ALL ? (status as PostStatus) : undefined,
    categoryId: categoryId !== ALL ? categoryId : undefined,
  });

  const publishMut = usePublishBlogPost();
  const archiveMut = useArchiveBlogPost();
  const deleteMut = useDeleteBlogPost();

  const posts = postsRes?.data ?? [];
  const meta = postsRes?.meta ?? { page: 1, pageSize, total: 0 };
  const hasActiveFilters = !!debouncedSearch || status !== ALL || categoryId !== ALL;

  const resetFilters = () => {
    setSearch('');
    setStatus(ALL);
    setCategoryId(ALL);
    setPage(1);
  };

  const columns = useMemo<DataTableColumn<BlogPostListItem>[]>(
    () => [
      {
        id: 'title',
        header: 'Judul',
        sortValue: (p) => p.title,
        hideable: false,
        cell: (p) => (
          <div>
            <div className="flex items-center gap-1.5 font-medium">
              {p.isPinned && <Pin className="size-3.5 text-amber-500" aria-label="Disematkan" />}
              <span>{p.title}</span>
            </div>
            <div className="font-mono text-xs text-muted-foreground">/{p.slug}</div>
          </div>
        ),
      },
      {
        id: 'category',
        header: 'Kategori',
        sortValue: (p) => p.category?.name ?? '',
        cell: (p) => p.category?.name ?? '—',
      },
      {
        id: 'status',
        header: 'Status',
        sortValue: (p) => (isScheduledPost(p) ? 'Terjadwal' : POST_STATUS_LABELS[p.status]),
        cell: (p) =>
          isScheduledPost(p) && p.publishedAt ? (
            <div className="flex flex-col items-start gap-0.5">
              <Badge
                variant="outline"
                className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
              >
                Terjadwal
              </Badge>
              <span className="text-[11px] text-muted-foreground">
                {formatScheduledDateTime(p.publishedAt)}
              </span>
            </div>
          ) : (
            <Badge variant={statusVariant(p.status)}>{POST_STATUS_LABELS[p.status]}</Badge>
          ),
      },
      {
        id: 'author',
        header: 'Penulis',
        sortValue: (p) => p.author.name,
        className: 'text-sm text-muted-foreground',
        cell: (p) => p.author.name,
      },
      {
        id: 'views',
        header: 'Dilihat',
        align: 'right',
        sortValue: (p) => p.viewCount ?? 0,
        className: 'text-sm text-muted-foreground tabular-nums',
        cell: (p) => (
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3.5 text-muted-foreground/70" aria-hidden="true" />
            {(p.viewCount ?? 0).toLocaleString('id-ID')}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Aksi',
        align: 'right',
        hideable: false,
        cell: (p) => (
          <RowActions
            label={p.title}
            items={[
              {
                label: 'Terbitkan',
                icon: Send,
                hidden: !canPublish || p.status === 'PUBLISHED',
                disabled: publishMut.isPending,
                onSelect: () =>
                  publishMut.mutate(p.id, {
                    onSuccess: () => toast.success('Berita dipublikasikan'),
                    onError: (err) => toast.error(err.message),
                  }),
              },
              {
                label: 'Arsipkan',
                icon: Archive,
                hidden: !canPublish || p.status !== 'PUBLISHED',
                disabled: archiveMut.isPending,
                onSelect: () =>
                  archiveMut.mutate(p.id, {
                    onSuccess: () => toast.success('Berita diarsipkan'),
                    onError: (err) => toast.error(err.message),
                  }),
              },
              {
                label: 'Hapus draft',
                icon: Trash2,
                destructive: true,
                confirm: {
                  title: `Hapus draft "${p.title}"?`,
                  description: 'Draft yang dihapus tidak bisa dikembalikan.',
                  confirmLabel: 'Hapus draft',
                  destructive: true,
                },
                hidden: !canPublish || p.status !== 'DRAFT',
                disabled: deleteMut.isPending,
                onSelect: () =>
                  deleteMut.mutate(p.id, {
                    onSuccess: () => toast.success('Draft dihapus'),
                    onError: (err) => toast.error(err.message),
                  }),
              },
            ]}
          >
            {p.status === 'PUBLISHED' && websiteLink && (
              <Button asChild size="sm" variant="ghost" className="h-8 gap-1 px-2 text-xs">
                <a
                  href={`${websiteLink.href.replace(/\/$/, '')}/blog/${p.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  Lihat
                </a>
              </Button>
            )}
            {canWrite && (
              <RowActionButton icon={Pencil} to={`/blog/posts/${p.id}/edit`}>
                Ubah
              </RowActionButton>
            )}
          </RowActions>
        ),
      },
    ],
    [canWrite, canPublish, websiteLink, publishMut, archiveMut, deleteMut],
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') ?? '';
  if (rawTab === 'agenda') return <Navigate to="/blog/agenda" replace />;
  const activeTab = rawTab === 'categories' ? 'categories' : 'posts';

  const handleTabChange = (nextTab: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', nextTab);
        return next;
      },
      { replace: true },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Berita & Info"
        description="Kelola berita, pengumuman, artikel, dan kategori rubrik untuk website sekolah"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {websiteLink && (
              <Button asChild variant="outline">
                <a href={websiteLink.href} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" aria-hidden="true" />
                  Website sekolah
                </a>
              </Button>
            )}
            {canWrite && activeTab === 'posts' && (
              <Button asChild>
                <Link to="/blog/posts/new">
                  <Plus className="size-4" aria-hidden="true" />
                  Tulis berita
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex flex-col gap-6">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="posts">Daftar Berita</TabsTrigger>
          <TabsTrigger value="categories">Kategori ({categories.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-0">
          <Card>
        <CardContent className="pt-6 max-md:pt-0">
          <DataTable
            data={posts}
            columns={columns}
            getRowId={(p) => p.id}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            onRefresh={() => void refetch()}
            isRefreshing={isFetching && !isLoading}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            emptyAction={
              canWrite ? (
                <Button asChild size="sm">
                  <Link to="/blog/posts/new">
                    <Plus className="size-4" aria-hidden="true" />
                    Tulis berita
                  </Link>
                </Button>
              ) : undefined
            }
            emptyMessage="Belum ada berita."
            emptyFilteredMessage="Belum ada berita yang sesuai filter."
            toolbar={
              <FilterBar>
                <SearchFilter
                  id="blog-search"
                  label="Cari berita"
                  value={search}
                  onChange={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  placeholder="Judul atau ringkasan"
                />
                <SelectFilter
                  id="blog-filter-status"
                  label="Status"
                  value={status}
                  onChange={(v) => {
                    setStatus(v);
                    setPage(1);
                  }}
                  options={[
                    { value: ALL, label: 'Semua status' },
                    { value: 'DRAFT', label: 'Draft' },
                    { value: 'PUBLISHED', label: 'Terbit' },
                    { value: 'ARCHIVED', label: 'Arsip' },
                  ]}
                />
                <FilterField id="blog-filter-cat" label="Kategori">
                  <SearchableSelect
                    id="blog-filter-cat"
                    value={categoryId}
                    onValueChange={(v) => {
                      setCategoryId(v);
                      setPage(1);
                    }}
                    options={[
                      { value: ALL, label: 'Semua kategori' },
                      ...categories.map((c) => ({ value: c.id, label: c.name })),
                    ]}
                    placeholder="Semua kategori"
                    searchPlaceholder="Cari kategori..."
                    emptyMessage="Kategori tidak ditemukan."
                  />
                </FilterField>
              </FilterBar>
            }
            renderMobileCard={(p) => (
              <div className="flex flex-col gap-2 rounded-lg border p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold">{p.title}</div>
                  {isScheduledPost(p) ? (
                    <Badge
                      variant="outline"
                      className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    >
                      Terjadwal
                    </Badge>
                  ) : (
                    <Badge variant={statusVariant(p.status)}>{POST_STATUS_LABELS[p.status]}</Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {p.category?.name ?? 'Umum'} · {p.author.name}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {canWrite && (
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/blog/posts/${p.id}/edit`}>Ubah</Link>
                    </Button>
                  )}
                  {canPublish && p.status !== 'PUBLISHED' && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        publishMut.mutate(p.id, {
                          onSuccess: () => toast.success('Berita dipublikasikan'),
                        })
                      }
                    >
                      Terbitkan
                    </Button>
                  )}
                </div>
              </div>
            )}
            pagination={{
              page: meta.page,
              pageSize: meta.pageSize,
              total: meta.total,
              onPageChange: setPage,
              onPageSizeChange: setPageSize,
            }}
          />
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="categories" className="mt-0">
          <CategoriesPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
