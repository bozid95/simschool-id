import {
  ArrowLeft,
  FileSpreadsheet,
  Link2,
  ListChecks,
  MoreHorizontal,
  Pencil,
  PenLine,
  Play,
  Send,
  ShieldCheck,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/query-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/features/auth/use-me';
import { useConfirm } from '@/hooks/use-confirm';
import { formatDateTime } from '@/lib/format';

import { ExamDialog } from '../components/exam-dialog';
import { ExamPhaseBadge } from '../components/exam-phase-badge';
import { ExamPrintMenu } from '../components/exam-print-menu';
import { QuestionKeyView } from '../components/question-key-view';
import { QuestionPickerDialog } from '../components/question-picker-dialog';
import { useDeleteExam, useExam, useSetExamPublished } from '../hooks';
import { TYPE_LABELS } from '../question-types';

export function Component() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { data: me } = useMe();
  const perms = new Set(me?.permissions ?? []);
  const canManage = perms.has('cbt.exam.manage');
  const canReadResults = perms.has('cbt.result.read');
  const { data, error, refetch } = useExam(examId);
  const setPublished = useSetExamPublished();
  const deleteExam = useDeleteExam();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(false);
  const [picking, setPicking] = useState(false);

  if (error) return <QueryError error={error} onRetry={() => void refetch()} />;
  const draft = data?.status === 'DRAFT';
  const hasEssay = !!data?.questions.some((q) => q.type === 'ESSAY');

  const toggle = async () => {
    if (!data) return;
    const ok = await confirm(
      draft
        ? {
            title: 'Terbitkan ujian?',
            description: `Siswa kelas ${data.classrooms.map((c) => c.name).join(', ')} dapat mengerjakan mulai ${formatDateTime(data.startsAt)}. Soal terkunci setelah terbit.`,
            confirmLabel: 'Terbitkan',
          }
        : {
            title: 'Jadikan draf?',
            description: 'Ujian disembunyikan dari siswa.',
            confirmLabel: 'Jadikan draf',
          },
    );
    if (!ok) return;
    setPublished.mutate(
      { id: data.id, publish: draft },
      {
        onSuccess: () => toast.success(draft ? 'Ujian diterbitkan' : 'Ujian dijadikan draf'),
        onError: (e) => toast.error(e.message),
      },
    );
  };

  const handleDelete = async () => {
    if (!data) return;
    const ok = await confirm({
      title: 'Hapus ujian?',
      description: 'Ujian ini belum dikerjakan siswa dan akan dihapus permanen.',
      confirmLabel: 'Hapus ujian',
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteExam.mutateAsync(data.id);
      toast.success('Ujian dihapus');
      void navigate('/cbt/exams');
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const securityBadges = data
    ? [
        data.requireToken && `Token ujian${data.examToken ? `: ${data.examToken}` : ' aktif'}`,
        data.singleDevice && 'Kunci 1 perangkat',
        (data.maxViolations ?? 0) > 0 && `Auto-kunci ${data.maxViolations}x pelanggaran`,
      ].filter((v): v is string => Boolean(v))
    : [];

  const canEdit = Boolean(data && canManage && data.phase !== 'CLOSED');
  const canGrade = Boolean(
    data && data.status === 'PUBLISHED' && perms.has('cbt.result.grade') && hasEssay,
  );
  const canUnpublish = Boolean(
    data && canManage && data.phase !== 'CLOSED' && !draft && data.attemptCount === 0,
  );
  const canDelete = Boolean(data && canManage && data.attemptCount === 0);
  const hasMoreMenu = canEdit || canGrade || canUnpublish || canDelete;

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/cbt/exams"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Jadwal ujian
      </Link>
      <PageHeader
        title={data?.title ?? 'Memuat...'}
        description={data ? `${data.subject} · ${data.durationMinutes} menit` : undefined}
        actions={
          data ? (
            <div className="flex flex-wrap items-center gap-2">
              {data.questions.length > 0 && (
                <Button variant="outline" asChild>
                  <Link to={`/cbt/exams/${data.id}/preview`}>
                    <Play className="size-4" aria-hidden="true" />
                    Simulasi
                  </Link>
                </Button>
              )}
              {data.classrooms.length > 0 && canReadResults && me && (
                <ExamPrintMenu exam={data} school={me.school} />
              )}
              {canManage && data.phase !== 'CLOSED' && draft && (
                <Button disabled={setPublished.isPending} onClick={() => void toggle()}>
                  <Send className="size-4" aria-hidden="true" />
                  Terbitkan
                </Button>
              )}
              {hasMoreMenu && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" aria-label="Aksi lainnya">
                      <MoreHorizontal className="size-4" aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {canEdit && (
                      <DropdownMenuItem onSelect={() => setEditing(true)}>
                        <Pencil className="size-4" aria-hidden="true" />
                        Ubah pengaturan
                      </DropdownMenuItem>
                    )}
                    {canGrade && (
                      <DropdownMenuItem asChild>
                        <Link to={`/cbt/grading/${data.id}/essay`}>
                          <PenLine className="size-4" aria-hidden="true" />
                          Koreksi uraian
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {canUnpublish && (
                      <DropdownMenuItem
                        disabled={setPublished.isPending}
                        onSelect={() => void toggle()}
                      >
                        <Undo2 className="size-4" aria-hidden="true" />
                        Jadikan draf
                      </DropdownMenuItem>
                    )}
                    {canDelete && (
                      <>
                        {(canEdit || canGrade || canUnpublish) && <DropdownMenuSeparator />}
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={deleteExam.isPending}
                          onSelect={() => void handleDelete()}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                          Hapus ujian
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          ) : undefined
        }
      />

      {!data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="flex flex-col gap-4">
          {data.status === 'PUBLISHED' && (
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" asChild>
                <Link to={`/cbt/proctor/${data.id}`}>
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Buka Ruang Pengawas
                  {data.phase === 'OPEN' && (
                    <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                  )}
                </Link>
              </Button>
              {canReadResults && (
                <Button size="sm" variant="outline" asChild>
                  <Link to={`/cbt/grading/${data.id}`}>
                    <FileSpreadsheet className="size-4" aria-hidden="true" />
                    Buka Hasil & Analisis
                  </Link>
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const url = `${window.location.origin}/ujian`;
                  void navigator.clipboard
                    .writeText(url)
                    .then(() => toast.success('URL CBT (/ujian) untuk Exambrowser disalin'))
                    .catch(() => toast.error('Gagal menyalin URL'));
                }}
              >
                <Link2 className="size-4" aria-hidden="true" />
                Salin URL CBT
              </Button>
            </div>
          )}

          <Card>
            <CardContent className="grid grid-cols-2 gap-4 pt-6 sm:grid-cols-4">
              <div>
                <div className="text-xs text-muted-foreground">Status</div>
                <div className="mt-1">
                  <ExamPhaseBadge phase={data.phase} />
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Jadwal</div>
                <div className="mt-1 text-sm">
                  {formatDateTime(data.startsAt)} – {formatDateTime(data.endsAt)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Kelas</div>
                <div className="mt-1 text-sm">{data.classrooms.map((c) => c.name).join(', ')}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Pengaturan</div>
                <div className="mt-1 text-sm">
                  {[
                    data.shuffleQuestions && 'Soal diacak',
                    data.shuffleOptions && 'Pilihan diacak',
                    data.showScore ? 'Nilai tampil' : 'Nilai disembunyikan',
                    data.partialCredit && 'Nilai parsial',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>
              {securityBadges.length > 0 && (
                <div className="col-span-2 border-t pt-3 sm:col-span-4">
                  <div className="text-xs text-muted-foreground">Keamanan & Pengawasan</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {securityBadges.map((b) => (
                      <Badge key={b} variant="secondary" className="font-mono text-xs">
                        {b}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base">Soal ({data.questions.length})</CardTitle>
                <CardDescription>
                  {draft ? 'Kunci jawaban hanya terlihat oleh guru' : 'Terkunci setelah terbit'}
                </CardDescription>
              </div>
              {canManage && draft && (
                <Button size="sm" onClick={() => setPicking(true)}>
                  <ListChecks className="size-4" aria-hidden="true" />
                  Pilih soal
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {data.questions.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Belum ada soal. Klik &ldquo;Pilih soal&rdquo; untuk menambahkan dari Bank Soal.
                </p>
              ) : (
                <ol className="flex flex-col divide-y">
                  {data.questions.map((q, i) => (
                    <li key={q.id} className="flex gap-3 py-3">
                      <span className="w-6 shrink-0 text-sm font-medium text-muted-foreground tabular-nums">
                        {i + 1}.
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm whitespace-pre-line">
                          <Badge variant="outline" className="mr-2">
                            {TYPE_LABELS[q.type]}
                          </Badge>
                          {q.prompt}
                        </p>
                        <QuestionKeyView q={q} />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <ExamDialog exam={editing && data ? data : null} onClose={() => setEditing(false)} />
      {data && (
        <QuestionPickerDialog exam={data} open={picking} onClose={() => setPicking(false)} />
      )}
    </div>
  );
}
