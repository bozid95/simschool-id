import { ArrowLeft, BarChart3, FileSpreadsheet, PenLine } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { QueryError } from '@/components/query-error';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMe } from '@/features/auth/use-me';
import { useUrlState } from '@/hooks/use-url-state';
import { formatDateTime } from '@/lib/format';

import { ExamPhaseBadge } from '../components/exam-phase-badge';
import { ExamResultsCard } from '../components/exam-results-card';
import { ItemAnalysisCard } from '../components/item-analysis-card';
import { useExam } from '../hooks';

const TABS = ['results', 'analysis'] as const;

export function Component() {
  const { examId } = useParams();
  const { data: me } = useMe();
  const perms = new Set(me?.permissions ?? []);
  const canManage = perms.has('cbt.exam.manage');
  const canGrade = perms.has('cbt.result.grade');
  const { data, error, refetch } = useExam(examId);
  const [tab, setTab] = useUrlState('tab', 'results', TABS);

  if (error) return <QueryError error={error} onRetry={() => void refetch()} />;
  const hasEssay = !!data?.questions.some((q) => q.type === 'ESSAY');

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/cbt/grading"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Koreksi & nilai
      </Link>

      <PageHeader
        title={data?.title ?? 'Memuat...'}
        description={data ? `${data.subject} · ${formatDateTime(data.startsAt)}` : undefined}
        actions={
          data ? (
            <div className="flex flex-wrap items-center gap-2">
              <ExamPhaseBadge phase={data.phase} />
              {canGrade && hasEssay && (
                <Button asChild>
                  <Link to={`/cbt/grading/${data.id}/essay`}>
                    <PenLine className="size-4" aria-hidden="true" />
                    Koreksi Uraian
                  </Link>
                </Button>
              )}
            </div>
          ) : undefined
        }
      />

      {!data ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as (typeof TABS)[number])}
          className="gap-4"
        >
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 sm:w-fit">
            <TabsTrigger value="results" className="gap-1.5">
              <FileSpreadsheet className="size-4" aria-hidden="true" />
              Hasil & Nilai
            </TabsTrigger>
            <TabsTrigger value="analysis" className="gap-1.5">
              <BarChart3 className="size-4" aria-hidden="true" />
              Analisis Butir
            </TabsTrigger>
          </TabsList>

          <TabsContent value="results">
            <ExamResultsCard
              examId={data.id}
              live={data.phase === 'OPEN'}
              canExport={perms.has('cbt.result.export')}
              canReset={canManage}
            />
          </TabsContent>

          <TabsContent value="analysis">
            {data.attemptCount > 0 ? (
              <ItemAnalysisCard examId={data.id} />
            ) : (
              <p className="rounded-xl border bg-card py-10 text-center text-sm text-muted-foreground">
                Analisis butir soal tersedia setelah ada peserta yang mengerjakan ujian.
              </p>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
