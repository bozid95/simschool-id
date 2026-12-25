import { FolderInput, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function QuestionBulkBar({
  count,
  onMove,
  onDelete,
}: {
  count: number;
  onMove: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant="secondary" onClick={onMove}>
        <FolderInput className="size-4" aria-hidden="true" />
        {count} soal dipilih · Pindah ke Folder...
      </Button>
      <Button type="button" size="sm" variant="destructive" onClick={onDelete}>
        <Trash2 className="size-4" aria-hidden="true" />
        Hapus
      </Button>
    </div>
  );
}
