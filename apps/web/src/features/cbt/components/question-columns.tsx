import { Eye, FolderInput, Pencil, Trash2 } from 'lucide-react';

import type { DataTableColumn } from '@/components/data-table';
import { RowActionButton, RowActions } from '@/components/row-actions';
import { Badge } from '@/components/ui/badge';

import { keySummary, TYPE_LABELS } from '../question-types';
import type { Question } from '../types';

export const buildColumns = (
  onPreview: (q: Question) => void,
  onEdit: (q: Question) => void,
  onMove: (id: string) => void,
  onDelete: (id: string) => void,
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
          { label: 'Hapus', icon: Trash2, destructive: true, onSelect: () => onDelete(q.id) },
        ]}
      >
        <RowActionButton icon={Eye} onClick={() => onPreview(q)}>
          Preview
        </RowActionButton>
      </RowActions>
    ),
  },
];
