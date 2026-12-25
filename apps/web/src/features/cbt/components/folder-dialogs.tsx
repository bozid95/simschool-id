import { AlertCircle, Building2, FolderInput, Loader2, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { SearchableSelect } from '@/components/searchable-select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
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
import { cn } from 'cn';

import {
  useCreateCbtFolder,
  useMoveQuestionsToFolder,
  useUpdateCbtFolder,
} from '../hooks';
import type { CbtFolder, CbtFolderScope } from '../types';
import { buildIndentedFolders, getDescendantIds } from './folder-utils';

export { CreateExamFromFolderDialog } from './create-exam-from-folder-dialog';

const ROOT_VALUE = '__ROOT__';
const UNFILED_VALUE = '__UNFILED__';

type FolderFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  folder?: CbtFolder | null;
  defaultScope?: CbtFolderScope;
  defaultParentId?: string | null;
  folders: CbtFolder[];
  onSuccess?: (folder: CbtFolder) => void;
};

export function FolderFormDialog(props: FolderFormDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {props.open && <FolderFormBody {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function FolderFormBody({
  onOpenChange,
  mode,
  folder,
  defaultScope = 'PRIVATE',
  defaultParentId = null,
  folders,
  onSuccess,
}: FolderFormDialogProps) {
  const create = useCreateCbtFolder();
  const update = useUpdateCbtFolder();
  const isPending = create.isPending || update.isPending;

  const [name, setName] = useState(mode === 'edit' ? (folder?.name ?? '') : '');
  const [scope, setScope] = useState<CbtFolderScope>(
    mode === 'edit' ? (folder?.scope ?? defaultScope) : defaultScope,
  );
  const [parentId, setParentId] = useState<string>(
    mode === 'edit' ? (folder?.parentId ?? ROOT_VALUE) : (defaultParentId ?? ROOT_VALUE),
  );
  const [error, setError] = useState<string | null>(null);

  const parentOptions = useMemo(() => {
    const blocked =
      mode === 'edit' && folder ? getDescendantIds(folder.id, folders) : new Set<string>();
    const items = buildIndentedFolders(folders, scope).filter((x) => !blocked.has(x.folder.id));
    return [
      { value: ROOT_VALUE, label: 'Root (Tingkat paling atas)' },
      ...items.map((x) => ({ value: x.folder.id, label: x.label })),
    ];
  }, [folders, scope, mode, folder]);

  const handleScopeChange = (next: CbtFolderScope) => {
    setScope(next);
    if (parentId !== ROOT_VALUE) {
      const parent = folders.find((f) => f.id === parentId);
      if (!parent || parent.scope !== next) setParentId(ROOT_VALUE);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPending) return;
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Nama folder wajib diisi.');
      return;
    }

    const resolvedParent = parentId === ROOT_VALUE ? null : parentId;
    try {
      const saved =
        mode === 'edit' && folder
          ? await update.mutateAsync({
              id: folder.id,
              body: { name: trimmed, scope, parentId: resolvedParent },
            })
          : await create.mutateAsync({ name: trimmed, scope, parentId: resolvedParent });
      toast.success(mode === 'edit' ? 'Folder diperbarui' : 'Folder dibuat');
      onSuccess?.(saved);
      onOpenChange(false);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{mode === 'edit' ? 'Ubah Folder' : 'Buat Folder Baru'}</DialogTitle>
        <DialogDescription>
          Atur folder soal agar mudah dikelompokkan berdasarkan mapel, kelas, atau bab.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-2">
          <Label htmlFor="cbt-folder-name">
            Nama folder<span className="text-destructive"> *</span>
          </Label>
          <Input
            id="cbt-folder-name"
            value={name}
            maxLength={100}
            autoFocus
            placeholder="Contoh: Matematika Kelas X / Bab 1 Eksponen"
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Ruang penyimpanan</Label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleScopeChange('PRIVATE')}
              className={cn(
                'flex items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors',
                scope === 'PRIVATE'
                  ? 'border-primary bg-primary/10 font-medium text-primary'
                  : 'hover:bg-muted/50',
              )}
            >
              <Lock className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Ruang Kerja Saya</span>
            </button>
            <button
              type="button"
              onClick={() => handleScopeChange('SHARED')}
              className={cn(
                'flex items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors',
                scope === 'SHARED'
                  ? 'border-primary bg-primary/10 font-medium text-primary'
                  : 'hover:bg-muted/50',
              )}
            >
              <Building2 className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Bank Soal Sekolah</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="cbt-folder-parent">Lokasi induk</Label>
          <SearchableSelect
            id="cbt-folder-parent"
            value={parentId}
            onValueChange={setParentId}
            options={parentOptions}
            placeholder="Pilih lokasi induk"
            searchPlaceholder="Cari folder..."
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Batal
          </Button>
          <Button type="submit" disabled={isPending || !name.trim()}>
            {isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {mode === 'edit' ? 'Simpan' : 'Buat Folder'}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

type MoveQuestionsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questionIds: string[];
  currentFolderId?: string | null;
  folders: CbtFolder[];
  onMoved?: () => void;
};

export function MoveQuestionsDialog(props: MoveQuestionsDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {props.open && <MoveQuestionsBody {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function MoveQuestionsBody({
  onOpenChange,
  questionIds,
  currentFolderId,
  folders,
  onMoved,
}: MoveQuestionsDialogProps) {
  const move = useMoveQuestionsToFolder();
  const [target, setTarget] = useState<string>(currentFolderId ?? UNFILED_VALUE);
  const [error, setError] = useState<string | null>(null);

  const options = useMemo(() => {
    const priv = buildIndentedFolders(folders, 'PRIVATE').map((x) => ({
      value: x.folder.id,
      label: x.label,
      description: 'Ruang Kerja Saya',
    }));
    const shared = buildIndentedFolders(folders, 'SHARED').map((x) => ({
      value: x.folder.id,
      label: x.label,
      description: 'Bank Soal Sekolah',
    }));
    return [
      { value: UNFILED_VALUE, label: 'Belum Difolder (Keluarkan dari folder)' },
      ...priv,
      ...shared,
    ];
  }, [folders]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (move.isPending || questionIds.length === 0) return;
    setError(null);
    const folderId = target === UNFILED_VALUE ? null : target;
    try {
      const res = await move.mutateAsync({ questionIds, folderId });
      toast.success(`${res.movedCount} soal berhasil dipindahkan`);
      onMoved?.();
      onOpenChange(false);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <FolderInput className="size-4" aria-hidden="true" />
          Pindahkan Soal ke Folder
        </DialogTitle>
        <DialogDescription>
          Pilih folder tujuan untuk {questionIds.length} soal yang dipilih.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="cbt-move-target">Folder tujuan</Label>
          <SearchableSelect
            id="cbt-move-target"
            value={target}
            onValueChange={setTarget}
            options={options}
            placeholder="Pilih folder tujuan"
            searchPlaceholder="Cari folder..."
          />
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={move.isPending}
          >
            Batal
          </Button>
          <Button type="submit" disabled={move.isPending || questionIds.length === 0}>
            {move.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Pindahkan
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
