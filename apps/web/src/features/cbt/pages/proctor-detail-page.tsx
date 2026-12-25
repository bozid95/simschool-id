import { ArrowLeft, Link2 } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';

import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/query-error';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/features/auth/use-me';
import { formatDateTime } from '@/lib/format';

import { ExamPhaseBadge } from '../components/exam-phase-badge';
import { ExamPrintMenu } from '../components/exam-print-menu';
import { ExamProctorCard } from '../components/exam-proctor-card';
import { useExam } from '../hooks';

export function Component() {
  const { examId } = useParams();
  const { data: me } = useMe();
  const perms = new Set(me?.permissions ?? []);
  const canManage = perms.has('cbt.exam.manage');
  const canReadResults = perms.has('cbt.result.read');
  const { data, error, refetch } = useExam(examId);

  if (error) return <QueryError error={error} onRetry={() => void refetch()} />;

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/cbt/proctor"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Ruang pengawas
      </Link>

      <PageHeader
        title={data?.title ?? 'Memuat...'}
        description={
          data
            ? `${data.subject} · ${formatDateTime(data.startsAt)} – ${formatDateTime(data.endsAt)} · ${data.durationMinutes} menit`
            : undefined
        }
        actions={
          data ? (
            <div className="flex flex-wrap items-center gap-2">
              <ExamPhaseBadge phase={data.phase} />
              <Button
                variant="outline"
                size="sm"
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
              {data.classrooms.length > 0 && canReadResults && me && (
                <ExamPrintMenu exam={data} school={me.school} />
              )}
            </div>
          ) : undefined
        }
      />

      {!data ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <ExamProctorCard exam={data} canManage={canManage} />
      )}
    </div>
  );
}
