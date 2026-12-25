import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Label } from '@/components/ui/label';
import { toLocalInput } from '@/lib/format';

import { listQuestions, saveExam, setExamQuestions } from '../api';
import { useCbtClassrooms } from '../hooks';
import type { CbtFolder } from '../types';

type CreateExamFromFolderDialogProps = {
  folder: CbtFolder | null;
  onClose: () => void;
};

export function CreateExamFromFolderDialog({ folder, onClose }: CreateExamFromFolderDialogProps) {
  return (
    <Dialog open={folder !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        {folder && <CreateExamFromFolderBody folder={folder} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function defaultWindow() {
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 1);
  const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
  return { start: toLocalInput(start.toISOString()), end: toLocalInput(end.toISOString()) };
}

function CreateExamFromFolderBody({
  folder,
  onClose,
}: {
  folder: CbtFolder;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const classrooms = useCbtClassrooms(true);

  const initial = useMemo(() => defaultWindow(), []);
  const [title, setTitle] = useState(folder.name);
  const [subject, setSubject] = useState(folder.name);
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [startsAt, setStartsAt] = useState(initial.start);
  const [endsAt, setEndsAt] = useState(initial.end);
  const [classroomIds, setClassroomIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleClassroom = (id: string, checked: boolean) => {
    setClassroomIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id),
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const dur = Number(durationMinutes);
    if (!Number.isFinite(dur) || dur <= 0) {
      setError('Durasi harus lebih dari 0 menit.');
      return;
    }
    const startMs = new Date(startsAt).getTime();
    const endMs = new Date(endsAt).getTime();
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
      setError('Waktu selesai harus lebih besar dari waktu mulai.');
      return;
    }
    if (classroomIds.length === 0) {
      setError('Pilih minimal satu kelas target.');
      return;
    }

    setSubmitting(true);
    try {
      const exam = await saveExam(undefined, {
        title: title.trim(),
        subject: subject.trim(),
        durationMinutes: Math.round(dur),
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        classroomIds,
        shuffleQuestions: true,
        shuffleOptions: false,
        showScore: true,
        partialCredit: false,
      });

      const res = await listQuestions({
        folderId: folder.id,
        includeSubfolders: true,
        status: 'ACTIVE',
        pageSize: 200,
      });
      const ids = res.data.map((q) => q.id);
      if (ids.length > 0) {
        await setExamQuestions(exam.id, ids);
      }

      await qc.invalidateQueries({ queryKey: ['cbt'] });
      toast.success(`Draf ujian dibuat dengan ${ids.length} soal aktif dari "${folder.name}"`);
      onClose();
      void navigate(`/cbt/exams/${exam.id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    title.trim().length > 0 &&
    subject.trim().length > 0 &&
    startsAt.length > 0 &&
    endsAt.length > 0 &&
    classroomIds.length > 0;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Buat Ujian / Tugas dari Folder</DialogTitle>
        <DialogDescription>
          Semua soal aktif di folder <strong>{folder.name}</strong> (termasuk subfolder, maksimal
          200 soal) akan otomatis dimasukkan ke draf ujian.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="cef-title">
              Judul Ujian / Tugas<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="cef-title"
              value={title}
              maxLength={150}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="cef-subject">
              Mata Pelajaran<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="cef-subject"
              value={subject}
              maxLength={100}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="cef-duration">
              Durasi (menit)<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="cef-duration"
              type="number"
              inputMode="numeric"
              min={1}
              max={600}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="cef-starts">
              Waktu Mulai<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="cef-starts"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="cef-ends">
              Waktu Selesai<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="cef-ends"
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label>
              Kelas target<span className="text-destructive"> *</span>
            </Label>
            <div
              role="group"
              className="grid grid-cols-2 gap-2 rounded-md border p-3 sm:grid-cols-3"
            >
              {(classrooms.data ?? []).map((c) => (
                <label key={c.id} className="flex min-h-8 items-center gap-2 text-sm">
                  <Checkbox
                    checked={classroomIds.includes(c.id)}
                    onCheckedChange={(checked) => toggleClassroom(c.id, checked === true)}
                  />
                  {c.name}
                </label>
              ))}
              {!classrooms.isLoading && (classrooms.data ?? []).length === 0 && (
                <span className="col-span-full text-xs text-muted-foreground">
                  Belum ada kelas aktif.
                </span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" disabled={!canSubmit || submitting}>
            {submitting && <Loader2 className="animate-spin" aria-hidden="true" />}
            Buat Draf Ujian
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
