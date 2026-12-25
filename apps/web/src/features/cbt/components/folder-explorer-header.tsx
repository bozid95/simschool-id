import {
  Building2,
  ChevronRight,
  FilePlus2,
  Folder,
  FolderOpen,
  FolderPlus,
  Globe,
  HardDrive,
  Inbox,
  Lock,
  MoreHorizontal,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';

import { ExcelImportButton } from '@/components/excel-import-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from 'cn';

import type { CbtFolder, CbtFolderScope } from '../types';
import type { FolderSelection } from './folder-utils';

type FolderActionsProps = {
  onSelect: (sel: FolderSelection) => void;
  onEditFolder: (folder: CbtFolder) => void;
  onToggleScope: (folder: CbtFolder) => void;
  onDeleteFolder: (folder: CbtFolder) => void;
};

export function FolderCardGrid({
  folders,
  onSelect,
  onEditFolder,
  onToggleScope,
  onDeleteFolder,
}: FolderActionsProps & { folders: CbtFolder[] }) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
      {folders.map((folder) => {
        const isShared = folder.scope === 'SHARED';
        return (
          <div
            key={folder.id}
            className="group flex items-center gap-2 rounded-xl border bg-card px-3.5 py-2.5 transition-colors hover:bg-accent/50"
          >
            <button
              type="button"
              onClick={() => onSelect({ folderId: folder.id })}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <Folder
                className={cn('size-5 shrink-0', isShared ? 'text-blue-500' : 'text-amber-500')}
                fill="currentColor"
                fillOpacity={0.18}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium" title={folder.name}>
                  {folder.name}
                </span>
                <span className="block text-xs text-muted-foreground tabular-nums">
                  {folder.totalQuestionCount} soal
                </span>
              </span>
            </button>

            {folder.isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    className="size-7 shrink-0 text-muted-foreground opacity-80 hover:text-foreground group-hover:opacity-100"
                    aria-label={`Aksi folder ${folder.name}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="size-4" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenuItem onSelect={() => onEditFolder(folder)}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Ganti Nama / Pindah
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onToggleScope(folder)}>
                    {folder.scope === 'PRIVATE' ? (
                      <>
                        <Globe className="size-4" aria-hidden="true" />
                        Bagikan ke Sekolah
                      </>
                    ) : (
                      <>
                        <Lock className="size-4" aria-hidden="true" />
                        Jadikan Pribadi
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onSelect={() => onDeleteFolder(folder)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Hapus Folder
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        );
      })}
    </div>
  );
}

type HomeProps = FolderActionsProps & {
  privateRoots: CbtFolder[];
  sharedRoots: CbtFolder[];
  unfiledCount: number;
  isLoading: boolean;
  onCreateFolder: (scope: CbtFolderScope) => void;
};

export function FolderHomeView({
  privateRoots,
  sharedRoots,
  unfiledCount,
  isLoading,
  onCreateFolder,
  onSelect,
  onEditFolder,
  onToggleScope,
  onDeleteFolder,
}: HomeProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Lock className="size-3.5" aria-hidden="true" />
            Ruang Kerja Saya
          </h2>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onCreateFolder('PRIVATE')}
          >
            <FolderPlus className="size-4" aria-hidden="true" />
            Folder Pribadi
          </Button>
        </div>
        {privateRoots.length > 0 ? (
          <FolderCardGrid
            folders={privateRoots}
            onSelect={onSelect}
            onEditFolder={onEditFolder}
            onToggleScope={onToggleScope}
            onDeleteFolder={onDeleteFolder}
          />
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-2.5 py-8 text-center">
              <FolderOpen className="size-7 text-muted-foreground" aria-hidden="true" />
              <p className="max-w-md text-sm text-muted-foreground">
                Belum ada folder pribadi. Buat folder per mata pelajaran, kelas, atau tugas untuk
                mulai menyusun soal.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onCreateFolder('PRIVATE')}
              >
                <FolderPlus className="size-4" aria-hidden="true" />
                Buat Folder Pribadi
              </Button>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Building2 className="size-3.5" aria-hidden="true" />
            Bank Soal Sekolah
          </h2>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onCreateFolder('SHARED')}
          >
            <FolderPlus className="size-4" aria-hidden="true" />
            Folder Sekolah
          </Button>
        </div>
        {sharedRoots.length > 0 ? (
          <FolderCardGrid
            folders={sharedRoots}
            onSelect={onSelect}
            onEditFolder={onEditFolder}
            onToggleScope={onToggleScope}
            onDeleteFolder={onDeleteFolder}
          />
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              Belum ada folder bersama sekolah.
            </CardContent>
          </Card>
        )}
      </section>

      {unfiledCount > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Inbox className="size-3.5" aria-hidden="true" />
            Belum Difolder
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            <button
              type="button"
              onClick={() => onSelect('UNFILED')}
              className="flex items-center gap-3 rounded-xl border bg-card px-3.5 py-2.5 text-left transition-colors hover:bg-accent/50"
            >
              <Inbox className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">Soal Belum Difolder</span>
                <span className="block text-xs text-muted-foreground tabular-nums">
                  {unfiledCount} soal · klik untuk merapikan
                </span>
              </span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

type HeaderProps = FolderActionsProps & {
  selection: FolderSelection;
  activeFolder: CbtFolder | null;
  activeTitle: string;
  breadcrumb: CbtFolder[];
  subfolders: CbtFolder[];
  onCreateSubfolder: (folder: CbtFolder) => void;
  onCreateRootFolder?: () => void;
  onAddQuestion: () => void;
  onCreateExam: (folder: CbtFolder) => void;
};

export function FolderExplorerHeader({
  selection,
  activeFolder,
  activeTitle,
  breadcrumb,
  subfolders,
  onSelect,
  onCreateSubfolder,
  onCreateRootFolder,
  onAddQuestion,
  onCreateExam,
  onEditFolder,
  onToggleScope,
  onDeleteFolder,
}: HeaderProps) {
  return (
    <>
      <nav
        aria-label="Breadcrumb folder"
        className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
      >
        <button
          type="button"
          onClick={() => onSelect('HOME')}
          className="inline-flex items-center gap-1.5 rounded px-1 py-0.5 hover:bg-muted hover:text-foreground"
        >
          <HardDrive className="size-4" aria-hidden="true" />
          Beranda
        </button>
        {(selection === 'ALL' ||
          selection === 'UNFILED' ||
          selection === 'ROOT_PRIVATE' ||
          selection === 'ROOT_SHARED') && (
          <>
            <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
            <span className="font-medium text-foreground">{activeTitle}</span>
          </>
        )}
        {activeFolder && (
          <>
            <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() =>
                onSelect(activeFolder.scope === 'SHARED' ? 'ROOT_SHARED' : 'ROOT_PRIVATE')
              }
              className="rounded px-1 py-0.5 hover:bg-muted hover:text-foreground"
            >
              {activeFolder.scope === 'SHARED' ? 'Bank Soal Sekolah' : 'Ruang Kerja Saya'}
            </button>
            {breadcrumb.map((node, i) => (
              <span key={node.id} className="inline-flex items-center gap-1">
                <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
                {i === breadcrumb.length - 1 ? (
                  <span className="font-medium text-foreground">{node.name}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelect({ folderId: node.id })}
                    className="rounded px-1 py-0.5 hover:bg-muted hover:text-foreground"
                  >
                    {node.name}
                  </button>
                )}
              </span>
            ))}
          </>
        )}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-base font-semibold">{activeTitle}</h2>
          {activeFolder && (
            <>
              <Badge variant="secondary" className="gap-1">
                {activeFolder.scope === 'SHARED' ? (
                  <Building2 className="size-3" aria-hidden="true" />
                ) : (
                  <Lock className="size-3" aria-hidden="true" />
                )}
                {activeFolder.scope === 'SHARED' ? 'Sekolah' : 'Pribadi'}
              </Badge>
              <span className="text-xs text-muted-foreground tabular-nums">
                {activeFolder.totalQuestionCount} soal
              </span>
            </>
          )}
        </div>

        {activeFolder && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onCreateSubfolder(activeFolder)}
            >
              <FolderPlus className="size-4" aria-hidden="true" />
              Subfolder
            </Button>
            <ExcelImportButton
              title={`Import soal ke folder "${activeFolder.name}"`}
              description={`Seluruh soal hasil parsing Excel otomatis masuk ke folder "${activeFolder.name}". Template berisi 6 sheet (PG, PG Kompleks, Benar-Salah, Menjodohkan, Isian, Uraian); sheet yang tidak dipakai boleh dikosongkan.`}
              templatePath="/cbt/questions/import/template"
              templateFilename="template-import-soal.xlsx"
              importPath={`/cbt/questions/import?folderId=${encodeURIComponent(activeFolder.id)}&subject=${encodeURIComponent(activeFolder.name)}`}
              invalidateKey={['cbt']}
            />
            <Button type="button" size="sm" onClick={onAddQuestion}>
              <Plus className="size-4" aria-hidden="true" />
              Tambah Soal
            </Button>
            {activeFolder.totalQuestionCount > 0 && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => onCreateExam(activeFolder)}
              >
                <FilePlus2 className="size-4" aria-hidden="true" />
                Buat Ujian / Tugas
              </Button>
            )}
            {activeFolder.isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" size="icon-sm" variant="outline" aria-label="Aksi folder">
                    <MoreHorizontal className="size-4" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => onEditFolder(activeFolder)}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Ganti Nama / Pindah
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onToggleScope(activeFolder)}>
                    {activeFolder.scope === 'PRIVATE' ? (
                      <>
                        <Globe className="size-4" aria-hidden="true" />
                        Bagikan ke Sekolah
                      </>
                    ) : (
                      <>
                        <Lock className="size-4" aria-hidden="true" />
                        Jadikan Pribadi
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onSelect={() => onDeleteFolder(activeFolder)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Hapus Folder
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </div>

      {subfolders.length > 0 ? (
        <section className="flex flex-col gap-2">
          {activeFolder && (
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Folder
            </h3>
          )}
          <FolderCardGrid
            folders={subfolders}
            onSelect={onSelect}
            onEditFolder={onEditFolder}
            onToggleScope={onToggleScope}
            onDeleteFolder={onDeleteFolder}
          />
        </section>
      ) : (
        (selection === 'ROOT_PRIVATE' || selection === 'ROOT_SHARED') && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <FolderOpen className="size-8 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                Belum ada folder di ruang ini. Klik &quot;Folder Baru&quot; untuk mulai menyusun
                soal.
              </p>
              {onCreateRootFolder && (
                <Button type="button" size="sm" variant="outline" onClick={onCreateRootFolder}>
                  <FolderPlus className="size-4" aria-hidden="true" />
                  Folder Baru
                </Button>
              )}
            </CardContent>
          </Card>
        )
      )}
    </>
  );
}
