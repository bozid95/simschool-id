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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from 'cn';

import { useCbtFolders, useSaveQuestion } from '../hooks';
import { TYPE_OPTIONS } from '../question-types';
import type { Question, QuestionType } from '../types';
import { buildIndentedFolders } from './folder-utils';
import { type Draft, draftFrom, draftPayload, mediaFrom } from './question-draft';
import { QuestionMediaFields } from './question-media-fields';
import { QuestionTypeFields } from './question-type-fields';

const NO_FOLDER = '__NONE__';

type Props = {
  question: Question | 'new' | null;
  defaultSubject?: string;
  defaultFolderId?: string | null;
  onClose: () => void;
};

function validateDraft(type: QuestionType, d: Draft): string | null {
  const trim = (s: string) => s.trim();
  if (type === 'SINGLE' || type === 'MULTIPLE') {
    const nonEmptyIdx = d.options
      .map((o, i) => (trim(o) ? i : -1))
      .filter((i) => i >= 0);
    if (nonEmptyIdx.length < 2) {
      return 'Isi minimal 2 pilihan jawaban yang tidak kosong.';
    }
    const validCorrect = d.correct.filter((i) => nonEmptyIdx.includes(i));
    if (validCorrect.length === 0) {
      return type === 'SINGLE'
        ? 'Pilih satu kunci jawaban pada opsi yang sudah diisi.'
        : 'Centang minimal satu kunci jawaban pada opsi yang sudah diisi.';
    }
    return null;
  }
  if (type === 'TRUE_FALSE') {
    const valid = d.statements.filter((s) => trim(s).length > 0);
    if (valid.length === 0) return 'Isi minimal 1 pernyataan Benar/Salah.';
    return null;
  }
  if (type === 'MATCHING') {
    const filled = d.pairs.filter((p) => trim(p.left) || trim(p.right));
    if (filled.length < 2) return 'Isi minimal 2 pasangan menjodohkan.';
    if (filled.some((p) => !trim(p.left) || !trim(p.right))) {
      return 'Setiap pasangan menjodohkan harus memiliki sisi kiri dan kanan.';
    }
    return null;
  }
  if (type === 'SHORT') {
    if (!d.accepted.some((a) => trim(a).length > 0)) {
      return 'Isi minimal 1 jawaban yang diterima untuk isian singkat.';
    }
    return null;
  }
  return null;
}

export function QuestionDialog(props: Props) {
  return (
    <Dialog open={props.question !== null} onOpenChange={(o) => !o && props.onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        {props.question !== null && <QuestionForm {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function QuestionForm({ question, defaultSubject, defaultFolderId, onClose }: Props) {
  const save = useSaveQuestion();
  const folders = useCbtFolders(true);
  const current = question && question !== 'new' ? question : null;
  const locked = !!current && current.usedInExams > 0;
  const [subject, setSubject] = useState(current?.subject ?? defaultSubject ?? '');
  const [folderId, setFolderId] = useState<string>(
    current?.folderId ?? defaultFolderId ?? NO_FOLDER,
  );
  const [type, setType] = useState<QuestionType>(current?.type ?? 'SINGLE');
  const [prompt, setPrompt] = useState(current?.prompt ?? '');
  const [points, setPoints] = useState(String(current?.points ?? 1));
  const [isActive, setIsActive] = useState(current?.isActive ?? true);
  const [draft, setDraft] = useState(() => draftFrom(current));
  const [media, setMedia] = useState(() => mediaFrom(current));
  const [error, setError] = useState<string | null>(null);

  const folderOptions = useMemo(() => {
    const all = folders.data?.folders ?? [];
    const priv = buildIndentedFolders(all, 'PRIVATE').map((x) => ({
      value: x.folder.id,
      label: x.label,
      description: 'Ruang Kerja Saya',
    }));
    const shared = buildIndentedFolders(all, 'SHARED').map((x) => ({
      value: x.folder.id,
      label: x.label,
      description: 'Bank Soal Sekolah',
    }));
    return [{ value: NO_FOLDER, label: 'Tanpa folder (Belum difolder)' }, ...priv, ...shared];
  }, [folders.data?.folders]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (save.isPending) return;
    setError(null);

    if (!locked) {
      if (!subject.trim()) {
        setError('Nama mapel wajib diisi.');
        return;
      }
      if (!prompt.trim()) {
        setError('Pertanyaan wajib diisi.');
        return;
      }
      const pts = Number(points);
      if (!Number.isInteger(pts) || pts < 1 || pts > 100) {
        setError('Bobot / skor maksimal harus berupa angka bulat antara 1 sampai 100.');
        return;
      }
      const draftErr = validateDraft(type, draft);
      if (draftErr) {
        setError(draftErr);
        return;
      }
    }

    try {
      await save.mutateAsync({
        id: current?.id,
        body: {
          subject: subject.trim(),
          folderId: folderId === NO_FOLDER ? null : folderId,
          type,
          prompt: prompt.trim(),
          points: Number(points) || 1,
          isActive,
          ...draftPayload(type, draft, media),
        },
      });
      toast.success('Soal disimpan');
      onClose();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{current ? 'Ubah soal' : 'Tambah soal'}</DialogTitle>
        {locked && (
          <DialogDescription>
            Soal yang sudah dipakai di ujian hanya bisa diubah status aktifnya agar hasil ujian tetap
            konsisten. Buat soal baru jika ingin merevisi isi soal.
          </DialogDescription>
        )}
      </DialogHeader>
      <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset
            disabled={locked}
            className={cn(
              'grid gap-4 sm:col-span-2 sm:grid-cols-2',
              locked && 'pointer-events-none opacity-65',
            )}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="q-subject">
                Mapel<span className="text-destructive"> *</span>
              </Label>
              <Input
                id="q-subject"
                value={subject}
                maxLength={100}
                disabled={locked}
                placeholder="Contoh: Matematika"
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="q-type">Jenis soal</Label>
              <SearchableSelect
                id="q-type"
                value={type}
                onValueChange={(v) => !locked && setType(v as QuestionType)}
                placeholder="Pilih jenis"
                searchPlaceholder="Cari..."
                options={TYPE_OPTIONS}
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="q-folder">Folder</Label>
              <SearchableSelect
                id="q-folder"
                value={folderId}
                onValueChange={(v) => !locked && setFolderId(v)}
                placeholder="Pilih folder"
                searchPlaceholder="Cari folder..."
                options={folderOptions}
                disabled={locked}
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="q-prompt">
                Pertanyaan<span className="text-destructive"> *</span>
              </Label>
              <Textarea
                id="q-prompt"
                rows={3}
                maxLength={4000}
                disabled={locked}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>
            <QuestionMediaFields media={media} onChange={setMedia} />
            <QuestionTypeFields type={type} draft={draft} onChange={setDraft} />
            <div className="flex flex-col gap-2">
              <Label htmlFor="q-points">{type === 'ESSAY' ? 'Skor maksimal' : 'Bobot'}</Label>
              <Input
                id="q-points"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                disabled={locked}
                value={points}
                onChange={(e) => setPoints(e.target.value)}
              />
            </div>
          </fieldset>

          <label htmlFor="q-active" className="flex items-center gap-2 sm:col-span-2">
            <Checkbox
              id="q-active"
              checked={isActive}
              onCheckedChange={(c) => setIsActive(c === true)}
            />
            <span className="text-sm">Aktif (bisa dipakai di ujian)</span>
          </label>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            disabled={save.isPending || (!locked && (!subject.trim() || !prompt.trim()))}
          >
            {save.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Simpan
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
