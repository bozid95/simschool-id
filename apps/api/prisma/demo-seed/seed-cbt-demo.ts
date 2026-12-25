import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Prisma } from '../../src/generated/prisma/client.js';
import { buildEnglishDemoQuestions } from './cbt-demo-questions.js';
import type { DemoSeedContext } from './context.js';

const STORAGE_DIR = path.resolve(import.meta.dirname, '../../storage/cbt');

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tag = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([tag, data])), 0);
  return Buffer.concat([len, tag, data, crc]);
}

function encodePng(
  width: number,
  height: number,
  draw: (x: number, y: number) => [number, number, number],
): Buffer {
  const raw = Buffer.alloc(height * (1 + width * 3));
  let pos = 0;
  for (let y = 0; y < height; y++) {
    raw[pos++] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = draw(x, y);
      raw[pos++] = r;
      raw[pos++] = g;
      raw[pos++] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function makeNoticeBoardPng(): Buffer {
  const W = 440;
  const H = 240;
  return encodePng(W, H, (x, y) => {
    if (x < 4 || y < 4 || x >= W - 4 || y >= H - 4) return [30, 64, 175];
    if (y < 48) return [37, 99, 235]; // blue notice header
    // Clean geometric book/library icon in center
    const leftPage = x >= 150 && x <= 216 && y >= 82 && y <= 184;
    const rightPage = x >= 224 && x <= 290 && y >= 82 && y <= 184;
    const border =
      (x >= 146 && x <= 294 && (Math.abs(y - 82) <= 2 || Math.abs(y - 184) <= 2)) ||
      (y >= 82 &&
        y <= 184 &&
        (Math.abs(x - 146) <= 2 || Math.abs(x - 294) <= 2 || Math.abs(x - 220) <= 2));
    const lines =
      (leftPage || rightPage) &&
      y >= 104 &&
      y <= 168 &&
      y % 16 < 3 &&
      ((x >= 162 && x <= 204) || (x >= 236 && x <= 278));
    if (border) return [30, 58, 138];
    if (lines) return [96, 165, 250];
    if (leftPage || rightPage) return [255, 255, 255];
    return [239, 246, 255];
  });
}

function makeSignOptionPng(variant: 'stop' | 'quiet' | 'recycle' | 'parking'): Buffer {
  const W = 240;
  const H = 130;
  const theme = {
    stop: {
      bg: [254, 226, 226] as [number, number, number],
      fg: [185, 28, 28] as [number, number, number],
    },
    quiet: {
      bg: [219, 234, 254] as [number, number, number],
      fg: [29, 78, 216] as [number, number, number],
    },
    recycle: {
      bg: [220, 252, 231] as [number, number, number],
      fg: [21, 128, 61] as [number, number, number],
    },
    parking: {
      bg: [254, 243, 199] as [number, number, number],
      fg: [180, 83, 9] as [number, number, number],
    },
  }[variant];
  return encodePng(W, H, (x, y) => {
    if (x < 3 || y < 3 || x >= W - 3 || y >= H - 3) return theme.fg;
    const dx = x - W / 2;
    const dy = y - H / 2;
    const dist = Math.hypot(dx, dy);
    if (dist >= 34 && dist <= 40) return theme.fg;
    if (variant === 'stop' && Math.abs(dy) <= 6 && Math.abs(dx) <= 22) return theme.fg;
    if (variant === 'quiet' && Math.abs(dx + dy) <= 4 && dist < 34) return theme.fg;
    if (
      variant === 'recycle' &&
      Math.abs(dx) <= 18 &&
      Math.abs(dy) <= 18 &&
      (Math.abs(dx) >= 12 || Math.abs(dy) >= 12)
    ) {
      return theme.fg;
    }
    if (variant === 'parking' && Math.abs(dx + 8) <= 4 && Math.abs(dy) <= 20) return theme.fg;
    return theme.bg;
  });
}

function makeListeningWav(): Buffer {
  const sampleRate = 22050;
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25];
  const noteSec = 0.45;
  const totalSamples = Math.floor(sampleRate * noteSec * notes.length);
  const dataSize = totalSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (const freq of notes) {
    const count = Math.floor(sampleRate * noteSec);
    for (let i = 0; i < count; i++) {
      const t = i / sampleRate;
      const env = Math.min(1, i / 350) * Math.min(1, (count - i) / 700);
      const sample = Math.sin(2 * Math.PI * freq * t) * 0.32 * env;
      buf.writeInt16LE(Math.round(sample * 32767), offset);
      offset += 2;
    }
  }
  return buf;
}

export async function seedCbtDemo(ctx: DemoSeedContext): Promise<void> {
  const { prisma, schoolId, adminUserId, classrooms } = ctx;
  if (classrooms.length === 0) return;
  if ((await prisma.cbtQuestion.count({ where: { schoolId } })) > 0) return;

  await mkdir(STORAGE_DIR, { recursive: true });
  const demoStudent = ctx.students[0];
  const demoEnrollment = demoStudent
    ? await prisma.enrollment.findFirst({
        where: { schoolId, studentId: demoStudent.id, status: 'ACTIVE' },
        include: { classroom: { select: { id: true, name: true } } },
      })
    : null;
  const targetClass = demoEnrollment?.classroom ?? classrooms[0];
  const className = targetClass.name;
  const allClassroomIds = Array.from(new Set([targetClass.id, ...classrooms.map((c) => c.id)]));

  const saveMedia = async (
    kind: 'IMAGE' | 'AUDIO',
    mimeType: string,
    ext: string,
    originalName: string,
    buffer: Buffer,
  ) => {
    const storedName = `${randomUUID()}.${ext}`;
    await writeFile(path.join(STORAGE_DIR, storedName), buffer);
    return prisma.cbtMedia.create({
      data: {
        schoolId,
        kind,
        mimeType,
        size: buffer.length,
        storedName,
        originalName,
        createdById: adminUserId,
      },
    });
  };

  const mNotice = await saveMedia(
    'IMAGE',
    'image/png',
    'png',
    'library-notice.png',
    makeNoticeBoardPng(),
  );
  const mOptA = await saveMedia(
    'IMAGE',
    'image/png',
    'png',
    'sign-stop.png',
    makeSignOptionPng('stop'),
  );
  const mOptB = await saveMedia(
    'IMAGE',
    'image/png',
    'png',
    'sign-quiet.png',
    makeSignOptionPng('quiet'),
  );
  const mOptC = await saveMedia(
    'IMAGE',
    'image/png',
    'png',
    'sign-recycle.png',
    makeSignOptionPng('recycle'),
  );
  const mOptD = await saveMedia(
    'IMAGE',
    'image/png',
    'png',
    'sign-parking.png',
    makeSignOptionPng('parking'),
  );
  const mAudio = await saveMedia(
    'AUDIO',
    'audio/wav',
    'wav',
    'english-listening-demo.wav',
    makeListeningWav(),
  );

  // Folder hierarchy per class & subject
  const rootShared = await prisma.cbtFolder.create({
    data: { schoolId, name: 'UAS Ganjil', scope: 'SHARED', ownerId: adminUserId },
  });
  const classFolder = await prisma.cbtFolder.create({
    data: {
      schoolId,
      parentId: rootShared.id,
      name: `Kelas ${className}`,
      scope: 'SHARED',
      ownerId: adminUserId,
    },
  });
  const engFolder = await prisma.cbtFolder.create({
    data: {
      schoolId,
      parentId: classFolder.id,
      name: `Bahasa Inggris — ${className}`,
      scope: 'SHARED',
      ownerId: adminUserId,
    },
  });
  const privFolder = await prisma.cbtFolder.create({
    data: {
      schoolId,
      name: `Tugas Harian — Bahasa Inggris ${className}`,
      scope: 'PRIVATE',
      ownerId: adminUserId,
    },
  });

  const subject = 'Bahasa Inggris';
  const specs = buildEnglishDemoQuestions({
    noticeId: mNotice.id,
    optIds: [mOptA.id, mOptB.id, mOptC.id, mOptD.id],
    audioId: mAudio.id,
  });

  const createdQuestions = [];
  for (const s of specs) {
    const q = await prisma.cbtQuestion.create({
      data: {
        schoolId,
        folderId: engFolder.id,
        subject,
        type: s.type,
        prompt: s.prompt,
        content: s.content,
        answerKey: s.answerKey,
        points: s.points,
        isActive: true,
        createdById: adminUserId,
      },
    });
    createdQuestions.push(q);
  }

  // 1 sample private question in Ruang Kerja Saya
  await prisma.cbtQuestion.create({
    data: {
      schoolId,
      folderId: privFolder.id,
      subject,
      type: 'SINGLE',
      prompt: 'Choose the correct greeting when you meet your teacher at 8:00 AM:',
      content: { options: ['Good night', 'Good morning', 'Good evening', 'Goodbye'] },
      answerKey: { correct: 1 },
      points: 10,
      isActive: true,
      createdById: adminUserId,
    },
  });

  // Always live TODAY relative to demo reset time!
  const now = new Date();
  const startsAt = new Date(now.getTime() - 15 * 60_000);
  const endsAt = new Date(now.getTime() + 24 * 60 * 60_000);
  const examToken = 'ENG26K';

  const exam = await prisma.cbtExam.create({
    data: {
      schoolId,
      title: `Ujian Bahasa Inggris — Simulasi CBT (${className})`,
      subject,
      classroomIds: allClassroomIds,
      startsAt,
      endsAt,
      durationMinutes: 60,
      shuffleQuestions: false,
      shuffleOptions: false,
      showScore: true,
      partialCredit: true,
      requireToken: true,
      examToken,
      singleDevice: true,
      maxViolations: 3,
      status: 'PUBLISHED',
      createdById: adminUserId,
    },
  });

  await prisma.cbtExamQuestion.createMany({
    data: createdQuestions.map((q, idx) => ({
      schoolId,
      examId: exam.id,
      questionId: q.id,
      sortOrder: idx + 1,
    })),
  });

  // Seed realistic student attempts (always leave demo login student #0 fresh!)
  const peerEnrollments = await prisma.enrollment.findMany({
    where: {
      schoolId,
      classroomId: targetClass.id,
      status: 'ACTIVE',
      student: { status: 'ACTIVE' },
      ...(demoStudent ? { studentId: { not: demoStudent.id } } : {}),
    },
    include: { student: true },
    orderBy: { student: { nis: 'asc' } },
    take: 4,
  });
  const enrollments = [null, ...peerEnrollments];

  const layout: Prisma.InputJsonValue = createdQuestions.map((q) => {
    const c = (q.content ?? {}) as Record<string, unknown>;
    const item: Record<string, Prisma.InputJsonValue> = { questionId: q.id };
    if (Array.isArray(c.options)) item.optionOrder = c.options.map((_, i) => i);
    if (Array.isArray(c.responses)) item.responseOrder = c.responses.map((_, i) => i);
    return item;
  });
  const qIds = createdQuestions.map((q) => q.id);
  const [q0, q1, q2, q3, q4] = qIds;
  const qAudio = qIds[10];
  const qTf = qIds[14];
  const qMatch = qIds[18];
  const qShort = qIds[21];
  const qEssay1 = qIds[23];
  const qEssay2 = qIds[24];

  // Student #1: IN_PROGRESS (Online, 8/25 answered, 1 flagged, 1 warning)
  if (enrollments[1]) {
    await prisma.cbtAttempt.create({
      data: {
        schoolId,
        examId: exam.id,
        studentId: enrollments[1].studentId,
        startedAt: new Date(now.getTime() - 10 * 60_000),
        deadlineAt: new Date(now.getTime() + 50 * 60_000),
        lastSeenAt: now,
        layout,
        answers: {
          [q0]: 1,
          [q1]: 1,
          [q2]: 1,
          [q3]: 1,
          [q4]: 1,
          [qAudio]: [0, 2],
          [qTf]: [true, false, true, false],
          [qShort]: 'went',
        },
        flagged: [qAudio],
        violationCount: 1,
        violationLogs: [
          { type: 'TAB_SWITCH', at: new Date(now.getTime() - 3 * 60_000).toISOString() },
        ],
      },
    });
  }

  // Student #2: IN_PROGRESS & LOCKED (3 violations -> ready to test Unlock / Extend / Force Submit)
  if (enrollments[2]) {
    await prisma.cbtAttempt.create({
      data: {
        schoolId,
        examId: exam.id,
        studentId: enrollments[2].studentId,
        startedAt: new Date(now.getTime() - 18 * 60_000),
        deadlineAt: new Date(now.getTime() + 42 * 60_000),
        lastSeenAt: new Date(now.getTime() - 60_000),
        lockedAt: new Date(now.getTime() - 2 * 60_000),
        layout,
        answers: { [q0]: 1, [q1]: 0, [q2]: 1 },
        flagged: [q1],
        violationCount: 3,
        violationLogs: [
          { type: 'TAB_SWITCH', at: new Date(now.getTime() - 9 * 60_000).toISOString() },
          { type: 'TAB_SWITCH', at: new Date(now.getTime() - 5 * 60_000).toISOString() },
          { type: 'TAB_SWITCH', at: new Date(now.getTime() - 2 * 60_000).toISOString() },
        ],
      },
    });
  }

  // Student #3: SUBMITTED (gradingPending: true -> ready for Essay Grading)
  if (enrollments[3]) {
    const fullAnswers: Record<string, Prisma.InputJsonValue> = {
      [q0]: 1,
      [q1]: 1,
      [q2]: 1,
      [q3]: 1,
      [q4]: 1,
      [qAudio]: [0, 2, 3],
      [qTf]: [true, false, true, false],
      [qMatch]: [0, 1, 2, 3],
      [qShort]: 'went',
      [qEssay1]:
        'Learning English helps students communicate globally, access modern technology, and prepare for future careers.',
      [qEssay2]:
        'My favorite extracurricular is the robotics club because I enjoy building projects and collaborating with friends.',
    };
    const itemScores: Record<string, number> = {
      [q0]: 4,
      [q1]: 4,
      [q2]: 4,
      [q3]: 4,
      [q4]: 4,
      [qAudio]: 4,
      [qTf]: 4,
      [qMatch]: 4,
      [qShort]: 4,
    };
    await prisma.cbtAttempt.create({
      data: {
        schoolId,
        examId: exam.id,
        studentId: enrollments[3].studentId,
        startedAt: new Date(now.getTime() - 32 * 60_000),
        deadlineAt: new Date(now.getTime() + 28 * 60_000),
        submittedAt: new Date(now.getTime() - 6 * 60_000),
        lastSeenAt: new Date(now.getTime() - 6 * 60_000),
        layout,
        answers: fullAnswers,
        score: 76,
        correctCount: 19,
        itemScores,
        gradingPending: true,
      },
    });
  }

  // Student #4: SUBMITTED & fully graded (for Results + Item Analysis)
  if (enrollments[4]) {
    await prisma.cbtAttempt.create({
      data: {
        schoolId,
        examId: exam.id,
        studentId: enrollments[4].studentId,
        startedAt: new Date(now.getTime() - 38 * 60_000),
        deadlineAt: new Date(now.getTime() + 22 * 60_000),
        submittedAt: new Date(now.getTime() - 12 * 60_000),
        lastSeenAt: new Date(now.getTime() - 12 * 60_000),
        layout,
        answers: {
          [q0]: 0,
          [q1]: 1,
          [q2]: 1,
          [qAudio]: [0, 2],
          [qTf]: [true, false, true, true],
          [qMatch]: [0, 1, 3, 2],
          [qShort]: 'went',
          [qEssay1]:
            'English is important for studying technology and communicating internationally.',
          [qEssay2]: 'I enjoy English club because we practice speaking together every week.',
        },
        score: 84,
        correctCount: 21,
        itemScores: {
          [q0]: 0,
          [q1]: 4,
          [q2]: 4,
          [qAudio]: 3,
          [qTf]: 3,
          [qMatch]: 2,
          [qShort]: 4,
          [qEssay1]: 4,
          [qEssay2]: 4,
        },
        gradingPending: false,
      },
    });
  }
}
