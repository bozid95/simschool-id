import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Download, EyeOff, FileCode2, Layers, Loader2, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  categoryLabel,
  deletePlatformCommunityTheme,
  formatThemeBytes,
  listPlatformCommunityThemes,
  setPlatformCommunityThemeStatus,
  type CommunityThemeStatus,
} from '@/features/blog/community-themes.api';
import { ThemeMiniPreview } from '@/features/blog/components/theme-mini-preview';

const STATUS_BADGE: Record<
  CommunityThemeStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
  PUBLISHED: { label: 'Aktif / Tayang', variant: 'default' },
  PENDING: { label: 'Menunggu Aktivasi', variant: 'secondary' },
  HIDDEN: { label: 'Nonaktif', variant: 'outline' },
};

export function Component() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<'ALL' | CommunityThemeStatus>('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['platform-community-themes', statusFilter],
    queryFn: () => listPlatformCommunityThemes(statusFilter),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CommunityThemeStatus }) =>
      setPlatformCommunityThemeStatus(id, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['platform-community-themes'] });
      void qc.invalidateQueries({ queryKey: ['public-community-themes'] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deletePlatformCommunityTheme(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['platform-community-themes'] });
      void qc.invalidateQueries({ queryKey: ['public-community-themes'] });
    },
  });

  const items = data?.items ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Moderasi Tema Komunitas"
        description={
          data?.requireApproval
            ? 'Mode persetujuan manual aktif (COMMUNITY_THEMES_REQUIRE_APPROVAL=true). Tema baru masuk sebagai Menunggu Aktivasi.'
            : 'Mode tayang otomatis aktif. Anda dapat menonaktifkan, mengaktifkan kembali, atau menghapus tema komunitas kapan saja.'
        }
      />

      <div className="flex flex-wrap gap-2">
        {(['ALL', 'PUBLISHED', 'PENDING', 'HIDDEN'] as const).map((st) => (
          <Button
            key={st}
            size="sm"
            variant={statusFilter === st ? 'default' : 'outline'}
            onClick={() => setStatusFilter(st)}
          >
            {st === 'ALL' ? 'Semua' : STATUS_BADGE[st].label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">Memuat tema...</div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Belum ada tema komunitas pada filter ini.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const isPublished = item.status === 'PUBLISHED';
            const badge = STATUS_BADGE[item.status];
            return (
              <Card key={item.id} className="overflow-hidden">
                <ThemeMiniPreview
                  layout={item.baseLayout}
                  primaryColor={item.primaryColor}
                  accentColor={item.accentColor}
                  className="h-32"
                />
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">{item.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        oleh {item.authorName} · {categoryLabel(item.category)}
                      </p>
                    </div>
                    <Badge variant={badge.variant} className="shrink-0">
                      {badge.label}
                    </Badge>
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">{item.description}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="size-3.5" aria-hidden="true" />
                      {item.baseLayout}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileCode2 className="size-3.5" aria-hidden="true" />
                      {formatThemeBytes(item.fileSizeBytes)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="size-3.5" aria-hidden="true" />
                      {item.downloadCount} unduh · {item.installCount} pasang
                    </span>
                  </div>

                  <div className="flex gap-2 border-t pt-3">
                    <Button
                      size="sm"
                      variant={isPublished ? 'outline' : 'default'}
                      className="flex-1"
                      disabled={statusMut.isPending}
                      onClick={() =>
                        statusMut.mutate({
                          id: item.id,
                          status: isPublished ? 'HIDDEN' : 'PUBLISHED',
                        })
                      }
                    >
                      {statusMut.isPending ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : isPublished ? (
                        <EyeOff className="size-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      )}
                      {isPublished ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={deleteMut.isPending}
                      onClick={() => {
                        if (window.confirm(`Hapus permanen tema "${item.name}"?`)) {
                          deleteMut.mutate(item.id);
                        }
                      }}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
