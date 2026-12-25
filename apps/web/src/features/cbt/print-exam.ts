import { getAppTimeZone } from '@/lib/format';
import {
  currentLetterhead,
  docHeaderHtml,
  principalSignature,
  signaturesHtml,
  type SchoolFallback,
} from '@/lib/print/letterhead';
import { escapeHtml, openPrintDocument } from '@/lib/print/print-document';

import type { ExamDetail, ExamResults } from './types';

export type PrintScope =
  | { mode: 'all' }
  | { mode: 'per_class' }
  | { mode: 'single_class'; classroomName: string }
  | { mode: 'per_session'; sessionName?: string; roomName?: string; perSession?: number };

export type PrintOptions = {
  scope?: PrintScope;
  includeLiveStatus?: boolean;
};

export type ExamResultRow = ExamResults['rows'][number];

export type PrintGroup = {
  label: string;
  subtitle?: string;
  rows: ExamResultRow[];
  startNumber: number;
};

const TZ_LABEL: Record<string, string> = {
  'Asia/Jakarta': 'WIB',
  'Asia/Makassar': 'WITA',
  'Asia/Jayapura': 'WIT',
};

const fullDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', {
    dateStyle: 'full',
    timeZone: getAppTimeZone(),
  } as Intl.DateTimeFormatOptions);
const time = (iso: string) => {
  const tz = getAppTimeZone();
  const formatted = new Date(iso).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: tz,
  });
  const zone = TZ_LABEL[tz];
  return zone ? `${formatted} ${zone}` : formatted;
};
const schedule = (e: ExamDetail) =>
  `${fullDate(e.startsAt)}, ${time(e.startsAt)} – ${time(e.endsAt)}`;

function sessionLabelFor(base: string, index: number, total: number): string {
  if (!base) return `Sesi ${index + 1}`;
  if (total === 1) return base;
  const match = /^(.*?)(\d+)$/.exec(base);
  if (match) return `${match[1]}${Number(match[2]) + index}`;
  return `${base} - Sesi ${index + 1}`;
}

export function buildPrintGroups(
  rows: ExamResultRow[],
  scope: PrintScope = { mode: 'all' },
): PrintGroup[] {
  if (scope.mode === 'all') {
    return [{ label: 'Semua Peserta', rows, startNumber: 1 }];
  }

  if (scope.mode === 'single_class') {
    const target = scope.classroomName.trim();
    const filtered = rows.filter((r) => (r.classroom ?? '').trim() === target);
    return [
      { label: target ? `Kelas ${target}` : 'Kelas Terpilih', rows: filtered, startNumber: 1 },
    ];
  }

  if (scope.mode === 'per_class') {
    const map = new Map<string, ExamResultRow[]>();
    for (const row of rows) {
      const key = row.classroom?.trim() || 'Tanpa Kelas';
      const list = map.get(key);
      if (list) list.push(row);
      else map.set(key, [row]);
    }
    const keys = [...map.keys()].sort((a, b) => a.localeCompare(b, 'id', { numeric: true }));
    if (keys.length === 0) return [{ label: 'Semua Peserta', rows: [], startNumber: 1 }];
    let offset = 1;
    return keys.map((key) => {
      const groupRows = map.get(key) ?? [];
      const group: PrintGroup = {
        label: key === 'Tanpa Kelas' ? key : `Kelas ${key}`,
        rows: groupRows,
        startNumber: offset,
      };
      offset += groupRows.length;
      return group;
    });
  }

  const sessionName = scope.sessionName?.trim() ?? '';
  const roomName = scope.roomName?.trim() ?? '';
  const size = scope.perSession && scope.perSession > 0 ? Math.floor(scope.perSession) : 0;

  if (!size || rows.length === 0) {
    return [
      {
        label: sessionName || (roomName ? roomName : 'Sesi 1'),
        subtitle: sessionName && roomName ? roomName : undefined,
        rows,
        startNumber: 1,
      },
    ];
  }

  const totalChunks = Math.ceil(rows.length / size);
  const groups: PrintGroup[] = [];
  for (let i = 0; i < totalChunks; i += 1) {
    const start = i * size;
    groups.push({
      label: sessionLabelFor(sessionName, i, totalChunks),
      subtitle: roomName || undefined,
      rows: rows.slice(start, start + size),
      startNumber: start + 1,
    });
  }
  return groups;
}

const PAGE_BREAK = '<div class="page-break" style="page-break-after: always;"></div>';

