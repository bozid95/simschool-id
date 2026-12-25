import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ClipboardList, FileText, IdCard, Loader2, Printer } from 'lucide-react';
import { toast } from 'sonner';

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SchoolFallback } from '@/lib/print/letterhead';

import { getResults } from '../api';
import {
  printAttendanceSheet,
  printExamMinutes,
  printParticipantCards,
  type PrintOptions,
  type PrintScope,
} from '../print-exam';
import type { ExamDetail } from '../types';

type DocKind = 'cards' | 'attendance' | 'minutes';
type ScopeMode = PrintScope['mode'];

const DOC_OPTIONS: { value: DocKind; title: string; desc: string; icon: typeof IdCard }[] = [
  {
    value: 'cards',
    title: 'Kartu Peserta Ujian',
    desc: 'Kartu identitas peserta dengan pasfoto 3×4 siswa',
    icon: IdCard,
  },
  {
    value: 'attendance',
    title: 'Daftar Hadir Peserta',
    desc: 'Tabel resmi dengan kolom tanda tangan zig-zag',
    icon: ClipboardList,
  },
  {
    value: 'minutes',
    title: 'Berita Acara Pelaksanaan',
    desc: 'Rekap hadir/tidak hadir, catatan, dan tanda tangan',
    icon: FileText,
  },
];

const SCOPE_OPTIONS: { value: ScopeMode; title: string; desc: string }[] = [
  {
    value: 'all',
    title: 'Semua peserta (gabungan)',
    desc: 'Cetak seluruh peserta dalam satu dokumen',
  },
  {
    value: 'per_class',
    title: 'Pisah per kelas',
    desc: 'Setiap kelas otomatis dicetak pada halaman tersendiri',
  },
  { value: 'single_class', title: 'Kelas tertentu', desc: 'Pilih satu kelas untuk dicetak' },
  {
    value: 'per_session',
    title: 'Per sesi / ruang',
    desc: 'Atur nama sesi, ruang, atau bagi otomatis per jumlah peserta',
  },
];

