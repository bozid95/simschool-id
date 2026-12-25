import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, KeyRound, MonitorCheck } from 'lucide-react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDateTime } from '@/lib/format';

import { PortalError, PortalLoading } from '../components/portal-query-state';
import { PortalEmpty, PortalPageHeader } from '../components/portal-ui';
import { getPortalExams, type PortalExam } from '../portal-modules-api';
import { softCard } from '../styles';

function ExamItem({ exam }: { exam: PortalExam }) {
  const navigate = useNavigate();
  const a = exam.attempt;
  const isActive = exam.phase === 'OPEN' && a?.status !== 'SUBMITTED';
  const isInProgress = a?.status === 'IN_PROGRESS';

  return (
    <Card
      size="sm"
      className={`${softCard} gap-3 p-4${isActive ? ' border border-emerald-500/35' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {exam.subject}
            </span>
            {isActive && (
              <span
                className={
                  isInProgress
                    ? 'inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-2xs font-medium text-amber-800'
                    : 'inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-2xs font-medium text-emerald-700'
                }
              >
                {isInProgress ? 'Sedang Dikerjakan' : 'Siap Dimulai'}
              </span>
            )}
          </div>
          <div className="font-semibold">{exam.title}</div>
          <div className="text-xs text-muted-foreground">
            {exam.questionCount} soal · {exam.durationMinutes} menit
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {exam.requireToken && a?.status !== 'SUBMITTED' && !isInProgress && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-2xs font-medium text-amber-800">
              <KeyRound className="size-3" aria-hidden="true" />
              Token
            </span>
          )}
          {a?.status === 'SUBMITTED' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-2xs font-medium text-emerald-700">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              Selesai
            </span>
          )}
        </div>
      </div>
      <div className="grid gap-1 rounded-xl bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            Mulai
          </span>
          <span className="font-medium text-foreground tabular-nums">
            {formatDateTime(exam.startsAt)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            Selesai
          </span>
          <span className="font-medium text-foreground tabular-nums">
            {formatDateTime(exam.endsAt)}
          </span>
        </div>
      </div>
      {a?.status === 'SUBMITTED' ? (
        <div className="rounded-xl bg-muted/50 px-3 py-2 text-sm">
          {a.score !== null ? (
            <>
              Nilai <span className="text-lg font-semibold tabular-nums">{a.score}</span>
              {a.correctCount !== null && (
                <span className="text-muted-foreground"> · {a.correctCount} benar</span>
              )}
            </>
          ) : a.gradingPending ? (
            'Jawaban sudah dikumpulkan. Nilai keluar setelah soal uraian dikoreksi guru.'
          ) : (
            'Jawaban sudah dikumpulkan. Nilai diumumkan oleh guru.'
          )}
        </div>
      ) : isInProgress ? (
        <Button onClick={() => void navigate(`/portal/exams/${exam.id}`)}>Lanjutkan Ujian</Button>
      ) : exam.phase === 'OPEN' ? (
        <Button onClick={() => void navigate(`/portal/exams/${exam.id}`)}>Mulai Ujian</Button>
      ) : exam.phase === 'CLOSED' ? (
        <p className="text-sm text-muted-foreground">
          Ujian sudah ditutup. Kamu tidak mengerjakan.
        </p>
      ) : null}
    </Card>
  );
}

export function Component() {
  const q = useQuery({ queryKey: ['portal', 'exams'], queryFn: getPortalExams });
  if (q.isLoading) return <PortalLoading />;
  if (q.error || !q.data) return <PortalError error={q.error} fallback="Gagal memuat data" />;

  const sections = [
    {
      key: 'active',
      title: 'Sedang Berlangsung (Siap Dikerjakan)',
      items: q.data.filter((e) => e.phase === 'OPEN' && e.attempt?.status !== 'SUBMITTED'),
    },
    {
      key: 'upcoming',
      title: 'Akan Datang',
      items: q.data.filter((e) => e.phase === 'UPCOMING' && e.attempt?.status !== 'SUBMITTED'),
    },
    {
      key: 'done',
      title: 'Sudah Selesai / Ditutup',
      items: q.data.filter((e) => e.attempt?.status === 'SUBMITTED' || e.phase === 'CLOSED'),
    },
  ].filter((section) => section.items.length > 0);

  return (
    <div className="flex flex-col gap-6">
      <PortalPageHeader
        title="Ujian Online"
        description="Ujian yang dijadwalkan untuk kelasmu. Pastikan koneksi stabil sebelum mulai."
        backTo="/portal"
      />
      {sections.length === 0 ? (
        <PortalEmpty
          icon={MonitorCheck}
          title="Belum ada ujian"
          description="Ujian dari guru akan muncul di sini sesuai jadwal."
        />
      ) : (
        sections.map((section) => (
          <section key={section.key} className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
              <span className="text-xs text-muted-foreground">{section.items.length} ujian</span>
            </div>
            <div className="flex flex-col gap-3">
              {section.items.map((e) => (
                <ExamItem key={e.id} exam={e} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