const CARD_CSS = `<style>
  .cards-banner { font-size: 11.5px; font-weight: 700; color: #334155; margin-bottom: 8px; padding-bottom: 4px; border-bottom: 1px solid #cbd5e1; }
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .card { border: 1.5px solid #1e293b; border-radius: 6px; padding: 10px 12px; break-inside: avoid; page-break-inside: avoid; font-size: 11.5px; background: #fff; }
  .card-head { display: flex; align-items: center; gap: 8px; border-bottom: 1.5px solid #1e293b; padding-bottom: 6px; margin-bottom: 8px; }
  .card-head img { width: 32px; height: 32px; object-fit: contain; flex-shrink: 0; }
  .card-school { font-weight: 700; font-size: 12px; line-height: 1.2; }
  .card-title { font-size: 10.5px; letter-spacing: .5px; color: #334155; }
  .card-body { display: flex; gap: 10px; align-items: flex-start; }
  .card-photo { width: 54px; height: 72px; border-radius: 4px; border: 1px solid #cbd5e1; object-fit: cover; object-position: top; flex-shrink: 0; display: block; }
  .card-photo-empty { width: 54px; height: 72px; border-radius: 4px; border: 1px dashed #94a3b8; background: #f8fafc; color: #64748b; font-size: 10px; display: flex; align-items: center; justify-content: center; text-align: center; flex-shrink: 0; line-height: 1.25; }
  .card-info { flex: 1; min-width: 0; }
  .card table { width: 100%; border-collapse: collapse; margin: 0; }
  .card tr { border-bottom: 0 !important; background: transparent !important; }
  .card td { border: 0 !important; padding: 1.5px 0 !important; vertical-align: top; font-size: 11px; line-height: 1.3; }
  .card td:first-child { width: 66px; color: #475569; white-space: nowrap; }
  .card-foot { margin-top: 7px; padding-top: 5px; border-top: 1px dashed #cbd5e1; font-size: 10px; color: #475569; display: flex; justify-content: space-between; gap: 6px; }
</style>`;

function renderPhoto(row: ExamResultRow): string {
  const photoUrl = (row.student as { photoUrl?: string | null }).photoUrl;
  if (photoUrl) {
    return `<img class="card-photo" src="${escapeHtml(photoUrl)}" alt="" />`;
  }
  return '<div class="card-photo-empty">Foto<br/>3×4</div>';
}

