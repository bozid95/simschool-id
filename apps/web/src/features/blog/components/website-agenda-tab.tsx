import { AlertCircle, Calendar, Clock, Loader2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useMe } from '@/features/auth/use-me';

import { useUpdateWebsiteSettings, useWebsiteSettings } from '../hooks';
import type { WebsiteEventItem } from '../types';

const EVENT_CATEGORIES: { value: WebsiteEventItem['category']; label: string }[] = [
  { value: 'akademik', label: 'Akademik' },
  { value: 'kesiswaan', label: 'Kesiswaan' },
  { value: 'libur', label: 'Libur' },
  { value: 'umum', label: 'Umum' },
];

const CATEGORY_LABEL: Record<WebsiteEventItem['category'], string> = {
  akademik: 'Akademik',
  kesiswaan: 'Kesiswaan',
  libur: 'Libur',
  umum: 'Umum',
};

function createEmptyEvent(): WebsiteEventItem {
  return {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    startDate: new Date().toLocaleDateString('sv-SE'),
    endDate: '',
    time: '',
    location: '',
    category: 'umum',
    description: '',
  };
}

function getDateBadge(dateStr: string): { day: string; month: string; year: string } {
  if (!dateStr) return { day: '-', month: '', year: '' };
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    const day = String(d.getDate()).padStart(2, '0');
    const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d);
    const year = String(d.getFullYear());
    return { day, month, year };
  } catch {
    return { day: dateStr, month: '', year: '' };
  }
}

