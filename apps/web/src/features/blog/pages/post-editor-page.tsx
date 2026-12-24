import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  Eye,
  Loader2,
  Monitor,
  Save,
  Send,
  Smartphone,
} from 'lucide-react';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layout/page-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMe } from '@/features/auth/use-me';

import {
  useBlogCategories,
  useBlogPost,
  useCreateBlogPost,
  usePublishBlogPost,
  useUpdateBlogPost,
} from '../hooks';
import { BlogRichEditor } from '../components/blog-rich-editor';
import { RichContent } from '../components/rich-content';
import { normalizeImageUrl, type BlogCategory, type BlogPostDetail } from '../types';
import { NONE } from '@/lib/select-values';
import { PostCoverCard } from '../components/post-cover-card';
import { PostDetailsCard } from '../components/post-details-card';

function toDatetimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function PostEditorForm({
  existing,
  categories,
  canPublish,
}: {
  existing: BlogPostDetail | undefined;
  categories: BlogCategory[];
  canPublish: boolean;
}) {
  const isEdit = !!existing;
  const navigate = useNavigate();
  const createMut = useCreateBlogPost();
  const updateMut = useUpdateBlogPost();
  const publishMut = usePublishBlogPost();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [slug, setSlug] = useState(existing?.slug ?? '');
  const [categoryId, setCategoryId] = useState(existing?.category?.id ?? NONE);
  const [excerpt, setExcerpt] = useState(existing?.excerpt ?? '');
  const [coverImageUrl, setCoverImageUrl] = useState(existing?.coverImageUrl ?? '');
  const [content, setContent] = useState(existing?.content ?? '');
  const [isPinned, setIsPinned] = useState(existing?.isPinned ?? false);
  const [scheduledAt, setScheduledAt] = useState(() =>
    toDatetimeLocalValue(existing?.publishedAt),
  );
  const [now, setNow] = useState(() => Date.now());
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const initialScheduledAt = toDatetimeLocalValue(existing?.publishedAt);
  const dirty =
    title !== (existing?.title ?? '') ||
    slug !== (existing?.slug ?? '') ||
    categoryId !== (existing?.category?.id ?? NONE) ||
    excerpt !== (existing?.excerpt ?? '') ||
    coverImageUrl !== (existing?.coverImageUrl ?? '') ||
    content !== (existing?.content ?? '') ||
    isPinned !== (existing?.isPinned ?? false) ||
    scheduledAt !== initialScheduledAt;
  const { allowNavigation } = useUnsavedChanges(dirty);

  const scheduledDate = scheduledAt ? new Date(scheduledAt) : null;
  const isFutureSchedule =
    !!scheduledDate &&
    !Number.isNaN(scheduledDate.getTime()) &&
    scheduledDate.getTime() > now;
  const scheduledIso =
    scheduledDate && !Number.isNaN(scheduledDate.getTime()) ? scheduledDate.toISOString() : null;

  const busy = createMut.isPending || updateMut.isPending || publishMut.isPending;
  const mutError = createMut.error ?? updateMut.error ?? publishMut.error;

  const save = async (andPublish: boolean) => {
    const payload = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      categoryId: categoryId !== NONE ? categoryId : null,
      excerpt: excerpt.trim() || null,
      coverImageUrl: coverImageUrl.trim() || null,
      content: content.trim(),
      isPinned,
      ...(scheduledIso ? { publishedAt: scheduledIso } : {}),
    };

    try {
      const saved =
        isEdit && existing
          ? await updateMut.mutateAsync({ id: existing.id, ...payload })
          : await createMut.mutateAsync(payload);

      if (andPublish && canPublish && saved.status !== 'PUBLISHED') {
        await publishMut.mutateAsync({
          id: saved.id,
          publishedAt: isFutureSchedule ? scheduledIso : undefined,
        });
        toast.success(
          isFutureSchedule ? 'Berita dijadwalkan untuk terbit' : 'Berita disimpan dan dipublikasikan',
        );
      } else if (andPublish && canPublish && saved.status === 'PUBLISHED' && isFutureSchedule) {
        toast.success('Jadwal terbit berita diperbarui');
      } else {
        toast.success(isEdit ? 'Berita berhasil diperbarui' : 'Draft berita berhasil disimpan');
      }
      allowNavigation();
      void navigate('/blog/posts');
    } catch {}
  };

  const previewCover = normalizeImageUrl(coverImageUrl);
  const selectedCategory = categories.find((c) => c.id === categoryId);

  const previewBox = (
    <div className="min-h-[460px] rounded-lg border bg-card p-6">
      {selectedCategory && (
        <Badge variant="secondary" className="mb-3">
          {selectedCategory.name}
        </Badge>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-foreground">
        {title || '(Tanpa judul)'}
      </h2>
      {excerpt && <p className="mt-2 text-sm text-muted-foreground">{excerpt}</p>}
      {previewCover && (
        <div className="mt-4 overflow-hidden rounded-lg border">
          <img
            src={previewCover}
            alt={title || 'Gambar sampul'}
            className="max-h-72 w-full object-cover"
          />
        </div>
      )}
      <div className="mt-5 border-t pt-5">
        {content.trim() ? (
          <RichContent content={content} />
        ) : (
          <p className="text-sm text-muted-foreground">Belum ada isi berita.</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 max-md:pb-20">
      {mutError && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{mutError.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardContent className="flex flex-col gap-5 pt-6 max-md:pt-0">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="post-title">Judul berita</Label>
              <Input
                id="post-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Jadwal Penilaian Akhir Semester Ganjil 2026/2027"
                className="h-11 text-base font-medium"
              />
            </div>

            <Tabs defaultValue="write" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <TabsList>
                  <TabsTrigger value="write">Editor konten</TabsTrigger>
                  <TabsTrigger value="preview">Pratinjau</TabsTrigger>
                </TabsList>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setPreviewOpen(true)}
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  Pratinjau Layar Penuh
                </Button>
              </div>

              <TabsContent value="write" className="mt-0">
                <BlogRichEditor value={content} onChange={setContent} />
              </TabsContent>

              <TabsContent value="preview" className="mt-0">
                {previewBox}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5 xl:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Publikasi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <label className="flex items-start gap-2.5 text-sm">
                <Checkbox
                  checked={isPinned}
                  onCheckedChange={(c) => setIsPinned(c === true)}
                  className="mt-0.5"
                />
                <span>
                  <span className="font-medium text-foreground">Sematkan (Pin)</span>
                  <span className="block text-xs text-muted-foreground">
                    Tampilkan di bagian Pengumuman Penting beranda website.
                  </span>
                </span>
              </label>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="post-scheduled-at">Jadwalkan Terbit (Opsional)</Label>
                <Input
                  id="post-scheduled-at"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => {
                    setNow(Date.now());
                    setScheduledAt(e.target.value);
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  {isFutureSchedule
                    ? 'Berita akan tampil ke publik otomatis pada waktu tersebut.'
                    : 'Kosongkan untuk langsung terbit saat dipublikasikan.'}
                </p>
              </div>

              <div className="flex flex-col gap-2 border-t pt-4 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-30 max-md:flex-row max-md:border-t max-md:bg-background/95 max-md:p-3 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-md:backdrop-blur max-md:[&>*]:flex-1">
                {canPublish && (
                  <Button
                    type="button"
                    className="w-full"
                    disabled={busy || !title.trim() || !content.trim()}
                    onClick={() => void save(true)}
                  >
                    {busy ? (
                      <Loader2 className="animate-spin" aria-hidden="true" />
                    ) : isFutureSchedule ? (
                      <CalendarClock className="size-4" aria-hidden="true" />
                    ) : (
                      <Send className="size-4" aria-hidden="true" />
                    )}
                    {isFutureSchedule ? 'Jadwalkan Terbit' : 'Simpan & Terbitkan'}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={busy || !title.trim() || !content.trim()}
                  onClick={() => void save(false)}
                >
                  {busy ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  Simpan draft
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => setPreviewOpen(true)}
                >
                  <Eye className="size-4" aria-hidden="true" />
                  Pratinjau
                </Button>
              </div>
            </CardContent>
          </Card>

          <PostDetailsCard
            categories={categories}
            categoryId={categoryId}
            excerpt={excerpt}
            setCategoryId={setCategoryId}
            setExcerpt={setExcerpt}
            setSlug={setSlug}
            slug={slug}
          />

          <PostCoverCard
            coverImageUrl={coverImageUrl}
            previewCover={previewCover}
            setCoverImageUrl={setCoverImageUrl}
          />
        </div>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="flex max-h-[90vh] max-w-4xl flex-col overflow-hidden">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
              <div>
                <DialogTitle>Pratinjau Artikel</DialogTitle>
                <DialogDescription>
                  Lihat tampilan artikel sebelum dipublikasikan ke website sekolah.
                </DialogDescription>
              </div>
              <div className="inline-flex items-center rounded-lg border bg-muted/40 p-1">
                <Button
                  type="button"
                  size="sm"
                  variant={previewViewport === 'desktop' ? 'default' : 'ghost'}
                  className="h-7 gap-1.5 px-2.5 text-xs"
                  onClick={() => setPreviewViewport('desktop')}
                >
                  <Monitor className="size-3.5" aria-hidden="true" />
                  Desktop
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={previewViewport === 'mobile' ? 'default' : 'ghost'}
                  className="h-7 gap-1.5 px-2.5 text-xs"
                  onClick={() => setPreviewViewport('mobile')}
                >
                  <Smartphone className="size-3.5" aria-hidden="true" />
                  HP
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto rounded-lg bg-muted/20 p-4">
            <article
              className={
                previewViewport === 'mobile'
                  ? 'mx-auto max-w-[390px] rounded-2xl border bg-card p-4 shadow-sm'
                  : 'w-full rounded-xl border bg-card p-6 shadow-sm'
              }
            >
              {selectedCategory && (
                <Badge variant="secondary" className="mb-3">
                  {selectedCategory.name}
                </Badge>
              )}
              <h1
                className={
                  previewViewport === 'mobile'
                    ? 'text-xl font-bold tracking-tight text-foreground'
                    : 'text-2xl font-bold tracking-tight text-foreground sm:text-3xl'
                }
              >
                {title || '(Tanpa judul)'}
              </h1>
              {excerpt && <p className="mt-2 text-sm text-muted-foreground">{excerpt}</p>}
              {previewCover && (
                <div className="mt-4 overflow-hidden rounded-lg border">
                  <img
                    src={previewCover}
                    alt={title || 'Gambar sampul'}
                    className={
                      previewViewport === 'mobile'
                        ? 'aspect-16/10 w-full object-cover'
                        : 'max-h-96 w-full object-cover'
                    }
                  />
                </div>
              )}
              <div className="mt-5 border-t pt-5">
                {content.trim() ? (
                  <RichContent content={content} />
                ) : (
                  <p className="text-sm text-muted-foreground">Belum ada isi berita.</p>
                )}
              </div>
            </article>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function Component() {
  const { id } = useParams();
  const isEdit = !!id;
  const { data: me } = useMe();
  const canPublish = (me?.permissions ?? []).includes('blog.post.publish');

  const { data: existing, isLoading } = useBlogPost(id);
  const { data: categories = [] } = useBlogCategories();

  if (isEdit && isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/blog/posts">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke daftar berita
          </Link>
        </Button>
      </div>

      <PageHeader
        title={isEdit ? 'Ubah berita' : 'Tulis berita baru'}
        description="Tulis informasi, pengumuman, atau prestasi dengan editor visual, unggah/paste gambar, dan pengaturan ukuran gambar"
      />

      <PostEditorForm
        key={existing?.id ?? 'new'}
        existing={existing}
        categories={categories}
        canPublish={canPublish}
      />
    </div>
  );
}
