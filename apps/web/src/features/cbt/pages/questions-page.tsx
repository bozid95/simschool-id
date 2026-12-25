import { Eye, FolderInput, FolderOpen, FolderPlus, Pencil, Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { DataTable, type DataTableColumn } from '@/components/data-table';
import { FilterBar, SearchFilter, SelectFilter } from '@/components/filter-bar';
import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/query-error';
import { RowActionButton, RowActions } from '@/components/row-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useConfirm } from '@/hooks/use-confirm';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useUrlNumber, useUrlSearch, useUrlState } from '@/hooks/use-url-state';

import {
  CreateExamFromFolderDialog,
  FolderFormDialog,
  MoveQuestionsDialog,
} from '../components/folder-dialogs';
import { FolderExplorerHeader, FolderHomeView } from '../components/folder-explorer-header';
import { FolderTree } from '../components/folder-tree';
import {
  type FolderSelection,
  getFolderBreadcrumb,
  paramToSelection,
  selectionToParam,
} from '../components/folder-utils';
import { QuestionDialog } from '../components/question-dialog';
import { QuestionPreviewDialog } from '../components/question-preview-dialog';
import { useCbtFolders, useDeleteCbtFolder, useQuestions, useUpdateCbtFolder } from '../hooks';
import { keySummary, TYPE_LABELS, TYPE_OPTIONS } from '../question-types';
import type { CbtFolder, CbtFolderScope, Question, QuestionType } from '../types';

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Aktif' },
  { value: 'INACTIVE', label: 'Nonaktif' },
  { value: 'ALL', label: 'Semua' },
];
const TYPE_FILTER_OPTIONS = [{ value: 'ALL', label: 'Semua jenis' }, ...TYPE_OPTIONS];
const TYPES = ['ALL', 'SINGLE', 'MULTIPLE', 'TRUE_FALSE', 'MATCHING', 'SHORT', 'ESSAY'] as const;

const buildColumns = (
  onPreview: (q: Question) => void,
  onEdit: (q: Question) => void,
  onMove: (id: string) => void,
): DataTableColumn<Question>[] => [
  {
    id: 'prompt',
    header: 'Soal',
    mobile: 'title',
    hideable: false,
    cell: (q) => (
      <div className="max-w-xl">
        <div className="line-clamp-2 font-medium whitespace-pre-line">{q.prompt}</div>
        <div className="line-clamp-1 text-xs text-muted-foreground">
          {q.subject} · {keySummary(q)}
        </div>
      </div>
    ),
  },
  {
    id: 'type',
    header: 'Jenis',
    sortValue: (q) => TYPE_LABELS[q.type],
    cell: (q) => <Badge variant="outline">{TYPE_LABELS[q.type]}</Badge>,
  },
  {
    id: 'points',
    header: 'Bobot',
    align: 'right',
    className: 'tabular-nums',
    cell: (q) => q.points,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (q) => (
      <Badge variant={q.isActive ? 'outline' : 'secondary'}>
        {q.isActive ? 'Aktif' : 'Nonaktif'}
      </Badge>
    ),
  },
  {
    id: 'actions',
    header: 'Aksi',
    align: 'right',
    hideable: false,
    mobile: 'actions',
    cell: (q) => (
      <RowActions
        label="soal"
        items={[
          { label: 'Preview soal', icon: Eye, onSelect: () => onPreview(q) },
          { label: 'Ubah', icon: Pencil, onSelect: () => onEdit(q) },
          { label: 'Pindah Folder', icon: FolderInput, onSelect: () => onMove(q.id) },
        ]}
      >
        <RowActionButton icon={Eye} onClick={() => onPreview(q)}>
          Preview
        </RowActionButton>
      </RowActions>
    ),
  },
];

