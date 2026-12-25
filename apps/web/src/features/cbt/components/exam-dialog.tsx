import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { SearchableSelect } from '@/components/searchable-select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toLocalInput } from '@/lib/format';

import { listQuestions, setExamQuestions } from '../api';
import { useCbtClassrooms, useCbtFolders, useQuestionSubjects, useSaveExam } from '../hooks';
import type { Exam } from '../types';
import { buildIndentedFolders, getFolderBreadcrumb } from './folder-utils';
import { SubjectCombobox } from './subject-combobox';

const NO_FOLDER = '__NONE__';

export function ExamDialog({
  exam,
  onClose,
  onSaved,
}: {
  exam: Exam | 'new' | null;
  onClose: () => void;
  onSaved?: (e: Exam) => void;
}) {
  return (
    <Dialog open={exam !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        {exam !== null && <ExamDialogForm exam={exam} onClose={onClose} onSaved={onSaved} />}
      </DialogContent>
    </Dialog>
  );
}

function ExamDialogForm({
  exam,
  onClose,
  onSaved,
}: {
  exam: Exam | 'new';
  onClose: () => void;
  onSaved?: (e: Exam) => void;
}) {
  const current = exam !== 'new' ? exam : null;
  const hasAttempts = (current?.attemptCount ?? 0) > 0;
  const queryClient = useQueryClient();
  const classrooms = useCbtClassrooms(true);
  const subjects = useQuestionSubjects();
  const folders = useCbtFolders(!current);
  const save = useSaveExam();

  const [title, setTitle] = useState(current?.title ?? '');
  const [subject, setSubject] = useState(current?.subject ?? '');
  const [sourceFolderId, setSourceFolderId] = useState<string>(NO_FOLDER);
  const [attaching, setAttaching] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(String(current?.durationMinutes ?? 60));
  const [startsAt, setStartsAt] = useState(current ? toLocalInput(current.startsAt) : '');
  const [endsAt, setEndsAt] = useState(current ? toLocalInput(current.endsAt) : '');
  const [classroomIds, setClassroomIds] = useState<string[]>(current?.classroomIds ?? []);
  const [shuffleQuestions, setShuffleQuestions] = useState(current?.shuffleQuestions ?? true);
  const [shuffleOptions, setShuffleOptions] = useState(current?.shuffleOptions ?? false);
  const [showScore, setShowScore] = useState(current?.showScore ?? true);
  const [partialCredit, setPartialCredit] = useState(current?.partialCredit ?? false);
  const [requireToken, setRequireToken] = useState(current?.requireToken ?? false);
  const [singleDevice, setSingleDevice] = useState(current?.singleDevice ?? false);
  const [maxViolations, setMaxViolations] = useState(String(current?.maxViolations ?? 0));
  const [error, setError] = useState<string | null>(null);

  const subjectSuggestions = useMemo(() => {
    const names = new Set<string>();
    for (const s of subjects.data?.subjects ?? []) names.add(s.name);
    for (const s of subjects.data?.suggestions ?? []) names.add(s);
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [subjects.data]);

  const folderOptions = useMemo(() => {
    const all = folders.data?.folders ?? [];
    const toOpt = (x: ReturnType<typeof buildIndentedFolders>[number], scopeLabel: string) => {
      const path = getFolderBreadcrumb(x.folder.id, all)
        .map((f) => f.name)
        .join(' › ');
      return {
        value: x.folder.id,
        label: path,
        description: `${scopeLabel} · ${x.folder.totalQuestionCount} soal`,
      };
    };
    const priv = buildIndentedFolders(all, 'PRIVATE').map((x) => toOpt(x, 'Ruang Kerja Saya'));
    const shared = buildIndentedFolders(all, 'SHARED').map((x) => toOpt(x, 'Bank Soal Sekolah'));
    return [{ value: NO_FOLDER, label: 'Tidak usah (pilih soal nanti)' }, ...priv, ...shared];
  }, [folders.data?.folders]);

  const toggleClassroom = (id: string, checked: boolean) => {
    setClassroomIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id),
    );
  };

  const pending = save.isPending || attaching;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setError(null);

    const dur = Number(durationMinutes);
    if (!Number.isFinite(dur) || dur <= 0) {
      setError('Durasi ujian harus lebih dari 0 menit.');
      return;
    }
    const effectiveStartsAt =
      hasAttempts && current ? current.startsAt : new Date(startsAt).toISOString();
    const startMs = new Date(effectiveStartsAt).getTime();
    const endMs = new Date(endsAt).getTime();
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
      setError('Waktu ditutup harus lebih besar dari waktu dibuka.');
      return;
    }
    if (classroomIds.length === 0) {
      setError('Pilih minimal satu kelas peserta.');
      return;
    }
    const maxViol = Number(maxViolations);
    if (!Number.isInteger(maxViol) || maxViol < 0 || maxViol > 50) {
      setError('Batas pelanggaran harus berupa angka bulat antara 0 sampai 50.');
      return;
    }

    try {
      const saved = await save.mutateAsync({
        id: current?.id,
        body: {
          title: title.trim(),
          subject: subject.trim(),
          durationMinutes: Math.round(dur),
          startsAt: effectiveStartsAt,
          endsAt: new Date(endsAt).toISOString(),
          classroomIds,
          shuffleQuestions,
          shuffleOptions,
          showScore,
          partialCredit,
          requireToken,
          singleDevice,
          maxViolations: maxViol,
        },
      });
      if (!current && sourceFolderId !== NO_FOLDER) {
        setAttaching(true);
        try {
          const res = await listQuestions({
            folderId: sourceFolderId,
            includeSubfolders: true,
            status: 'ACTIVE',
            pageSize: 200,
          });
          const ids = res.data.map((q) => q.id);
          if (ids.length > 0) {
            await setExamQuestions(saved.id, ids);
            await queryClient.invalidateQueries({ queryKey: ['cbt'] });
            toast.success(`Ujian disimpan & ${ids.length} soal langsung terpasang`);
          } else {
            toast.success('Ujian disimpan (tidak ada soal aktif di folder terpilih)');
          }
        } catch (attachErr) {
          toast.error(
            `Ujian tersimpan, tetapi gagal memasang soal: ${(attachErr as Error).message}`,
          );
        } finally {
          setAttaching(false);
        }
      } else {
        toast.success('Ujian disimpan');
      }
      onSaved?.(saved);
      onClose();
    } catch (err) {
      setError((err as Error).message);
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
        <DialogTitle>{current ? 'Ubah ujian' : 'Buat ujian'}</DialogTitle>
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
            <Label htmlFor="exam-title">
              Judul ujian<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="exam-title"
              value={title}
              maxLength={150}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: PTS Matematika Semester Ganjil"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="exam-subject">
              Mapel<span className="text-destructive"> *</span>
            </Label>
            <SubjectCombobox
              id="exam-subject"
              value={subject}
              onChange={setSubject}
              suggestions={subjectSuggestions}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="exam-duration">
              Durasi (menit)<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="exam-duration"
              type="number"
              inputMode="numeric"
              min={1}
              max={600}
              disabled={hasAttempts}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="exam-starts">
              Dibuka<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="exam-starts"
              type="datetime-local"
              disabled={hasAttempts}
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="exam-ends">
              Ditutup<span className="text-destructive"> *</span>
            </Label>
            <Input
              id="exam-ends"
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </div>

          {!current && (
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="exam-source-folder">
                Ambil soal dari Folder Bank Soal (opsional)
              </Label>
              <SearchableSelect
                id="exam-source-folder"
                value={sourceFolderId}
                onValueChange={setSourceFolderId}
                placeholder="Pilih folder soal (opsional)"
                searchPlaceholder="Cari folder..."
                options={folderOptions}
              />
            </div>
          )}

          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label>
              Kelas peserta<span className="text-destructive"> *</span>
            </Label>
            <div
              role="group"
              className="grid grid-cols-2 gap-2 rounded-md border p-3 sm:grid-cols-3"
            >
              {(classrooms.data ?? []).map((c) => {
                const lockedClass = hasAttempts && Boolean(current?.classroomIds.includes(c.id));
                return (
                  <label key={c.id} className="flex min-h-8 items-center gap-2 text-sm">
                    <Checkbox
                      checked={classroomIds.includes(c.id)}
                      disabled={lockedClass}
                      onCheckedChange={(checked) => toggleClassroom(c.id, checked === true)}
                    />
                    {c.name}
                  </label>
                );
              })}
              {!classrooms.isLoading && (classrooms.data ?? []).length === 0 && (
                <span className="col-span-full text-xs text-muted-foreground">
                  Belum ada kelas aktif.
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:col-span-2">
            <label htmlFor="exam-shuffle-q" className="flex items-center gap-2">
              <Checkbox
                id="exam-shuffle-q"
                disabled={hasAttempts}
                checked={shuffleQuestions}
                onCheckedChange={(c) => setShuffleQuestions(c === true)}
              />
              <span className="text-sm">Acak urutan soal per siswa</span>
            </label>
            <label htmlFor="exam-shuffle-o" className="flex items-center gap-2">
              <Checkbox
                id="exam-shuffle-o"
                disabled={hasAttempts}
                checked={shuffleOptions}
                onCheckedChange={(c) => setShuffleOptions(c === true)}
              />
              <span className="text-sm">Acak urutan pilihan jawaban</span>
            </label>
            <label htmlFor="exam-show-score" className="flex items-center gap-2">
              <Checkbox
                id="exam-show-score"
                checked={showScore}
                onCheckedChange={(c) => setShowScore(c === true)}
              />
              <span className="text-sm">Tampilkan nilai ke siswa setelah selesai</span>
            </label>
            <label htmlFor="exam-partial" className="flex items-center gap-2">
              <Checkbox
                id="exam-partial"
                disabled={hasAttempts}
                checked={partialCredit}
                onCheckedChange={(c) => setPartialCredit(c === true)}
              />
              <span className="text-sm">
                Nilai parsial untuk PG kompleks, benar/salah, dan menjodohkan
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border bg-muted/20 p-3 sm:col-span-2">
            <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Keamanan & Pengawasan
            </div>
            <label htmlFor="exam-require-token" className="flex items-center gap-2">
              <Checkbox
                id="exam-require-token"
                checked={requireToken}
                onCheckedChange={(c) => setRequireToken(c === true)}
              />
              <span className="text-sm">Wajibkan Token Ujian</span>
            </label>
            <label htmlFor="exam-single-device" className="flex items-center gap-2">
              <Checkbox
                id="exam-single-device"
                checked={singleDevice}
                onCheckedChange={(c) => setSingleDevice(c === true)}
              />
              <span className="text-sm">Kunci 1 Perangkat</span>
            </label>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="exam-max-violations" className="text-sm font-normal">
                Batas Pelanggaran Auto-Kunci (0 = hanya catat)
              </Label>
              <Input
                id="exam-max-violations"
                type="number"
                inputMode="numeric"
                min={0}
                max={50}
                className="w-28"
                value={maxViolations}
                onChange={(e) => setMaxViolations(e.target.value)}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
            Batal
          </Button>
          <Button type="submit" disabled={!canSubmit || pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
