import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { setAppTimeZone } from '@/lib/format';
import { applySchoolTheme } from '@/lib/theme';

import { getPortalMe, portalKeys } from '../api';
import { LiveRunner } from '../components/exam-live-runner';
import { PreExamView, ResultView } from '../components/exam-take-views';
import { PortalError, PortalLoading } from '../components/portal-query-state';
import { clearExamDraft, readExamDraft } from '../exam-answers';
import { getAttempt, getPortalExams } from '../portal-modules-api';

function ExamTakeContent({
  examId,
  listPath,
  studentId,
}: {
  examId: string;
  listPath: string;
  studentId: string;
}) {
  const qc = useQueryClient();
  const attemptQ = useQuery({
    queryKey: ['portal', 'attempt', examId],
    queryFn: () => getAttempt(examId),
    refetchOnWindowFocus: false,
    retry: false,
  });
  const examsQ = useQuery({
    queryKey: ['portal', 'exams'],
    queryFn: getPortalExams,
    enabled: attemptQ.isError,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (attemptQ.data?.submittedAt) {
      clearExamDraft(examId, studentId);
    }
  }, [attemptQ.data?.submittedAt, examId, studentId]);

  if (attemptQ.isLoading)
    return (
      <div className="mx-auto max-w-2xl p-6">
        <PortalLoading />
      </div>
    );
  if (attemptQ.data) {
    if (attemptQ.data.submittedAt)
      return <ResultView attempt={attemptQ.data} listPath={listPath} />;
    return (
      <LiveRunner
        key={attemptQ.data.startedAt}
        attempt={attemptQ.data}
        examId={examId}
        studentId={studentId}
        initialDraft={readExamDraft(examId, attemptQ.data.startedAt, studentId)}
        onReloadStatus={() => void attemptQ.refetch()}
      />
    );
  }
  if (examsQ.isLoading)
    return (
      <div className="mx-auto max-w-2xl p-6">
        <PortalLoading />
      </div>
    );

  const summary = examsQ.data?.find((e) => e.id === examId);
  if (summary && summary.phase === 'OPEN' && summary.attempt?.status !== 'SUBMITTED') {
    return (
      <PreExamView
        exam={summary}
        listPath={listPath}
        onStarted={(attempt) => {
          qc.setQueryData(['portal', 'attempt', examId], attempt);
          void qc.invalidateQueries({ queryKey: ['portal', 'exams'] });
        }}
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 p-6">
      <PortalError error={attemptQ.error} fallback="Ujian tidak ditemukan atau belum dibuka." />
      <Button asChild variant="outline">
        <Link to={listPath}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke Daftar Ujian
        </Link>
      </Button>
    </div>
  );
}

export function Component() {
  const { examId = '' } = useParams();
  const { pathname } = useLocation();
  const isCbtMode = pathname.startsWith('/ujian/');
  const listPath = isCbtMode ? '/ujian/daftar' : '/portal/exams';
  const meQ = useQuery({ queryKey: portalKeys.me, queryFn: getPortalMe, retry: false });

  useEffect(() => {
    if (meQ.data) {
      applySchoolTheme(meQ.data.school.primaryColor, meQ.data.school.accentColor);
      setAppTimeZone(meQ.data.school.timezone);
    }
  }, [meQ.data]);

  if (meQ.isLoading) {
    return (
      <div className="flex min-h-dvh flex-col gap-4 bg-muted/30 p-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }
  if (meQ.isError || !meQ.data) {
    return (
      <Navigate
        to={isCbtMode ? `/ujian?next=${encodeURIComponent(pathname)}` : '/portal/login'}
        replace
        state={{ from: pathname }}
      />
    );
  }
  if (meQ.data.mustChangePassword) return <Navigate to="/portal/change-password" replace />;
  if (meQ.data.alumni) return <Navigate to="/portal/alumni" replace />;
  if (!meQ.data.modules.includes('cbt'))
    return <Navigate to={isCbtMode ? '/ujian/daftar' : '/portal'} replace />;
  return (
    <ExamTakeContent examId={examId} listPath={listPath} studentId={meQ.data.student.id} />
  );
}