export function Component() {
  const [searchParams, setSearchParams] = useSearchParams();
  const confirm = useConfirm();
  const [search, setSearch] = useUrlSearch();
  const [status, setStatus] = useUrlState('status', 'ACTIVE', ['ACTIVE', 'INACTIVE', 'ALL']);
  const [typeFilter, setTypeFilter] = useUrlState('type', 'ALL', TYPES);
  const [page, setPage] = useUrlNumber('page', 1);
  const [pageSize, setPageSize] = useUrlNumber('size', 20);
  const [includeSubfolders, setIncludeSubfolders] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);

  const [editingQuestion, setEditingQuestion] = useState<Question | 'new' | null>(null);
  const [previewing, setPreviewing] = useState<Question | null>(null);
  const [moveIds, setMoveIds] = useState<string[] | null>(null);
  const [examFolder, setExamFolder] = useState<CbtFolder | null>(null);
  const [folderDialog, setFolderDialog] = useState<{
    mode: 'create' | 'edit';
    folder?: CbtFolder | null;
    scope: CbtFolderScope;
    parentId: string | null;
  } | null>(null);

  const foldersQuery = useCbtFolders();
  const updateFolder = useUpdateCbtFolder();
  const deleteFolder = useDeleteCbtFolder();
  const folders = useMemo(() => foldersQuery.data?.folders ?? [], [foldersQuery.data?.folders]);
  const unfiledCount = foldersQuery.data?.unfiledCount ?? 0;

  const selection = useMemo(
    () => paramToSelection(searchParams.get('folder'), folders),
    [searchParams, folders],
  );

  const activeFolder = useMemo(
    () =>
      typeof selection === 'object'
        ? (folders.find((f) => f.id === selection.folderId) ?? null)
        : null,
    [selection, folders],
  );

  const selectFolder = useCallback(
    (next: FolderSelection) => {
      const param = selectionToParam(next);
      setSearchParams(
        (prev) => {
          const copy = new URLSearchParams(prev);
          if (param) copy.set('folder', param);
          else copy.delete('folder');
          copy.delete('page');
          return copy;
        },
        { preventScrollReset: true },
      );
      setSelectedIds(new Set());
      setMobileTreeOpen(false);
    },
    [setSearchParams],
  );

  const { privateRoots, sharedRoots } = useMemo(() => {
    const byName = (a: CbtFolder, b: CbtFolder) => a.name.localeCompare(b.name);
    return {
      privateRoots: folders
        .filter((f) => f.scope === 'PRIVATE' && f.parentId === null)
        .sort(byName),
      sharedRoots: folders.filter((f) => f.scope === 'SHARED' && f.parentId === null).sort(byName),
    };
  }, [folders]);

  const breadcrumb = useMemo(
    () => (activeFolder ? getFolderBreadcrumb(activeFolder.id, folders) : []),
    [activeFolder, folders],
  );

  const subfolders = useMemo(() => {
    const byName = (a: CbtFolder, b: CbtFolder) => a.name.localeCompare(b.name);
    if (activeFolder) return folders.filter((f) => f.parentId === activeFolder.id).sort(byName);
    if (selection === 'ROOT_PRIVATE') return privateRoots;
    if (selection === 'ROOT_SHARED') return sharedRoots;
    return [];
  }, [activeFolder, selection, folders, privateRoots, sharedRoots]);

  const isHome = selection === 'HOME';
  const isRootOverview = selection === 'ROOT_PRIVATE' || selection === 'ROOT_SHARED';
  const showQuestions = !isHome && !isRootOverview;
  const debounced = useDebouncedValue(search.trim(), 300);

  const questionsQuery = useQuestions(
    {
      page,
      pageSize,
      search: debounced || undefined,
      status,
      type: typeFilter === 'ALL' ? undefined : (typeFilter as QuestionType),
      folderId: selection === 'UNFILED' ? 'UNFILED' : activeFolder?.id,
      includeSubfolders: activeFolder ? includeSubfolders : undefined,
    },
    showQuestions,
  );

  const openCreateFolder = useCallback(
    (scope?: CbtFolderScope, parentId?: string | null) => {
      const resolvedScope: CbtFolderScope =
        scope ?? activeFolder?.scope ?? (selection === 'ROOT_SHARED' ? 'SHARED' : 'PRIVATE');
      const resolvedParent = parentId !== undefined ? parentId : (activeFolder?.id ?? null);
      setFolderDialog({ mode: 'create', scope: resolvedScope, parentId: resolvedParent });
    },
    [activeFolder, selection],
  );

  const openEditFolder = useCallback((folder: CbtFolder) => {
    setFolderDialog({ mode: 'edit', folder, scope: folder.scope, parentId: folder.parentId });
  }, []);

  const handleToggleScope = async (folder: CbtFolder) => {
    const nextScope: CbtFolderScope = folder.scope === 'PRIVATE' ? 'SHARED' : 'PRIVATE';
    try {
      await updateFolder.mutateAsync({ id: folder.id, body: { scope: nextScope } });
      toast.success(
        nextScope === 'SHARED'
          ? `"${folder.name}" dibagikan ke Bank Soal Sekolah`
          : `"${folder.name}" dipindahkan ke Ruang Kerja Saya`,
      );
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDeleteFolder = async (folder: CbtFolder) => {
    const ok = await confirm({
      title: `Hapus folder "${folder.name}"?`,
      description:
        'Folder hanya dapat dihapus jika sudah kosong (tidak memiliki subfolder maupun soal di dalamnya).',
      confirmLabel: 'Hapus Folder',
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteFolder.mutateAsync(folder.id);
      toast.success(`Folder "${folder.name}" dihapus`);
      if (activeFolder?.id === folder.id) {
        if (folder.parentId) selectFolder({ folderId: folder.parentId });
        else selectFolder(folder.scope === 'SHARED' ? 'ROOT_SHARED' : 'ROOT_PRIVATE');
      }
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const columns = useMemo(
    () =>
      buildColumns(
        (q) => setPreviewing(q),
        (q) => setEditingQuestion(q),
        (id) => setMoveIds([id]),
      ),
    [],
  );

  const activeTitle = activeFolder
    ? activeFolder.name
    : selection === 'ROOT_PRIVATE'
      ? 'Ruang Kerja Saya'
      : selection === 'ROOT_SHARED'
        ? 'Bank Soal Sekolah'
        : selection === 'UNFILED'
          ? 'Belum Difolder'
          : 'Semua Soal';

  const resetFilters = () => {
    setSearch('');
    setStatus('ACTIVE');
    setTypeFilter('ALL');
    setPage(1);
  };

  if (foldersQuery.error) {
    return <QueryError error={foldersQuery.error} onRetry={() => void foldersQuery.refetch()} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Bank soal"
        description="Kelola koleksi soal dalam folder bertingkat pribadi dan bersama sekolah. Masuk ke folder tujuan untuk menambah atau mengimpor soal."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="lg:hidden"
              onClick={() => setMobileTreeOpen(true)}
            >
              <FolderOpen className="size-4" aria-hidden="true" />
              Folder
            </Button>
            <Button type="button" onClick={() => openCreateFolder()}>
              <FolderPlus className="size-4" aria-hidden="true" />
              Folder Baru
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[260px_1fr] lg:items-start lg:gap-6">
        <Card className="hidden lg:sticky lg:top-4 lg:block">
          <CardContent className="p-3">
            <FolderTree
              folders={folders}
              unfiledCount={unfiledCount}
              selection={selection}
              onSelect={selectFolder}
              onCreateFolder={(scope, parentId) => openCreateFolder(scope, parentId)}
              isLoading={foldersQuery.isLoading}
            />
          </CardContent>
        </Card>

        <div className="flex min-w-0 flex-col gap-4">
          {isHome ? (
            <FolderHomeView
              privateRoots={privateRoots}
              sharedRoots={sharedRoots}
              unfiledCount={unfiledCount}
              isLoading={foldersQuery.isLoading}
              onCreateFolder={(scope) => openCreateFolder(scope, null)}
              onSelect={selectFolder}
              onEditFolder={openEditFolder}
              onToggleScope={(f) => void handleToggleScope(f)}
              onDeleteFolder={(f) => void handleDeleteFolder(f)}
            />
          ) : (
            <>
              <FolderExplorerHeader
                selection={selection}
                activeFolder={activeFolder}
                activeTitle={activeTitle}
                breadcrumb={breadcrumb}
                subfolders={subfolders}
                onSelect={selectFolder}
                onCreateSubfolder={(folder) => openCreateFolder(folder.scope, folder.id)}
                onCreateRootFolder={() => openCreateFolder()}
                onAddQuestion={() => setEditingQuestion('new')}
                onCreateExam={setExamFolder}
                onEditFolder={openEditFolder}
                onToggleScope={(folder) => void handleToggleScope(folder)}
                onDeleteFolder={(folder) => void handleDeleteFolder(folder)}
              />

              {!isRootOverview && (
                <section className="flex flex-col gap-2">
                  {activeFolder && (
                    <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Daftar Soal
                    </h3>
                  )}
                  <Card>
                    <CardContent className="pt-6 max-md:pt-0">
                      <DataTable
                        data={questionsQuery.data?.data ?? []}
                        columns={columns}
                        getRowId={(q) => q.id}
                        isLoading={questionsQuery.isLoading}
                        error={questionsQuery.error}
                        onRetry={() => void questionsQuery.refetch()}
                        onRefresh={() => void questionsQuery.refetch()}
                        isRefreshing={questionsQuery.isFetching && !questionsQuery.isLoading}
                        selectable
                        selectedIds={selectedIds}
                        onSelectionChange={setSelectedIds}
                        bulkActions={(rows) => (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => setMoveIds(rows.map((r) => r.id))}
                          >
                            <FolderInput className="size-4" aria-hidden="true" />
                            {rows.length} soal dipilih · Pindah ke Folder...
                          </Button>
                        )}
                        hasActiveFilters={!!debounced || status !== 'ACTIVE' || typeFilter !== 'ALL'}
                        onResetFilters={resetFilters}
                        emptyMessage={
                          activeFolder
                            ? `Belum ada soal di folder "${activeFolder.name}".`
                            : 'Belum ada soal yang cocok.'
                        }
                        emptyAction={
                          activeFolder && (
                            <Button type="button" size="sm" onClick={() => setEditingQuestion('new')}>
                              <Plus className="size-4" aria-hidden="true" />
                              Tambah Soal
                            </Button>
                          )
                        }
                        toolbar={
                          <FilterBar>
                            <SearchFilter
                              id="q-search"
                              label="Cari soal"
                              value={search}
                              onChange={(v) => {
                                setSearch(v);
                                setPage(1);
                              }}
                              placeholder="Isi pertanyaan"
                            />
                            <SelectFilter
                              id="q-type-filter"
                              label="Jenis soal"
                              value={typeFilter}
                              onChange={(v) => {
                                setTypeFilter(v as (typeof TYPES)[number]);
                                setPage(1);
                              }}
                              options={TYPE_FILTER_OPTIONS}
                            />
                            <SelectFilter
                              id="q-status"
                              label="Status"
                              value={status}
                              onChange={(v) => {
                                setStatus(v);
                                setPage(1);
                              }}
                              options={STATUS_OPTIONS}
                            />
                            {activeFolder && (
                              <label
                                htmlFor="q-include-subfolders"
                                className="flex items-center gap-2 self-end pb-2 text-sm"
                              >
                                <Checkbox
                                  id="q-include-subfolders"
                                  checked={includeSubfolders}
                                  onCheckedChange={(c) => {
                                    setIncludeSubfolders(c === true);
                                    setPage(1);
                                  }}
                                />
                                <span>Sertakan soal dari subfolder</span>
                              </label>
                            )}
                          </FilterBar>
                        }
                        pagination={{
                          page: questionsQuery.data?.meta.page ?? page,
                          pageSize: questionsQuery.data?.meta.pageSize ?? pageSize,
                          total: questionsQuery.data?.meta.total ?? 0,
                          onPageChange: setPage,
                          onPageSizeChange: setPageSize,
                        }}
                      />
                    </CardContent>
                  </Card>
                </section>
              )}
            </>
          )}
        </div>
      </div>

      <Sheet open={mobileTreeOpen} onOpenChange={setMobileTreeOpen}>
        <SheetContent side="left" className="w-72 p-4">
          <SheetHeader className="mb-3">
            <SheetTitle>Folder Bank Soal</SheetTitle>
          </SheetHeader>
          <FolderTree
            folders={folders}
            unfiledCount={unfiledCount}
            selection={selection}
            onSelect={selectFolder}
            onCreateFolder={(scope, parentId) => {
              setMobileTreeOpen(false);
              openCreateFolder(scope, parentId);
            }}
            isLoading={foldersQuery.isLoading}
          />
        </SheetContent>
      </Sheet>

      <FolderFormDialog
        open={folderDialog !== null}
        onOpenChange={(o) => !o && setFolderDialog(null)}
        mode={folderDialog?.mode ?? 'create'}
        folder={folderDialog?.folder}
        defaultScope={folderDialog?.scope}
        defaultParentId={folderDialog?.parentId}
        folders={folders}
        onSuccess={(saved) => {
          if (folderDialog?.mode === 'create') selectFolder({ folderId: saved.id });
        }}
      />

      <MoveQuestionsDialog
        open={moveIds !== null}
        onOpenChange={(o) => !o && setMoveIds(null)}
        questionIds={moveIds ?? []}
        currentFolderId={activeFolder?.id ?? null}
        folders={folders}
        onMoved={() => setSelectedIds(new Set())}
      />

      <CreateExamFromFolderDialog folder={examFolder} onClose={() => setExamFolder(null)} />

      <QuestionDialog
        question={editingQuestion}
        defaultSubject={activeFolder?.name}
        defaultFolderId={activeFolder?.id ?? null}
        onClose={() => setEditingQuestion(null)}
      />

      <QuestionPreviewDialog question={previewing} onClose={() => setPreviewing(null)} />
    </div>
  );
}