export function printParticipantCards(
  exam: ExamDetail,
  results: ExamResults,
  school: SchoolFallback,
  options?: PrintOptions,
): void {
  const lh = currentLetterhead(school);
  const logo = lh.leftLogoUrl ? `<img src="${escapeHtml(lh.leftLogoUrl)}" alt="" />` : '';
  const scope = options?.scope ?? { mode: 'all' };
  const groups = buildPrintGroups(results.rows, scope);
  const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/ujian` : '/ujian';
  const showSessionRow = scope.mode === 'per_session';

  const pages = groups
    .map((group) => {
      const sessionText = [group.label, group.subtitle].filter(Boolean).join(' · ');
      const banner =
        groups.length > 1 || scope.mode !== 'all'
          ? `<div class="cards-banner">${escapeHtml(sessionText)} (${group.rows.length} peserta)</div>`
          : '';
      const cards = group.rows
        .map((r, i) => {
          const num = String(group.startNumber + i).padStart(3, '0');
          const sessionTr = showSessionRow
            ? `<tr><td>Sesi / Ruang</td><td>: ${escapeHtml(sessionText)}</td></tr>`
            : '';
          return `<div class="card">
            <div class="card-head">${logo}<div>
              <div class="card-school">${escapeHtml(lh.schoolName)}</div>
              <div class="card-title">KARTU PESERTA UJIAN</div></div></div>
            <div class="card-body">
              ${renderPhoto(r)}
              <div class="card-info">
                <table><tbody>
                  <tr><td>No. Peserta</td><td>: <strong>${num}</strong></td></tr>
                  <tr><td>Nama</td><td>: <strong>${escapeHtml(r.student.name)}</strong></td></tr>
                  <tr><td>NIS</td><td>: ${escapeHtml(r.student.nis)}</td></tr>
                  <tr><td>Kelas</td><td>: ${escapeHtml(r.classroom ?? '-')}</td></tr>
                  ${sessionTr}
                  <tr><td>Ujian</td><td>: ${escapeHtml(exam.title)} (${escapeHtml(exam.subject)})</td></tr>
                  <tr><td>Jadwal</td><td>: ${escapeHtml(schedule(exam))}</td></tr>
                  <tr><td>Durasi</td><td>: ${exam.durationMinutes} menit</td></tr>
                </tbody></table>
              </div>
            </div>
            <div class="card-foot">
              <span>Portal: ${escapeHtml(portalUrl)}</span>
              <span>Login: NIS &amp; sandi</span>
            </div>
          </div>`;
        })
        .join('');
      return `${banner}<div class="cards">${cards || '<p>Belum ada peserta.</p>'}</div>`;
    })
    .join(PAGE_BREAK);

  openPrintDocument(`Kartu Peserta ${exam.title}`, `${CARD_CSS}${pages}`, 'statement');
}

const ATTENDANCE_CSS = `<style>
  .att-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 20px; margin-bottom: 12px; font-size: 11.5px; }
  .att-meta-row { display: flex; gap: 6px; }
  .att-meta-label { width: 116px; color: #475569; flex-shrink: 0; }
  .att-meta-val { font-weight: 600; }
  .att-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  .att-table th, .att-table td { border: 1px solid #334155 !important; padding: 4px 7px !important; font-size: 11.5px; }
  .att-table thead th { background: #f1f5f9 !important; text-align: center; font-weight: 700; }
  .att-table tbody tr { background: #fff !important; }
  .att-table tbody td { height: 27px; vertical-align: middle; }
  .att-center { text-align: center; }
  .att-sign { width: 184px; padding: 3px 6px !important; }
  .att-sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px; color: #334155; }
  .att-sign-cell { white-space: nowrap; }
  .att-summary { border: 1px solid #334155; background: #f8fafc; padding: 7px 12px; font-size: 11.5px; margin-bottom: 8px; }
</style>`;

function renderZigZagCell(rowNo: number): string {
  const isOdd = rowNo % 2 === 1;
  const left = isOdd ? `${rowNo}. ..............` : '';
  const right = isOdd ? '' : `${rowNo}. ..............`;
  return `<td class="att-sign"><div class="att-sign-grid"><span class="att-sign-cell">${left}</span><span class="att-sign-cell">${right}</span></div></td>`;
}

function renderLoginStatus(row: ExamResultRow): string {
  if (row.startedAt) return escapeHtml(time(row.startedAt));
  if (row.status === 'SUBMITTED') return 'Selesai';
  if (row.status === 'IN_PROGRESS') return 'Mengerjakan';
  return 'Belum masuk';
}

export function printAttendanceSheet(
  exam: ExamDetail,
  results: ExamResults,
  school: SchoolFallback,
  options?: PrintOptions,
): void {
  const lh = currentLetterhead(school);
  const scope = options?.scope ?? { mode: 'all' };
  const includeLiveStatus = options?.includeLiveStatus ?? false;
  const groups = buildPrintGroups(results.rows, scope);

  const pages = groups
    .map((group) => {
      const groupTitle =
        scope.mode === 'all'
          ? exam.classrooms.map((c) => c.name).join(', ') || 'Semua Peserta'
          : [group.label, group.subtitle].filter(Boolean).join(' · ');

      const statusHead = includeLiveStatus ? '<th style="width:96px;">Waktu Login</th>' : '';
      const colSpan = includeLiveStatus ? 7 : 6;

      const bodyRows = group.rows
        .map((r, i) => {
          const rowNo = i + 1;
          const num = String(group.startNumber + i).padStart(3, '0');
          const statusTd = includeLiveStatus
            ? `<td class="att-center">${renderLoginStatus(r)}</td>`
            : '';
          return `<tr>
            <td class="att-center">${rowNo}</td>
            <td class="att-center">${num}</td>
            <td>${escapeHtml(r.student.nis)}</td>
            <td>${escapeHtml(r.student.name)}</td>
            <td class="att-center">${escapeHtml(r.classroom ?? '-')}</td>
            ${statusTd}
            ${renderZigZagCell(rowNo)}
          </tr>`;
        })
        .join('');

      const present = group.rows.filter((r) => r.status !== 'NOT_STARTED').length;
      const absent = group.rows.length - present;
      const summaryHtml = includeLiveStatus
        ? `Jumlah Peserta Terdaftar: <strong>${group.rows.length}</strong> &nbsp;|&nbsp; Hadir: <strong>${present}</strong> &nbsp;|&nbsp; Tidak Hadir: <strong>${absent}</strong>`
        : `Jumlah Peserta Terdaftar: <strong>${group.rows.length}</strong> &nbsp;|&nbsp; Hadir: ............ &nbsp;|&nbsp; Tidak Hadir: ............`;

      return `
        ${docHeaderHtml(lh, 'DAFTAR HADIR PESERTA UJIAN', exam.title)}
        <div class="att-meta">
          <div class="att-meta-row"><span class="att-meta-label">Mata Pelajaran</span><span class="att-meta-val">: ${escapeHtml(exam.subject)}</span></div>
          <div class="att-meta-row"><span class="att-meta-label">Hari / Tanggal</span><span class="att-meta-val">: ${escapeHtml(fullDate(exam.startsAt))}</span></div>
          <div class="att-meta-row"><span class="att-meta-label">Kelas / Sesi</span><span class="att-meta-val">: ${escapeHtml(groupTitle)}</span></div>
          <div class="att-meta-row"><span class="att-meta-label">Waktu</span><span class="att-meta-val">: ${escapeHtml(time(exam.startsAt))} – ${escapeHtml(time(exam.endsAt))} (${exam.durationMinutes} menit)</span></div>
          <div class="att-meta-row"><span class="att-meta-label">Jumlah Peserta</span><span class="att-meta-val">: ${group.rows.length} siswa</span></div>
        </div>
        <table class="att-table">
          <thead>
            <tr>
              <th style="width:34px;">No</th>
              <th style="width:76px;">No. Peserta</th>
              <th style="width:86px;">NIS</th>
              <th>Nama Peserta</th>
              <th style="width:76px;">Kelas</th>
              ${statusHead}
              <th>Tanda Tangan</th>
            </tr>
          </thead>
          <tbody>
            ${bodyRows || `<tr><td colspan="${colSpan}" class="att-center">Belum ada peserta.</td></tr>`}
          </tbody>
        </table>
        <div class="att-summary">${summaryHtml}</div>
        ${signaturesHtml(lh, [{ caption: ['Proktor,'] }, { caption: ['Pengawas,'], dated: true }])}`;
    })
    .join(PAGE_BREAK);

  openPrintDocument(`Daftar Hadir ${exam.title}`, `${ATTENDANCE_CSS}${pages}`, 'statement');
}

export function printExamMinutes(
  exam: ExamDetail,
  results: ExamResults,
  school: SchoolFallback,
  options?: PrintOptions,
): void {
  const lh = currentLetterhead(school);
  const scope = options?.scope ?? { mode: 'all' };
  const groups = buildPrintGroups(results.rows, scope);

  const pages = groups
    .map((group) => {
      const absent = group.rows.filter((r) => r.status === 'NOT_STARTED');
      const present = group.rows.length - absent.length;
      const absentRows = absent
        .map(
          (r, i) =>
            `<tr><td class="num">${i + 1}</td><td>${escapeHtml(r.student.name)}</td><td>${escapeHtml(r.student.nis)}</td><td>${escapeHtml(r.classroom ?? '-')}</td></tr>`,
        )
        .join('');
      const groupLabel =
        scope.mode === 'all' ? exam.classrooms.map((c) => c.name).join(', ') || '-' : group.label;
      const roomRow = group.subtitle
        ? `<tr><td>Ruang</td><td>${escapeHtml(group.subtitle)}</td></tr>`
        : '';

      return `
        ${docHeaderHtml(lh, 'BERITA ACARA PELAKSANAAN UJIAN', exam.title)}
        <p>Pada hari ini, ${escapeHtml(fullDate(exam.startsAt))}, telah dilaksanakan ujian berbasis komputer dengan rincian:</p>
        <table style="max-width:520px;"><tbody>
          <tr><td>Mata pelajaran</td><td>${escapeHtml(exam.subject)}</td></tr>
          <tr><td>Waktu</td><td>${escapeHtml(time(exam.startsAt))} – ${escapeHtml(time(exam.endsAt))} (durasi ${exam.durationMinutes} menit)</td></tr>
          <tr><td>${scope.mode === 'per_session' ? 'Sesi' : 'Kelas'}</td><td>${escapeHtml(groupLabel)}</td></tr>
          ${roomRow}
          <tr><td>Jumlah soal</td><td>${exam.questions.length}</td></tr>
          <tr><td>Peserta terdaftar</td><td class="num">${group.rows.length}</td></tr>
          <tr><td>Hadir / mengerjakan</td><td class="num">${present}</td></tr>
          <tr><td>Tidak hadir</td><td class="num">${absent.length}</td></tr>
        </tbody></table>
        <p><strong>Peserta tidak hadir:</strong></p>
        <table><thead><tr><th class="num">No</th><th>Nama</th><th>NIS</th><th>Kelas</th></tr></thead>
          <tbody>${absentRows || '<tr><td colspan="4" style="text-align:center;">Nihil</td></tr>'}</tbody></table>
        <p><strong>Catatan selama pelaksanaan:</strong></p>
        <div style="border:1px solid #999; min-height:70px; margin-bottom:12px;"></div>
        <p>Berita acara ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>
        ${signaturesHtml(lh, [{ caption: ['Proktor,'] }, { caption: ['Pengawas,'], dated: true }])}
        ${signaturesHtml(lh, [principalSignature(lh)])}`;
    })
    .join(PAGE_BREAK);

  openPrintDocument(`Berita Acara ${exam.title}`, pages, 'statement');
}
