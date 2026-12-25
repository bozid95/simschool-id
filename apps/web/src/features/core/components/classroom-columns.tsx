import { Pencil, Trash2 } from 'lucide-react';

import type { DataTableColumn } from '@/components/data-table';
import { RowActionButton, RowActions } from '@/components/row-actions';
import { Badge } from '@/components/ui/badge';

import type { Classroom, GradeLevel, Major } from '../types';

export function buildClassroomColumns({
  canManage,
  showMajors,
  majorLabel,
  onEdit,
}: {
  canManage: boolean;
  showMajors: boolean;
  majorLabel: string;
  onEdit: (c: Classroom) => void;
}): DataTableColumn<Classroom>[] {
  return [
    {
      id: 'name',
      header: 'Nama kelas',
      sortValue: (c) => c.name,
      className: 'font-medium',
      hideable: false,
      cell: (c) => c.name,
    },
    {
      id: 'gradeLevel',
      header: 'Tingkat',
      sortValue: (c) => c.gradeLevel.name,
      cell: (c) => c.gradeLevel.name,
    },
    ...(showMajors
      ? [
          {
            id: 'major',
            header: majorLabel,
            sortValue: (c: Classroom) => (c.major ? `${c.major.code} — ${c.major.name}` : ''),
            cell: (c: Classroom) => (c.major ? `${c.major.code} — ${c.major.name}` : '—'),
          },
        ]
      : []),
    {
      id: 'homeroomTeacher',
      header: 'Wali kelas',
      sortValue: (c) => c.homeroomTeacher?.name ?? '',
      cell: (c) => c.homeroomTeacher?.name ?? '—',
    },
    {
      id: 'academicYear',
      header: 'Tahun ajaran',
      sortValue: (c) => c.academicYear.name,
      cell: (c) => c.academicYear.name,
    },
    {
      id: 'studentCount',
      header: 'Siswa aktif',
      align: 'right',
      sortValue: (c) => c.studentCount,
      cell: (c) => <Badge variant="secondary">{c.studentCount}</Badge>,
    },
    ...(canManage
      ? [
          {
            id: 'actions',
            header: 'Aksi',
            align: 'right' as const,
            hideable: false,
            cell: (c: Classroom) => (
              <RowActions label={c.name}>
                <RowActionButton icon={Pencil} onClick={() => onEdit(c)}>
                  Ubah
                </RowActionButton>
              </RowActions>
            ),
          },
        ]
      : []),
  ];
}

export function buildGradeColumns({
  canManage,
  onEdit,
}: {
  canManage: boolean;
  onEdit: (g: GradeLevel) => void;
}): DataTableColumn<GradeLevel>[] {
  return [
    {
      id: 'order',
      header: 'Urutan',
      sortValue: (g) => g.order,
      className: 'w-24 font-mono text-xs',
      cell: (g) => g.order,
    },
    {
      id: 'name',
      header: 'Nama tingkat',
      sortValue: (g) => g.name,
      className: 'font-medium',
      hideable: false,
      cell: (g) => g.name,
    },
    {
      id: 'phase',
      header: 'Fase',
      sortValue: (g) => g.phase ?? '',
      cell: (g) => (g.phase ? <Badge variant="outline">{g.phase}</Badge> : '—'),
    },
    ...(canManage
      ? [
          {
            id: 'actions',
            header: 'Aksi',
            align: 'right' as const,
            hideable: false,
            cell: (g: GradeLevel) => (
              <RowActions label={g.name}>
                <RowActionButton icon={Pencil} onClick={() => onEdit(g)}>
                  Ubah
                </RowActionButton>
              </RowActions>
            ),
          },
        ]
      : []),
  ];
}

export function buildMajorColumns({
  canManage,
  onEdit,
  onDelete,
}: {
  canManage: boolean;
  onEdit: (m: Major) => void;
  onDelete: (m: Major) => void;
}): DataTableColumn<Major>[] {
  return [
    {
      id: 'code',
      header: 'Kode',
      sortValue: (m) => m.code,
      className: 'w-28 font-mono text-xs',
      hideable: false,
      cell: (m) => m.code,
    },
    {
      id: 'name',
      header: 'Nama jurusan',
      sortValue: (m) => m.name,
      className: 'font-medium',
      hideable: false,
      cell: (m) => m.name,
    },
    ...(canManage
      ? [
          {
            id: 'actions',
            header: 'Aksi',
            align: 'right' as const,
            hideable: false,
            cell: (m: Major) => (
              <RowActions
                label={m.code}
                items={[
                  {
                    label: 'Hapus',
                    icon: Trash2,
                    destructive: true,
                    onSelect: () => onDelete(m),
                  },
                ]}
              >
                <RowActionButton icon={Pencil} onClick={() => onEdit(m)}>
                  Ubah
                </RowActionButton>
              </RowActions>
            ),
          },
        ]
      : []),
  ];
}