export function WebsiteAgendaEditor({
  initialEvents,
  canManage,
}: {
  initialEvents: WebsiteEventItem[];
  canManage: boolean;
}) {
  const [events, setEvents] = useState<WebsiteEventItem[]>(() => initialEvents);
  const updateMut = useUpdateWebsiteSettings();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<WebsiteEventItem>(() => createEmptyEvent());

  const sortedEvents = useMemo(
    () =>
      [...events].sort((a, b) => {
        if (!a.startDate && !b.startDate) return 0;
        if (!a.startDate) return 1;
        if (!b.startDate) return -1;
        return a.startDate.localeCompare(b.startDate);
      }),
    [events],
  );

  const openCreateDialog = () => {
    setEditingId(null);
    setDraft(createEmptyEvent());
    setDialogOpen(true);
  };

  const openEditDialog = (ev: WebsiteEventItem) => {
    setEditingId(ev.id);
    setDraft({ ...ev });
    setDialogOpen(true);
  };

  const persistEvents = (next: WebsiteEventItem[], successMessage: string, onDone?: () => void) => {
    const cleaned = next
      .map((ev) => ({
        ...ev,
        id: ev.id.trim() || `ev-${Date.now()}`,
        title: ev.title.trim(),
        startDate: ev.startDate.trim(),
        endDate: ev.endDate.trim(),
        time: ev.time.trim(),
        location: ev.location.trim(),
        description: ev.description.trim(),
      }))
      .filter((ev) => ev.title.length > 0 && ev.startDate.length > 0);

    updateMut.mutate(
      { events: cleaned },
      {
        onSuccess: () => {
          setEvents(cleaned);
          toast.success(successMessage);
          onDone?.();
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const handleSave = () => {
    const title = draft.title.trim();
    const startDate = draft.startDate.trim();
    if (!title) {
      toast.error('Judul kegiatan wajib diisi.');
      return;
    }
    if (!startDate) {
      toast.error('Tanggal mulai wajib diisi.');
      return;
    }

    const next =
      editingId === null
        ? [...events, draft]
        : events.map((ev) => (ev.id === editingId ? draft : ev));

    persistEvents(
      next,
      editingId === null ? 'Agenda kegiatan berhasil ditambahkan' : 'Agenda kegiatan diperbarui',
      () => setDialogOpen(false),
    );
  };

  const handleDelete = (id: string) => {
    const next = events.filter((ev) => ev.id !== id);
    persistEvents(next, 'Agenda kegiatan berhasil dihapus');
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="size-5 text-primary" aria-hidden="true" />
            Agenda Kegiatan Sekolah
            <Badge variant="secondary" className="font-normal">
              {events.length}
            </Badge>
          </CardTitle>
          <CardDescription>
            Tambahkan jadwal kegiatan akademik, kesiswaan, libur, atau acara umum yang tampil di
            halaman publik <code>/agenda</code>.
          </CardDescription>
        </div>
        {canManage && (
          <Button type="button" size="sm" onClick={openCreateDialog}>
            <Plus className="size-4" aria-hidden="true" />
            Tambah Agenda
          </Button>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {updateMut.error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{updateMut.error.message}</AlertDescription>
          </Alert>
        )}

        {sortedEvents.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
            <Calendar className="size-8 opacity-40" aria-hidden="true" />
            <p>Belum ada agenda kegiatan. Klik &ldquo;Tambah Agenda&rdquo; untuk membuat jadwal.</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y rounded-xl border bg-card">
            {sortedEvents.map((ev) => {
              const badge = getDateBadge(ev.startDate);
              return (
                <div
                  key={ev.id}
                  className="flex flex-wrap items-start justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-lg border bg-primary/5 py-1.5 text-center">
                      <span className="text-[10px] font-medium uppercase text-primary">
                        {badge.month}
                      </span>
                      <span className="text-lg leading-tight font-bold text-foreground">
                        {badge.day}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{badge.year}</span>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-foreground">{ev.title}</span>
                        <Badge variant="secondary" className="text-[11px]">
                          {CATEGORY_LABEL[ev.category] ?? ev.category}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {ev.endDate && ev.endDate !== ev.startDate && (
                          <span>s.d. {ev.endDate}</span>
                        )}
                        {ev.time && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" aria-hidden="true" />
                            {ev.time}
                          </span>
                        )}
                        {ev.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3" aria-hidden="true" />
                            {ev.location}
                          </span>
                        )}
                      </div>

                      {ev.description && (
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs"
                        disabled={updateMut.isPending}
                        onClick={() => openEditDialog(ev)}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 px-2.5 text-xs text-muted-foreground hover:text-destructive"
                        disabled={updateMut.isPending}
                        aria-label={`Hapus agenda ${ev.title}`}
                        onClick={() => handleDelete(ev.id)}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Hapus
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId === null ? 'Tambah Agenda' : 'Edit Agenda'}</DialogTitle>
            <DialogDescription>
              Perubahan agenda langsung disimpan dan ditampilkan di halaman publik{' '}
              <code>/agenda</code>.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ev-title">Judul Kegiatan</Label>
              <Input
                id="ev-title"
                value={draft.title}
                maxLength={160}
                placeholder="Misal: Penilaian Akhir Semester Ganjil"
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ev-start">Tanggal Mulai</Label>
                <Input
                  id="ev-start"
                  type="date"
                  value={draft.startDate}
                  onChange={(e) => setDraft((prev) => ({ ...prev, startDate: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ev-end">Tanggal Selesai (opsional)</Label>
                <Input
                  id="ev-end"
                  type="date"
                  value={draft.endDate}
                  onChange={(e) => setDraft((prev) => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ev-time">Waktu (opsional)</Label>
                <Input
                  id="ev-time"
                  value={draft.time}
                  maxLength={60}
                  placeholder="08.00 – 11.30 WIB"
                  onChange={(e) => setDraft((prev) => ({ ...prev, time: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ev-cat">Kategori</Label>
                <Select
                  value={draft.category}
                  onValueChange={(v) =>
                    setDraft((prev) => ({ ...prev, category: v as WebsiteEventItem['category'] }))
                  }
                >
                  <SelectTrigger id="ev-cat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ev-loc">Lokasi (opsional)</Label>
              <Input
                id="ev-loc"
                value={draft.location}
                maxLength={140}
                placeholder="Misal: Aula Utama / Lapangan Sekolah"
                onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ev-desc">Keterangan Singkat (opsional)</Label>
              <Textarea
                id="ev-desc"
                value={draft.description}
                rows={3}
                maxLength={500}
                placeholder="Informasi tambahan mengenai kegiatan..."
                onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={updateMut.isPending}
              onClick={() => setDialogOpen(false)}
            >
              Batal
            </Button>
            <Button type="button" disabled={updateMut.isPending} onClick={handleSave}>
              {updateMut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Simpan Agenda
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export function WebsiteAgendaTab() {
  const { data: me } = useMe();
  const canManage = !!me?.permissions.includes('blog.category.manage');
  const { data, isLoading, error } = useWebsiteSettings();

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    );
  }

  if (isLoading || !data) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  return (
    <WebsiteAgendaEditor
      key={JSON.stringify(data.config.events ?? [])}
      initialEvents={data.config.events ?? []}
      canManage={canManage}
    />
  );
}
