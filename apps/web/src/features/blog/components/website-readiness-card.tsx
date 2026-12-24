import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';

export type ReadinessChecklistItem = {
  label: string;
  done: boolean;
  to: string;
};

export function WebsiteReadinessCard({
  items,
  canManage,
}: {
  items: ReadinessChecklistItem[];
  canManage: boolean;
}) {
  const cleanupMut = useMutation({
    mutationFn: () => api.post<{ deletedCount: number; freedBytes: number }>('/blog/media/cleanup'),
    onSuccess: (res) => {
      if (res.deletedCount === 0) {
        toast.info('Penyimpanan media website sudah bersih (tidak ada file yatim).');
      } else {
        const kb = Math.max(1, Math.round(res.freedBytes / 1024));
        toast.success(
          `${res.deletedCount} file media tidak terpakai dihapus (~${kb} KB dibebaskan).`,
        );
      }
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Gagal membersihkan media.'),
  });

  const doneCount = items.filter((i) => i.done).length;
  const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base">Kesiapan Website</CardTitle>
          <p className="text-xs text-muted-foreground">
            {doneCount}/{items.length} langkah selesai ({pct}%)
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/blog/settings?tab=hero">Atur</Link>
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        {items.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="flex items-start gap-2.5 rounded-md px-1.5 py-1 text-sm transition-colors hover:bg-muted/60"
          >
            {item.done ? (
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="mt-0.5 size-4 shrink-0 text-muted-foreground/50"
                aria-hidden="true"
              />
            )}
            <span className={item.done ? 'text-foreground' : 'text-muted-foreground'}>
              {item.label}
            </span>
          </Link>
        ))}
        <div className="mt-1 grid grid-cols-2 gap-1.5 border-t pt-3">
          <Button asChild variant="outline" size="sm" className="h-7 justify-start text-xs">
            <Link to="/blog/appearance?tab=theme">Tema Website</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-7 justify-start text-xs">
            <Link to="/blog/appearance?tab=menu">Menu Navigasi</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-7 justify-start text-xs">
            <Link to="/blog/pages">Halaman Statis</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="h-7 justify-start text-xs">
            <Link to="/blog/gallery">Galeri &amp; Media</Link>
          </Button>
        </div>
        {canManage && (
          <div className="border-t pt-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full gap-1.5 text-xs"
              disabled={cleanupMut.isPending}
              onClick={() => cleanupMut.mutate()}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              {cleanupMut.isPending ? 'Membersihkan media...' : 'Bersihkan media tidak terpakai'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
