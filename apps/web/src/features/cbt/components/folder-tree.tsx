import {
  Building2,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  HardDrive,
  Inbox,
  Layers,
  Lock,
  Plus,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from 'cn';

import type { CbtFolder, CbtFolderScope } from '../types';
import { type FolderSelection, getFolderBreadcrumb } from './folder-utils';

type FolderTreeProps = {
  folders: CbtFolder[];
  unfiledCount: number;
  selection: FolderSelection;
  onSelect: (sel: FolderSelection) => void;
  onCreateFolder?: (scope: CbtFolderScope, parentId: string | null) => void;
  isLoading?: boolean;
  className?: string;
};

export function FolderTree({
  folders,
  unfiledCount,
  selection,
  onSelect,
  onCreateFolder,
  isLoading = false,
  className,
}: FolderTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const activeFolderId = typeof selection === 'object' ? selection.folderId : null;

  const ancestorIds = useMemo(() => {
    if (!activeFolderId) return new Set<string>();
    const chain = getFolderBreadcrumb(activeFolderId, folders);
    return new Set(chain.slice(0, -1).map((f) => f.id));
  }, [activeFolderId, folders]);

  const { privateRoots, sharedRoots, childrenByParent } = useMemo(() => {
    const byId = new Map(folders.map((f) => [f.id, f]));
    const pRoots: CbtFolder[] = [];
    const sRoots: CbtFolder[] = [];
    const map = new Map<string, CbtFolder[]>();

    for (const f of folders) {
      const parent = f.parentId ? byId.get(f.parentId) : undefined;
      if (parent && parent.scope === f.scope) {
        const list = map.get(parent.id) ?? [];
        list.push(f);
        map.set(parent.id, list);
      } else if (f.scope === 'PRIVATE') {
        pRoots.push(f);
      } else {
        sRoots.push(f);
      }
    }

    const byName = (a: CbtFolder, b: CbtFolder) => a.name.localeCompare(b.name);
    pRoots.sort(byName);
    sRoots.sort(byName);
    for (const list of map.values()) list.sort(byName);

    return { privateRoots: pRoots, sharedRoots: sRoots, childrenByParent: map };
  }, [folders]);

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderNode = (folder: CbtFolder, depth: number) => {
    const children = childrenByParent.get(folder.id) ?? [];
    const hasChildren = children.length > 0;
    const isSelected = activeFolderId === folder.id;
    const isOpen = expanded.has(folder.id) || ancestorIds.has(folder.id);

    return (
      <div key={folder.id}>
        <div
          className={cn(
            'group flex items-center gap-1 rounded-md px-1.5 py-1 text-sm transition-colors',
            isSelected
              ? 'bg-primary/10 font-medium text-primary'
              : 'text-foreground hover:bg-muted/70',
          )}
          style={{ paddingLeft: `${depth * 14 + 6}px` }}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={() => toggleExpand(folder.id)}
              aria-label={isOpen ? `Tutup ${folder.name}` : `Buka ${folder.name}`}
              className="flex size-5 shrink-0 items-center justify-center rounded hover:bg-muted"
            >
              {isOpen ? (
                <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
              ) : (
                <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
            </button>
          ) : (
            <span className="size-5 shrink-0" />
          )}

          <button
            type="button"
            onClick={() => onSelect({ folderId: folder.id })}
            className="flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left"
          >
            {isSelected || (hasChildren && isOpen) ? (
              <FolderOpen
                className={cn(
                  'size-4 shrink-0',
                  folder.scope === 'SHARED' ? 'text-blue-500' : 'text-amber-500',
                )}
                aria-hidden="true"
              />
            ) : (
              <Folder
                className={cn(
                  'size-4 shrink-0',
                  folder.scope === 'SHARED' ? 'text-blue-500/80' : 'text-amber-500/80',
                )}
                aria-hidden="true"
              />
            )}
            <span className="truncate" title={folder.name}>
              {folder.name}
            </span>
          </button>

          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {folder.totalQuestionCount}
          </span>
        </div>

        {hasChildren && isOpen && (
          <div className="mt-0.5 flex flex-col gap-0.5">
            {children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className={cn('flex flex-col gap-2 p-2', className)}>
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-7 w-5/6" />
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="mt-2 h-7 w-full" />
        <Skeleton className="h-7 w-5/6" />
      </div>
    );
  }

  return (
    <nav aria-label="Navigasi folder bank soal" className={cn('flex flex-col gap-4', className)}>
      <div className="flex flex-col gap-0.5 border-b pb-3">
        <button
          type="button"
          onClick={() => onSelect('HOME')}
          className={cn(
            'flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors',
            selection === 'HOME'
              ? 'bg-primary/10 font-medium text-primary'
              : 'text-foreground hover:bg-muted/70',
          )}
        >
          <HardDrive className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">Beranda</span>
        </button>
      </div>

      <section className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-1 px-1">
          <button
            type="button"
            onClick={() => onSelect('ROOT_PRIVATE')}
            className={cn(
              'flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-semibold tracking-wide uppercase transition-colors',
              selection === 'ROOT_PRIVATE'
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
            )}
          >
            <Lock className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Ruang Kerja Saya</span>
          </button>
          {onCreateFolder && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-7 shrink-0"
              title="Buat folder pribadi baru"
              aria-label="Buat folder pribadi baru"
              onClick={() => onCreateFolder('PRIVATE', null)}
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
        {privateRoots.length === 0 ? (
          <p className="px-3 py-1 text-xs text-muted-foreground">Belum ada folder pribadi.</p>
        ) : (
          <div className="flex flex-col gap-0.5">{privateRoots.map((f) => renderNode(f, 0))}</div>
        )}
      </section>

      <section className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-1 px-1">
          <button
            type="button"
            onClick={() => onSelect('ROOT_SHARED')}
            className={cn(
              'flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-semibold tracking-wide uppercase transition-colors',
              selection === 'ROOT_SHARED'
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
            )}
          >
            <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Bank Soal Sekolah</span>
          </button>
          {onCreateFolder && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-7 shrink-0"
              title="Buat folder sekolah baru"
              aria-label="Buat folder sekolah baru"
              onClick={() => onCreateFolder('SHARED', null)}
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
        {sharedRoots.length === 0 ? (
          <p className="px-3 py-1 text-xs text-muted-foreground">Belum ada folder sekolah.</p>
        ) : (
          <div className="flex flex-col gap-0.5">{sharedRoots.map((f) => renderNode(f, 0))}</div>
        )}
      </section>

      <div className="flex flex-col gap-0.5 border-t pt-3">
        <button
          type="button"
          onClick={() => onSelect('UNFILED')}
          className={cn(
            'flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors',
            selection === 'UNFILED'
              ? 'bg-primary/10 font-medium text-primary'
              : 'text-foreground hover:bg-muted/70',
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <Inbox className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">Belum Difolder</span>
          </span>
          <Badge variant="secondary" className="h-5 px-1.5 text-xs tabular-nums">
            {unfiledCount}
          </Badge>
        </button>

        <button
          type="button"
          onClick={() => onSelect('ALL')}
          className={cn(
            'flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors',
            selection === 'ALL'
              ? 'bg-primary/10 font-medium text-primary'
              : 'text-foreground hover:bg-muted/70',
          )}
        >
          <Layers className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">Semua Soal</span>
        </button>
      </div>
    </nav>
  );
}