export function ExamPrintMenu({ exam, school }: { exam: ExamDetail; school: SchoolFallback }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [docKind, setDocKind] = useState<DocKind>('cards');
  const [scopeMode, setScopeMode] = useState<ScopeMode>('all');
  const [classroomName, setClassroomName] = useState(exam.classrooms[0]?.name ?? '');
  const [sessionName, setSessionName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [perSessionInput, setPerSessionInput] = useState('');
  const [includeLiveStatus, setIncludeLiveStatus] = useState(false);

  const hasClassrooms = exam.classrooms.length > 0;

  const buildScope = (): PrintScope => {
    if (scopeMode === 'per_class') return { mode: 'per_class' };
    if (scopeMode === 'single_class') {
      return {
        mode: 'single_class',
        classroomName: classroomName || exam.classrooms[0]?.name || '',
      };
    }
    if (scopeMode === 'per_session') {
      const parsed = Number.parseInt(perSessionInput, 10);
      return {
        mode: 'per_session',
        sessionName: sessionName.trim() || undefined,
        roomName: roomName.trim() || undefined,
        perSession: Number.isFinite(parsed) && parsed > 0 ? parsed : undefined,
      };
    }
    return { mode: 'all' };
  };

  const handlePrint = async () => {
    setPrinting(true);
    try {
      const results = await qc.fetchQuery({
        queryKey: ['cbt', 'results', exam.id],
        queryFn: () => getResults(exam.id),
        staleTime: 10_000,
      });
      const options: PrintOptions = {
        scope: buildScope(),
        includeLiveStatus,
      };
      if (docKind === 'cards') printParticipantCards(exam, results, school, options);
      else if (docKind === 'attendance') printAttendanceSheet(exam, results, school, options);
      else printExamMinutes(exam, results, school, options);
      setOpen(false);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPrinting(false);
    }
  };

  const singleClassDisabled = scopeMode === 'single_class' && !hasClassrooms;

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Printer className="size-4" aria-hidden="true" />
        Cetak
      </Button>
      <Dialog open={open} onOpenChange={(next) => !printing && setOpen(next)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Cetak Dokumen Ujian</DialogTitle>
            <DialogDescription>{exam.title}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-5">
            <div className="grid gap-2">
              <Label>Jenis Dokumen</Label>
              <div className="grid gap-2">
                {DOC_OPTIONS.map((item) => {
                  const Icon = item.icon;
                  const active = docKind === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setDocKind(item.value)}
                      className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-border hover:bg-muted/50'
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 size-4 shrink-0 ${
                          active ? 'text-primary' : 'text-muted-foreground'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="font-medium leading-tight">{item.title}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Cakupan / Pengelompokan</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {SCOPE_OPTIONS.map((opt) => {
                  const active = scopeMode === opt.value;
                  const disabled = opt.value === 'single_class' && !hasClassrooms;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={disabled}
                      onClick={() => setScopeMode(opt.value)}
                      className={`rounded-lg border p-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        active
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-border hover:bg-muted/50'
                      }`}
                    >
                      <div className="text-sm font-medium leading-tight">{opt.title}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>

              {scopeMode === 'single_class' && hasClassrooms && (
                <div className="mt-1 grid gap-1.5">
                  <Label htmlFor="cbt-print-classroom">Pilih Kelas</Label>
                  <Select
                    value={classroomName || exam.classrooms[0]?.name || ''}
                    onValueChange={setClassroomName}
                  >
                    <SelectTrigger id="cbt-print-classroom" className="w-full">
                      <SelectValue placeholder="Pilih kelas" />
                    </SelectTrigger>
                    <SelectContent>
                      {exam.classrooms.map((c) => (
                        <SelectItem key={c.id} value={c.name}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {scopeMode === 'per_session' && (
                <div className="mt-1 grid gap-3 rounded-lg border bg-muted/30 p-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label htmlFor="cbt-print-session">Nama Sesi (opsional)</Label>
                      <Input
                        id="cbt-print-session"
                        value={sessionName}
                        onChange={(e) => setSessionName(e.target.value)}
                        placeholder="Mis. Sesi 1"
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="cbt-print-room">Nama Ruang (opsional)</Label>
                      <Input
                        id="cbt-print-room"
                        value={roomName}
                        onChange={(e) => setRoomName(e.target.value)}
                        placeholder="Mis. Lab Komputer 1"
                      />
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="cbt-print-per-session">
                      Jumlah peserta per sesi (opsional)
                    </Label>
                    <Input
                      id="cbt-print-per-session"
                      type="number"
                      min={1}
                      value={perSessionInput}
                      onChange={(e) => setPerSessionInput(e.target.value)}
                      placeholder="Mis. 20 atau 36 (kosongkan untuk 1 sesi)"
                    />
                    <p className="text-xs text-muted-foreground">
                      Jika diisi, peserta otomatis dibagi ke Sesi 1, Sesi 2, dst. pada halaman baru.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {docKind === 'attendance' && (
              <div className="flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3">
                <Checkbox
                  id="cbt-print-live-status"
                  checked={includeLiveStatus}
                  onCheckedChange={(checked) => setIncludeLiveStatus(checked === true)}
                  className="mt-0.5"
                />
                <div className="grid gap-0.5">
                  <Label htmlFor="cbt-print-live-status" className="cursor-pointer">
                    Tampilkan status/waktu login saat ini
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Jika tidak dicentang, kolom kehadiran dikosongkan untuk diisi manual sebelum
                    ujian.
                  </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={printing}>
              Batal
            </Button>
            <Button onClick={() => void handlePrint()} disabled={printing || singleClassDisabled}>
              {printing ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Printer className="size-4" aria-hidden="true" />
              )}
              {printing ? 'Menyiapkan...' : 'Cetak Dokumen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
