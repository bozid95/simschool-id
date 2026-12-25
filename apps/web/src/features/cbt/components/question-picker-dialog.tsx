import { CheckSquare, ChevronLeft, ChevronRight, Folder, Loader2, Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { SelectFilter } from '@/components/filter-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useDebouncedValue } from '@/hooks/use-debounced-value';

import { useCbtFolders, useQuestions, useSetExamQuestions } from '../hooks';
import { TYPE_LABELS, TYPE_OPTIONS } from '../question-types';
import type { CbtFolder, ExamDetail, QuestionType } from '../types';
import { FolderTree } from './folder-tree';
import type { FolderSelection } from './folder-utils';

const PAGE_SIZE = 50;

function shufflePick<T>(items: T[], count: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j]!;
    arr[j] = tmp!;
  }
  return arr.slice(0, count);
}

function PickerBody({ exam, onClose }: { exam: ExamDetail; onClose: () => void }) {
  const [selected, setSelected] = useState<string[]>(exam.questions.map((q) => q.id));
  const [selection, setSelection] = useState<FolderSelection>('ALL');
  const [includeSubfolders, setIncludeSubfolders] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [randomCount, setRandomCount] = useState('20');
  const debounced = useDebouncedValue(search.trim(), 300);

  const foldersQuery = useCbtFolders();
  const folders = useMemo(() => foldersQuery.data?.folders ?? [], [foldersQuery.data?.folders]);
  const unfiledCount = foldersQuery.data?.unfiledCount ?? 0;

  const activeFolder = useMemo(
    () =>
      typeof selection === 'object' ? (folders.find((f) => f.id === selection.folderId) ?? null) : null,
    [selection, folders],
  );

  const rootFolders = useMemo<CbtFolder[]>(() => {
    const byName = (a: CbtFolder, b: CbtFolder) => a.name.localeCompare(b.name);
    if (selection === 'ROOT_PRIVATE') {
      return folders.filter((f) => f.scope === 'PRIVATE' && f.parentId === null).sort(byName);
    }
    if (selection === 'ROOT_SHARED') {
      return folders.filter((f) => f.scope === 'SHARED' && f.parentId === null).sort(byName);
    }
    return [];
  }, [selection, folders]);

  const isRootOverview = selection === 'ROOT_PRIVATE' || selection === 'ROOT_SHARED';

  const questions = useQuestions(
    {
      page,
      pageSize: PAGE_SIZE,
      status: 'ACTIVE',
      search: debounced || undefined,
      type: typeFilter === 'ALL' ? undefined : (typeFilter as QuestionType),
      folderId:
        selection === 'UNFILED'
          ? 'UNFILED'
          : activeFolder
            ? activeFolder.id
            : undefined,
      includeSubfolders: activeFolder ? includeSubfolders : undefined,
    },
    !isRootOverview,
  );

  const save = useSetExamQuestions();
  const visibleQuestions = useMemo(() => questions.data?.data ?? [], [questions.data?.data]);
  const totalPages = Math.max(1, Math.ceil((questions.data?.meta.total ?? 0) / PAGE_SIZE));

  const handleSelectFolder = (next: FolderSelection) => {
    setSelection(next);
    setPage(1);
  };

  const toggle = (id: string, on: boolean) =>
    setSelected((s) => (on ? (s.includes(id) ? s : [...s, id]) : s.filter((x) => x !== id)));

  const handleSelectAllVisible = () => {
    if (visibleQuestions.length === 0) {
      toast.error('Tidak ada soal tampil di folder ini');
      return;
    }
    let added = 0;
    setSelected((prev) => {
      const next = [...prev];
      const existing = new Set(prev);
      for (const q of visibleQuestions) {
        if (!existing.has(q.id)) {
          existing.add(q.id);
          next.push(q.id);
          added++;
        }
      }
      return next;
    });
    if (added > 0) toast.success(`${added} soal ditambahkan ke pilihan`);
    else toast.info('Semua soal di daftar ini sudah dipilih');
  };

  const handleRandomPick = () => {
    const n = Number(randomCount);
    if (!Number.isInteger(n) || n < 1) {
      toast.error('Masukkan jumlah soal yang valid (minimal 1)');
      return;
    }
    if (visibleQuestions.length === 0) {
      toast.error('Tidak ada soal tersedia pada folder saat ini');
      return;
    }
    const picked = shufflePick(visibleQuestions, Math.min(n, visibleQuestions.length)).map(
      (q) => q.id,
    );
    setSelected(picked);
    toast.success(`${picked.length} soal dipilih secara acak`);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Pilih soal dari Bank Soal</DialogTitle>
        <DialogDescription>
          Pilih folder di sebelah kiri untuk mengambil soal aktif. Urutan soal mengikuti urutan
          dipilih.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 md:grid-cols-[240px_1fr]">
        <div className="max-h-[58dvh] overflow-y-auto rounded-md border p-2">
          <FolderTree
            folders={folders}
            unfiledCount={unfiledCount}
            selection={selection}
            onSelect={handleSelectFolder}
            isLoading={foldersQuery.isLoading}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari isi soal"
              aria-label="Cari soal"
              className="min-w-40 flex-1"
            />
            <SelectFilter
              id="picker-type-filter"
              label="Jenis soal"
              value={typeFilter}
              onChange={(v) => {
                setTypeFilter(v);
                setPage(1);
              }}
              options={[{ value: 'ALL', label: 'Semua jenis' }, ...TYPE_OPTIONS]}
            />
            {activeFolder && (
              <label
                htmlFor="picker-include-subfolders"
                className="flex items-center gap-1.5 text-xs whitespace-nowrap"
              >
                <Checkbox
                  id="picker-include-subfolders"
                  checked={includeSubfolders}
                  onCheckedChange={(c) => {
                    setIncludeSubfolders(c === true);
                    setPage(1);
                  }}
                />
                <span>Sertakan subfolder</span>
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/30 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-7"
                disabled={isRootOverview || visibleQuestions.length === 0}
                onClick={handleSelectAllVisible}
              >
                <CheckSquare className="size-3.5" aria-hidden="true" />
                Pilih Semua di Folder Ini
              </Button>
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={200}
                  value={randomCount}
                  onChange={(e) => setRandomCount(e.target.value)}
                  aria-label="Jumlah soal acak"
                  className="h-7 w-14 text-xs"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7"
                  disabled={isRootOverview || visibleQuestions.length === 0}
                  onClick={handleRandomPick}
                >
                  <Shuffle className="size-3.5" aria-hidden="true" />
                  Acak {randomCount || 'N'} Soal
                </Button>
              </div>
            </div>
            {selected.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setSelected([])}
              >
                Kosongkan Pilihan
              </Button>
            )}
          </div>

          <div className="max-h-[42dvh] min-h-48 overflow-y-auto rounded-md border">
            {isRootOverview ? (
              <div className="flex flex-col gap-3 p-4">
                <p className="text-sm text-muted-foreground">
                  Pilih folder di bawah atau di sidebar untuk melihat soal:
                </p>
                {rootFolders.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Belum ada folder di ruang ini.</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {rootFolders.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleSelectFolder({ folderId: f.id })}
                        className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-sm hover:bg-muted/50"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Folder className="size-4 shrink-0 text-amber-500" aria-hidden="true" />
                          <span className="truncate">{f.name}</span>
                        </span>
                        <Badge variant="secondary" className="tabular-nums">
                          {f.totalQuestionCount}
                        </Badge>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : questions.isLoading ? (
              <p className="p-4 text-sm text-muted-foreground">Memuat...</p>
            ) : visibleQuestions.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">
                Tidak ada soal aktif yang cocok di lokasi ini.
              </p>
            ) : (
              <ul className="divide-y">
                {visibleQuestions.map((q) => {
                  const index = selected.indexOf(q.id);
                  return (
                    <li key={q.id}>
                      <label className="flex cursor-pointer items-start gap-3 p-3 hover:bg-muted/50">
                        <Checkbox
                          checked={index >= 0}
                          onCheckedChange={(c) => toggle(q.id, c === true)}
                          className="mt-0.5"
                        />
                        <span className="min-w-0 flex-1 text-sm">
                          <span className="line-clamp-2 whitespace-pre-line">{q.prompt}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline" className="h-5 px-1.5 text-[11px]">
                              {TYPE_LABELS[q.type]}
                            </Badge>
                            <Badge variant="secondary" className="h-5 px-1.5 text-[11px]">
                              {q.subject}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              Bobot {q.points}
                            </span>
                          </span>
                        </span>
                        {index >= 0 && (
                          <span className="text-xs font-medium text-primary tabular-nums">
                            #{index + 1}
                          </span>
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {!isRootOverview && totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Halaman {page} dari {totalPages} ({questions.data?.meta.total ?? 0} soal)
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Sebelumnya
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Berikutnya
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <DialogFooter className="items-center sm:justify-between">
        <span className="text-sm text-muted-foreground">{selected.length} soal dipilih</span>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={save.isPending}>
            Batal
          </Button>
          <Button
            disabled={save.isPending}
            onClick={() =>
              save.mutate(
                { id: exam.id, questionIds: selected },
                {
                  onSuccess: () => {
                    toast.success('Soal ujian disimpan');
                    onClose();
                  },
                  onError: (e) => toast.error(e.message),
                },
              )
            }
          >
            {save.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}

export function QuestionPickerDialog({
  exam,
  open,
  onClose,
}: {
  exam: ExamDetail;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-5xl">
        {open && <PickerBody exam={exam} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
