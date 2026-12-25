import { AlertCircle, Calendar, CheckCircle2, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layout/page-header';
import { PaginationBar } from '@/components/pagination-bar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useConfirm } from '@/hooks/use-confirm';

import { AcademicYearFormSheet, TermFormSheet } from '../components/academic-year-dialogs';
import {
  useAcademicYears,
  useActivateAcademicYear,
  useActivateTerm,
  useDeleteAcademicYear,
  useDeleteTerm,
} from '../hooks';
import { formatDateId, type AcademicYear, type Term } from '../types';

export function Component() {
  const confirm = useConfirm();
  const [page, setPage] = useState(1);
  const { data: yearsRes, isLoading, error } = useAcademicYears({ page, pageSize: 20 });
  const activateMutation = useActivateAcademicYear();
  const deleteMutation = useDeleteAcademicYear();
  const activateTermMutation = useActivateTerm();
  const deleteTermMutation = useDeleteTerm();

  const [yearSheetOpen, setYearSheetOpen] = useState(false);
  const [editingYear, setEditingYear] = useState<AcademicYear | null>(null);
  const [deletingYear, setDeletingYear] = useState<AcademicYear | null>(null);

  const [termSheetOpen, setTermSheetOpen] = useState(false);
  const [termYear, setTermYear] = useState<AcademicYear | null>(null);
  const [editingTerm, setEditingTerm] = useState<Term | null>(null);

  const years = yearsRes?.data ?? [];
  const meta = yearsRes?.meta ?? { page: 1, pageSize: 20, total: 0 };

  const handleActivate = async (year: AcademicYear) => {
    const ok = await confirm({
      title: `Aktifkan tahun ajaran ${year.name}?`,
      description:
        'Tahun ajaran yang sedang aktif saat ini akan dinonaktifkan. Pastikan penempatan kelas dan tagihan sudah sesuai.',
      confirmLabel: 'Ya, aktifkan',
    });
    if (!ok) return;
    activateMutation.mutate(year.id, {
      onSuccess: () => toast.success(`Tahun ajaran ${year.name} diaktifkan`),
      onError: (err) => toast.error(err.message),
    });
  };

  const handleActivateTerm = async (year: AcademicYear, term: Term) => {
    const ok = await confirm({
      title: `Aktifkan semester ${term.name}?`,
      description: `Semester ${term.name} pada tahun ajaran ${year.name} akan diaktifkan dan semester yang sedang aktif akan dinonaktifkan.`,
      confirmLabel: 'Ya, aktifkan',
    });
    if (!ok) return;
    activateTermMutation.mutate(
      { academicYearId: year.id, termId: term.id },
      {
        onSuccess: () => toast.success(`Semester ${term.name} (${year.name}) diaktifkan`),
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const handleDeleteTerm = async (year: AcademicYear, term: Term) => {
    const ok = await confirm({
      title: `Hapus semester ${term.name}?`,
      description: `Semester ${term.name} pada tahun ajaran ${year.name} akan dihapus permanen jika belum dipakai oleh data akademik atau keuangan.`,
      confirmLabel: 'Hapus semester',
      destructive: true,
    });
    if (!ok) return;
    deleteTermMutation.mutate(
      { academicYearId: year.id, termId: term.id },
      {
        onSuccess: () => toast.success(`Semester ${term.name} dihapus`),
        onError: (err) => toast.error(err.message),
      },
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tahun ajaran"
        description="Atur tahun ajaran aktif dan pembagian semester"
        actions={
          <Button
            type="button"
            onClick={() => {
              setEditingYear(null);
              setYearSheetOpen(true);
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Tambah tahun ajaran
          </Button>
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : years.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Belum ada tahun ajaran. Tambahkan tahun ajaran pertama untuk mulai mengatur kelas.
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {years.map((y) => (
            <Card key={y.id}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Calendar className="size-4 text-primary" aria-hidden="true" />
                    <span>{y.name}</span>
                    {y.isActive && <Badge variant="secondary">Aktif</Badge>}
                  </CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDateId(y.startDate)} – {formatDateId(y.endDate)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!y.isActive && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={activateMutation.isPending}
                      onClick={() => void handleActivate(y)}
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Aktifkan
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingYear(y);
                      setYearSheetOpen(true);
                    }}
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Ubah
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setTermYear(y);
                      setEditingTerm(null);
                      setTermSheetOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Semester
                  </Button>
                  {!y.isActive && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeletingYear(y)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Hapus
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {(y.terms ?? []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">Belum ada semester.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(y.terms ?? []).map((t) => (
                      <div
                        key={t.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/20 px-3 py-2 text-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2 font-medium">
                            <span>{t.name}</span>
                            {t.isActive && <Badge variant="secondary">Aktif</Badge>}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatDateId(t.startDate)} – {formatDateId(t.endDate)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {!t.isActive && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={activateTermMutation.isPending}
                              onClick={() => void handleActivateTerm(y, t)}
                            >
                              Aktifkan
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setTermYear(y);
                              setEditingTerm(t);
                              setTermSheetOpen(true);
                            }}
                          >
                            Ubah
                          </Button>
                          {!t.isActive && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              disabled={deleteTermMutation.isPending}
                              onClick={() => void handleDeleteTerm(y, t)}
                            >
                              Hapus
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {meta.total > meta.pageSize && (
            <PaginationBar
              page={meta.page}
              pageSize={meta.pageSize}
              total={meta.total}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      <AcademicYearFormSheet
        open={yearSheetOpen}
        onOpenChange={setYearSheetOpen}
        year={editingYear}
      />
      <TermFormSheet
        open={termSheetOpen}
        onOpenChange={setTermSheetOpen}
        academicYear={termYear}
        term={editingTerm}
      />

      <Dialog open={!!deletingYear} onOpenChange={(o) => !o && setDeletingYear(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Hapus tahun ajaran</DialogTitle>
            <DialogDescription>
              Tahun ajaran <strong>{deletingYear?.name}</strong> dan daftar semesternya akan dihapus
              permanen. Tahun ajaran yang masih memiliki kelas, siswa, tarif, atau data SPMB tidak
              dapat dihapus.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingYear(null)}
              disabled={deleteMutation.isPending}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending || !deletingYear}
              onClick={() => {
                if (!deletingYear) return;
                deleteMutation.mutate(deletingYear.id, {
                  onSuccess: () => {
                    toast.success(`Tahun ajaran ${deletingYear.name} dihapus`);
                    setDeletingYear(null);
                  },
                  onError: (err) => toast.error(err.message),
                });
              }}
            >
              {deleteMutation.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Hapus tahun ajaran
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
