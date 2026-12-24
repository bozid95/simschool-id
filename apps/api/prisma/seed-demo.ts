import { randomUUID } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { assertSeedTarget } from '../src/bootstrap/seed-guard.js';
import { env } from '../src/config/env.js';
import { PrismaClient, type Prisma } from '../src/generated/prisma/client.js';
import { seedAcademicExtra } from './demo-seed/seed-academic-extra.js';
import { seedCommunityExtra } from './demo-seed/seed-community-extra.js';
import { seedSecondDemoSchool } from './demo-seed/seed-second-school.js';
import { seedThirdDemoSchool } from './demo-seed/seed-third-school.js';
import { seedServicesExtra } from './demo-seed/seed-services-extra.js';
import { DEFAULT_OFFICIAL_PARTNERS } from '../src/modules/blog/website/website-starter-partner-logos.js';

async function bumpSequences(
  tx: Prisma.TransactionClient,
  schoolId: string,
  invoiceNumbers: string[],
  receiptNumbers: string[],
): Promise<void> {
  const highest = new Map<string, { key: string; period: string; value: number }>();
  const note = (key: string, period: string, value: number) => {
    const id = `${key}|${period}`;
    if ((highest.get(id)?.value ?? 0) < value) highest.set(id, { key, period, value });
  };
  for (const n of invoiceNumbers) {
    const m = /^INV\/(\d{4})\/(\d{2})\/(\d+)$/.exec(n);
    if (!m) throw new Error(`Nomor invoice demo tidak sesuai format bawaan: ${n}`);
    note('invoice', `${m[1]}-${m[2]}`, Number(m[3]));
  }
  for (const n of receiptNumbers) {
    const m = /^KW\/(\d{4})\/(\d+)$/.exec(n);
    if (!m) throw new Error(`Nomor kwitansi demo tidak sesuai format bawaan: ${n}`);
    note('receipt', m[1], Number(m[2]));
  }
  for (const { key, period, value } of highest.values()) {
    await tx.$executeRaw`
      INSERT INTO number_sequences (id, school_id, key, period, last_value, created_at, updated_at)
      VALUES (${randomUUID()}::uuid, ${schoolId}::uuid, ${key}, ${period}, ${value}, NOW(), NOW())
      ON CONFLICT (school_id, key, period)
      DO UPDATE SET last_value = GREATEST(number_sequences.last_value, EXCLUDED.last_value),
                    updated_at = NOW()`;
  }
}

const SCHOOL_NAME = 'SMK Contoh';
const YEAR = { name: '2026/2027', start: '2026-07-13', end: '2027-06-30' };
const ENROLL_START = '2026-07-13';

const TERMS = [
  { name: 'Ganjil', start: '2026-07-13', end: '2026-12-19' },
  { name: 'Genap', start: '2027-01-04', end: '2027-06-30' },
];
const GRADES = [
  { name: 'X', order: 1, birthYear: 2010 },
  { name: 'XI', order: 2, birthYear: 2009 },
  { name: 'XII', order: 3, birthYear: 2008 },
];
const MAJORS = [
  { code: 'TKJ', name: 'Teknik Komputer dan Jaringan' },
  { code: 'AKL', name: 'Akuntansi dan Keuangan Lembaga' },
];
const EXTRA_MAJORS = [
  { code: 'RPL', name: 'Rekayasa Perangkat Lunak' },
  { code: 'DKV', name: 'Desain Komunikasi Visual' },
];

const DEMO_TEACHERS: {
  nip: string;
  nuptk: string;
  name: string;
  gender: 'MALE' | 'FEMALE';
  phone: string;
  email: string;
  employmentType: string;
  subjectSpecialty: string;
}[] = [
  {
    nip: '198501122010011001',
    nuptk: '3444763664110012',
    name: 'Drs. Hendra Wijaya, M.Pd.',
    gender: 'MALE',
    phone: '081234560101',
    email: 'hendra.wijaya@smkcontoh.sch.id',
    employmentType: 'PNS',
    subjectSpecialty: 'Teknik Komputer dan Jaringan',
  },
  {
    nip: '198703242012012002',
    nuptk: '5656765666210023',
    name: 'Sri Rahayu, S.Pd.',
    gender: 'FEMALE',
    phone: '081234560102',
    email: 'sri.rahayu@smkcontoh.sch.id',
    employmentType: 'PNS',
    subjectSpecialty: 'Akuntansi Keuangan',
  },
  {
    nip: '198906152014021003',
    nuptk: '7947767668110034',
    name: 'Budi Santoso, S.Kom.',
    gender: 'MALE',
    phone: '081234560103',
    email: 'budi.santoso@smkcontoh.sch.id',
    employmentType: 'PPPK',
    subjectSpecialty: 'Administrasi Infrastruktur Jaringan',
  },
  {
    nip: '199008192015032004',
    nuptk: '1151768669210045',
    name: 'Dewi Lestari, S.E., M.Ak.',
    gender: 'FEMALE',
    phone: '081234560104',
    email: 'dewi.lestari@smkcontoh.sch.id',
    employmentType: 'PPPK',
    subjectSpecialty: 'Komputer Akuntansi',
  },
  {
    nip: '198811052014011005',
    nuptk: '4437766667110056',
    name: 'Ahmad Fauzi, S.T.',
    gender: 'MALE',
    phone: '081234560105',
    email: 'ahmad.fauzi@smkcontoh.sch.id',
    employmentType: 'PNS',
    subjectSpecialty: 'Pemrograman Web dan Perangkat Bergerak',
  },
  {
    nip: '199104272017082006',
    nuptk: '6759769670210067',
    name: 'Rina Kurniawati, S.Pd.',
    gender: 'FEMALE',
    phone: '081234560106',
    email: 'rina.kurniawati@smkcontoh.sch.id',
    employmentType: 'GTY',
    subjectSpecialty: 'Matematika',
  },
  {
    nip: '199207142019031007',
    nuptk: '8046770671110078',
    name: 'Dimas Prasetyo, S.Pd.',
    gender: 'MALE',
    phone: '081234560107',
    email: 'dimas.prasetyo@smkcontoh.sch.id',
    employmentType: 'PPPK',
    subjectSpecialty: 'Bahasa Indonesia',
  },
  {
    nip: '199309212020122008',
    nuptk: '2253771672210089',
    name: 'Nadia Putri Maharani, S.Pd.',
    gender: 'FEMALE',
    phone: '081234560108',
    email: 'nadia.putri@smkcontoh.sch.id',
    employmentType: 'GTY',
    subjectSpecialty: 'Bahasa Inggris',
  },
  {
    nip: '198612032011011009',
    nuptk: '9535764665110090',
    name: 'Fajar Hidayat, S.Kom., M.T.',
    gender: 'MALE',
    phone: '081234560109',
    email: 'fajar.hidayat@smkcontoh.sch.id',
    employmentType: 'PNS',
    subjectSpecialty: 'Keamanan Jaringan',
  },
  {
    nip: '199405182022032010',
    nuptk: '3850772673210101',
    name: 'Siti Aminah, S.Pd.I.',
    gender: 'FEMALE',
    phone: '081234560110',
    email: 'siti.aminah@smkcontoh.sch.id',
    employmentType: 'Honorer',
    subjectSpecialty: 'Pendidikan Agama Islam',
  },
];

const MALE_FIRST_NAMES = [
  'Ahmad',
  'Budi',
  'Dimas',
  'Eko',
  'Fajar',
  'Gilang',
  'Hendra',
  'Imam',
  'Joko',
  'Kevin',
  'Lutfi',
  'Muhammad',
  'Naufal',
  'Oki',
  'Putra',
  'Rangga',
  'Satria',
  'Taufik',
  'Bagus',
  'Rizky',
  'Ilham',
  'Farhan',
  'Bayu',
  'Aditya',
];
const FEMALE_FIRST_NAMES = [
  'Aisyah',
  'Bunga',
  'Citra',
  'Dewi',
  'Evi',
  'Fitri',
  'Gita',
  'Hana',
  'Indah',
  'Jasmine',
  'Kartika',
  'Laras',
  'Maya',
  'Nadia',
  'Okta',
  'Putri',
  'Rina',
  'Siti',
  'Anisa',
  'Zahra',
  'Salma',
  'Nabila',
  'Tiara',
  'Salsabila',
];
const LAST_NAMES = [
  'Pratama',
  'Saputra',
  'Wijaya',
  'Santoso',
  'Hidayat',
  'Kusuma',
  'Nugroho',
  'Permana',
  'Wibowo',
  'Ramadhan',
  'Utami',
  'Lestari',
  'Putri',
  'Anggraini',
  'Sari',
  'Rahmawati',
  'Maharani',
  'Puspita',
  'Handayani',
  'Wulandari',
  'Maulana',
  'Setiawan',
  'Hakim',
  'Fauzan',
  'Azzahra',
];
const FATHER_NAMES = [
  'Slamet Riyadi',
  'Agus Salim',
  'Bambang Hermawan',
  'Cahyo Purnomo',
  'Darmawan',
  'Edi Suryanto',
];
const MOTHER_NAMES = [
  'Sri Wahyuni',
  'Siti Aminah',
  'Ratna Sari',
  'Endang Lestari',
  'Wati Rahayu',
  'Yuni Astuti',
];

const date = (s: string): Date => new Date(`${s}T00:00:00.000Z`);

async function main(): Promise<void> {
  assertSeedTarget('seed-demo', env);
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });
  try {
    const school = await prisma.school.findFirst({ where: { name: SCHOOL_NAME } });
    if (!school)
      throw new Error(`Sekolah "${SCHOOL_NAME}" tidak ditemukan. Jalankan "pnpm db:seed" dulu.`);
    const schoolId = school.id;

    await prisma.$transaction(
      async (tx) => {
        const year = await tx.academicYear.upsert({
          where: { schoolId_name: { schoolId, name: YEAR.name } },
          update: {},
          create: {
            schoolId,
            name: YEAR.name,
            startDate: date(YEAR.start),
            endDate: date(YEAR.end),
            isActive: true,
          },
        });

        for (const t of TERMS) {
          await tx.term.upsert({
            where: { academicYearId_name: { academicYearId: year.id, name: t.name } },
            update: {},
            create: {
              schoolId,
              academicYearId: year.id,
              name: t.name,
              startDate: date(t.start),
              endDate: date(t.end),
            },
          });
        }

        const grades = new Map<string, { id: string; birthYear: number }>();
        for (const g of GRADES) {
          const row = await tx.gradeLevel.upsert({
            where: { schoolId_name: { schoolId, name: g.name } },
            update: {},
            create: { schoolId, name: g.name, order: g.order },
          });
          grades.set(g.name, { id: row.id, birthYear: g.birthYear });
        }

        const majors = new Map<string, string>();
        const activeMajorCodes = [...MAJORS, ...EXTRA_MAJORS].map((m) => m.code);
        for (const m of [...MAJORS, ...EXTRA_MAJORS]) {
          const row = await tx.major.upsert({
            where: { schoolId_code: { schoolId, code: m.code } },
            update: {},
            create: { schoolId, code: m.code, name: m.name },
          });
          majors.set(m.code, row.id);
        }
        await tx.major.deleteMany({
          where: {
            schoolId,
            code: { notIn: activeMajorCodes },
            classrooms: { none: {} },
          },
        });

        const STUDENTS_PER_CLASS = 100;
        const plannedStudents: {
          nis: string;
          nisn: string | null;
          name: string;
          gender: 'MALE' | 'FEMALE';
          birthDate: Date;
          classroomId: string;
          idx: number;
        }[] = [];

        const teachers: string[] = [];
        for (const t of DEMO_TEACHERS) {
          const row = await tx.teacher.upsert({
            where: { schoolId_nip: { schoolId, nip: t.nip } },
            update: {
              nuptk: t.nuptk,
              name: t.name,
              gender: t.gender,
              phone: t.phone,
              email: t.email,
              employmentType: t.employmentType,
              subjectSpecialty: t.subjectSpecialty,
              status: 'ACTIVE',
            },
            create: {
              schoolId,
              nip: t.nip,
              nuptk: t.nuptk,
              name: t.name,
              gender: t.gender,
              phone: t.phone,
              email: t.email,
              employmentType: t.employmentType,
              subjectSpecialty: t.subjectSpecialty,
              status: 'ACTIVE',
            },
          });
          teachers.push(row.id);
        }

        let clsIdx = 0;
        for (const g of GRADES) {
          for (const m of MAJORS) {
            const name = `${g.name} ${m.code} 1`;
            const grade = grades.get(g.name)!;
            const homeroomTeacherId = teachers[clsIdx % teachers.length] ?? null;
            const classroom = await tx.classroom.upsert({
              where: { schoolId_academicYearId_name: { schoolId, academicYearId: year.id, name } },
              update: {},
              create: {
                schoolId,
                academicYearId: year.id,
                gradeLevelId: grade.id,
                majorId: majors.get(m.code)!,
                homeroomTeacherId,
                name,
              },
            });
            if (!classroom.homeroomTeacherId && homeroomTeacherId) {
              await tx.classroom.update({
                where: { id: classroom.id },
                data: { homeroomTeacherId },
              });
            }

            for (let i = 0; i < STUDENTS_PER_CLASS; i++) {
              const globalIdx = clsIdx * STUDENTS_PER_CLASS + i;
              const nis =
                i < 6
                  ? `26${String(clsIdx * 6 + i + 1).padStart(4, '0')}`
                  : `26${String(100 + clsIdx * 100 + i).padStart(4, '0')}`;
              const female = globalIdx % 2 === 1;
              const firstPool = female ? FEMALE_FIRST_NAMES : MALE_FIRST_NAMES;
              const firstName = firstPool[Math.floor(globalIdx / 2) % firstPool.length];
              const lastName =
                LAST_NAMES[(Math.floor(globalIdx / 2) + clsIdx * 3 + i) % LAST_NAMES.length];
              const studentName = `${firstName} ${lastName}`;
              const nisn = globalIdx % 3 === 0 ? `00${grade.birthYear}${nis}` : null;
              const birthDate = date(
                `${grade.birthYear}-${String((globalIdx % 12) + 1).padStart(2, '0')}-${String((globalIdx % 27) + 1).padStart(2, '0')}`,
              );
              plannedStudents.push({
                nis,
                nisn,
                name: studentName,
                gender: female ? 'FEMALE' : 'MALE',
                birthDate,
                classroomId: classroom.id,
                idx: globalIdx,
              });
            }
            clsIdx++;
          }
        }

        const existingStudents = await tx.student.findMany({
          where: { schoolId, nis: { in: plannedStudents.map((s) => s.nis) } },
          select: { id: true, nis: true },
        });
        const studentIdByNis = new Map(existingStudents.map((s) => [s.nis, s.id]));

        const newStudentRows = plannedStudents
          .filter((s) => !studentIdByNis.has(s.nis))
          .map((s) => ({
            id: randomUUID(),
            schoolId,
            nis: s.nis,
            nisn: s.nisn,
            name: s.name,
            gender: s.gender,
            birthDate: s.birthDate,
          }));
        if (newStudentRows.length > 0) {
          await tx.student.createMany({ data: newStudentRows, skipDuplicates: true });
          const refreshed = await tx.student.findMany({
            where: { schoolId, nis: { in: plannedStudents.map((s) => s.nis) } },
            select: { id: true, nis: true },
          });
          for (const s of refreshed) {
            studentIdByNis.set(s.nis, s.id);
          }
        }

        const activePlannedStudents = plannedStudents.filter((s) => studentIdByNis.has(s.nis));
        const allStudentIds = activePlannedStudents.map((s) => studentIdByNis.get(s.nis)!);

        const existingEnrollments = await tx.enrollment.findMany({
          where: {
            studentId: { in: allStudentIds },
            academicYearId: year.id,
            status: 'ACTIVE',
          },
          select: { studentId: true },
        });
        const enrolledSet = new Set(existingEnrollments.map((e) => e.studentId));
        const newEnrollments = activePlannedStudents
          .filter((s) => !enrolledSet.has(studentIdByNis.get(s.nis)!))
          .map((s) => ({
            schoolId,
            studentId: studentIdByNis.get(s.nis)!,
            academicYearId: year.id,
            classroomId: s.classroomId,
            startDate: date(ENROLL_START),
            status: 'ACTIVE' as const,
          }));
        if (newEnrollments.length > 0) {
          await tx.enrollment.createMany({ data: newEnrollments, skipDuplicates: true });
        }

        const existingGuardianLinks = await tx.studentGuardian.findMany({
          where: { studentId: { in: allStudentIds } },
          select: { studentId: true },
        });
        const linkedGuardianSet = new Set(existingGuardianLinks.map((g) => g.studentId));
        const newGuardians: Prisma.GuardianCreateManyInput[] = [];
        const newGuardianLinks: Prisma.StudentGuardianCreateManyInput[] = [];
        for (const s of activePlannedStudents) {
          const sid = studentIdByNis.get(s.nis)!;
          if (linkedGuardianSet.has(sid)) continue;
          const father = s.idx % 2 === 0;
          const guardianId = randomUUID();
          newGuardians.push({
            id: guardianId,
            schoolId,
            name: father
              ? FATHER_NAMES[s.idx % FATHER_NAMES.length]
              : MOTHER_NAMES[s.idx % MOTHER_NAMES.length],
            phone: `0812${String(30000000 + s.idx * 17).padStart(8, '0')}`,
          });
          newGuardianLinks.push({
            schoolId,
            studentId: sid,
            guardianId,
            relation: father ? 'FATHER' : 'MOTHER',
          });
        }
        if (newGuardians.length > 0) {
          await tx.guardian.createMany({ data: newGuardians });
          await tx.studentGuardian.createMany({ data: newGuardianLinks });
        }
        const spp = await tx.feeType.upsert({
          where: { schoolId_code: { schoolId, code: 'SPP' } },
          update: {},
          create: {
            schoolId,
            code: 'SPP',
            name: 'SPP Bulanan',
            recurrence: 'MONTHLY',
            isActive: true,
          },
        });
        const lab = await tx.feeType.upsert({
          where: { schoolId_code: { schoolId, code: 'UANG_LAB' } },
          update: {},
          create: {
            schoolId,
            code: 'UANG_LAB',
            name: 'Praktikum Laboratorium',
            recurrence: 'SEMESTER',
            isActive: true,
          },
        });
        const gedung = await tx.feeType.upsert({
          where: { schoolId_code: { schoolId, code: 'UANG_GEDUNG' } },
          update: {},
          create: {
            schoolId,
            code: 'UANG_GEDUNG',
            name: 'Uang Pembangunan',
            recurrence: 'ONCE',
            isActive: true,
          },
        });

        const ensureRule = async (
          feeTypeId: string,
          gradeLevelId: string | null,
          majorId: string | null,
          amount: string,
          classroomId: string | null = null,
        ) => {
          const exists = await tx.feeRule.findFirst({
            where: {
              schoolId,
              feeTypeId,
              academicYearId: year.id,
              classroomId,
              gradeLevelId,
              majorId,
            },
          });
          if (!exists) {
            await tx.feeRule.create({
              data: {
                schoolId,
                feeTypeId,
                academicYearId: year.id,
                classroomId,
                gradeLevelId,
                majorId,
                amount,
              },
            });
          }
        };
        await ensureRule(spp.id, null, null, '250000');
        await ensureRule(spp.id, null, majors.get('TKJ')!, '275000');
        const clsXTkj1 = await tx.classroom.findFirst({
          where: { schoolId, academicYearId: year.id, name: 'X TKJ 1' },
          select: { id: true },
        });
        if (clsXTkj1) {
          await ensureRule(spp.id, null, null, '300000', clsXTkj1.id);
        }
        await ensureRule(lab.id, null, null, '150000');
        await ensureRule(gedung.id, grades.get('X')!.id, null, '1500000');

        const discPrestasi = await tx.discount.upsert({
          where: { schoolId_name: { schoolId, name: 'Beasiswa Prestasi 25%' } },
          update: {},
          create: {
            schoolId,
            name: 'Beasiswa Prestasi 25%',
            type: 'PERCENT',
            value: '25',
            isActive: true,
          },
        });
        await tx.discount.upsert({
          where: { schoolId_name: { schoolId, name: 'Potongan Saudara' } },
          update: {},
          create: {
            schoolId,
            name: 'Potongan Saudara',
            type: 'FIXED',
            value: '50000',
            isActive: true,
          },
        });

        const sampleStudents = await tx.student.findMany({
          where: { schoolId },
          orderBy: { nis: 'asc' },
          take: 8,
        });
        const adminMember = await tx.schoolUser.findFirst({
          where: { schoolId },
          select: { userId: true },
        });

        if (sampleStudents.length >= 6 && adminMember) {
          const sdExists = await tx.studentDiscount.findFirst({
            where: {
              schoolId,
              studentId: sampleStudents[0].id,
              discountId: discPrestasi.id,
              academicYearId: year.id,
            },
          });
          if (!sdExists) {
            await tx.studentDiscount.create({
              data: {
                schoolId,
                studentId: sampleStudents[0].id,
                discountId: discPrestasi.id,
                feeTypeId: spp.id,
                academicYearId: year.id,
              },
            });
          }

          const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);
          const demoInvoices = [
            {
              num: 'INV/2026/09/0001',
              student: sampleStudents[0],
              period: '2026-09',
              amount: '275000',
              discount: '68750',
              total: '206250',
              paid: '206250',
              status: 'PAID' as const,
              due: daysAgo(75),
              method: 'TRANSFER' as const,
              rcp: 'KW/2026/0001',
            },
            {
              num: 'INV/2026/09/0002',
              student: sampleStudents[1],
              period: '2026-09',
              amount: '275000',
              discount: '0',
              total: '275000',
              paid: '0',
              status: 'UNPAID' as const,
              due: daysAgo(70),
              method: null,
              rcp: null,
            },
            {
              num: 'INV/2026/10/0001',
              student: sampleStudents[2],
              period: '2026-10',
              amount: '275000',
              discount: '0',
              total: '275000',
              paid: '150000',
              status: 'PARTIAL' as const,
              due: daysAgo(42),
              method: 'CASH' as const,
              rcp: 'KW/2026/0002',
            },
            {
              num: 'INV/2026/11/0001',
              student: sampleStudents[3],
              period: '2026-11',
              amount: '250000',
              discount: '0',
              total: '250000',
              paid: '0',
              status: 'UNPAID' as const,
              due: daysAgo(12),
              method: null,
              rcp: null,
            },
            {
              num: 'INV/2026/11/0002',
              student: sampleStudents[4],
              period: '2026-11',
              amount: '250000',
              discount: '0',
              total: '250000',
              paid: '250000',
              status: 'PAID' as const,
              due: daysAgo(5),
              method: 'CASH' as const,
              rcp: 'KW/2026/0003',
            },
          ];

          for (const d of demoInvoices) {
            const existingInv = await tx.invoice.findUnique({
              where: { schoolId_number: { schoolId, number: d.num } },
            });
            if (!existingInv) {
              const inv = await tx.invoice.create({
                data: {
                  schoolId,
                  studentId: d.student.id,
                  number: d.num,
                  issueDate: new Date(d.due.getTime() - 9 * 24 * 60 * 60 * 1000),
                  dueDate: d.due,
                  total: d.total,
                  paidAmount: d.paid,
                  status: d.status,
                  items: {
                    create: {
                      schoolId,
                      studentId: d.student.id,
                      feeTypeId: spp.id,
                      description: `SPP Bulanan (${d.period})`,
                      period: d.period,
                      amount: d.amount,
                      discount: d.discount,
                      isActive: true,
                    },
                  },
                },
              });
              if (d.rcp && d.method && Number(d.paid) > 0) {
                await tx.payment.create({
                  data: {
                    schoolId,
                    studentId: d.student.id,
                    receiptNumber: d.rcp,
                    amount: d.paid,
                    method: d.method,
                    paidAt: new Date(d.due.getTime() - 2 * 24 * 60 * 60 * 1000),
                    receivedById: adminMember.userId,
                    status: 'VALID',
                    allocations: {
                      create: { schoolId, invoiceId: inv.id, amount: d.paid },
                    },
                  },
                });
              }
            }
          }

          const allBulkStudents = await tx.student.findMany({
            where: { schoolId },
            orderBy: { nis: 'asc' },
            take: 150,
            select: { id: true, nis: true },
          });

          const periods = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11'] as const;
          const seqPerPeriod = new Map<string, number>([
            ['2026-07', 1],
            ['2026-08', 1],
            ['2026-09', 10],
            ['2026-10', 10],
            ['2026-11', 10],
          ]);
          let rcpCounter = 10;

          type BulkTx = {
            num: string;
            studentId: string;
            feeTypeId: string;
            description: string;
            period: string;
            amount: string;
            discount: string;
            total: string;
            paid: string;
            status: 'PAID' | 'PARTIAL' | 'UNPAID';
            due: Date;
            method: 'CASH' | 'TRANSFER' | null;
            rcp: string | null;
          };

          const bulkTxs: BulkTx[] = [];
          for (let i = 0; i < 145 && allBulkStudents.length > 0; i++) {
            const st = allBulkStudents[i % allBulkStudents.length];
            const period = periods[i % periods.length];
            const [, month] = period.split('-');
            const nextSeq = seqPerPeriod.get(period) ?? 1;
            seqPerPeriod.set(period, nextSeq + 1);
            const num = `INV/2026/${month}/${String(nextSeq).padStart(4, '0')}`;

            const kind = i % 10;
            const feeTypeId = kind === 8 ? lab.id : kind === 9 ? gedung.id : spp.id;
            const amountNum =
              kind === 8 ? 150_000 : kind === 9 ? 1_500_000 : i % 3 === 0 ? 300_000 : 275_000;
            const discountNum = i % 7 === 0 ? 50_000 : 0;
            const totalNum = amountNum - discountNum;
            const description =
              kind === 8
                ? `Praktikum Laboratorium (${period})`
                : kind === 9
                  ? `Uang Pembangunan (${period})`
                  : `SPP Bulanan (${period})`;

            const stateMod = i % 10;
            let status: 'PAID' | 'PARTIAL' | 'UNPAID';
            let paidNum: number;
            if (stateMod < 6) {
              status = 'PAID';
              paidNum = totalNum;
            } else if (stateMod < 8) {
              status = 'PARTIAL';
              paidNum = Math.floor(totalNum / 2);
            } else {
              status = 'UNPAID';
              paidNum = 0;
            }

            const rcp = paidNum > 0 ? `KW/2026/${String(rcpCounter++).padStart(4, '0')}` : null;
            const method = paidNum > 0 ? (i % 2 === 0 ? 'TRANSFER' : 'CASH') : null;
            const daysOffset = 120 - (i % 115);

            bulkTxs.push({
              num,
              studentId: st.id,
              feeTypeId,
              description,
              period,
              amount: String(amountNum),
              discount: String(discountNum),
              total: String(totalNum),
              paid: String(paidNum),
              status,
              due: daysAgo(daysOffset),
              method,
              rcp,
            });
          }

          const existingInvSet = new Set(
            (
              await tx.invoice.findMany({
                where: { schoolId, number: { in: bulkTxs.map((b) => b.num) } },
                select: { number: true },
              })
            ).map((r) => r.number),
          );
          const existingRcpSet = new Set(
            (
              await tx.payment.findMany({
                where: {
                  schoolId,
                  receiptNumber: { in: bulkTxs.flatMap((b) => (b.rcp ? [b.rcp] : [])) },
                },
                select: { receiptNumber: true },
              })
            ).map((r) => r.receiptNumber),
          );
          const activeItemKeys = new Set(
            (
              await tx.invoiceItem.findMany({
                where: { schoolId, isActive: true },
                select: { studentId: true, feeTypeId: true, period: true },
              })
            ).map((it) => `${it.studentId}|${it.feeTypeId}|${it.period}`),
          );

          const invCreateRows: Prisma.InvoiceCreateManyInput[] = [];
          const invItemCreateRows: Prisma.InvoiceItemCreateManyInput[] = [];
          const payCreateRows: Prisma.PaymentCreateManyInput[] = [];
          const allocCreateRows: Prisma.PaymentAllocationCreateManyInput[] = [];

          for (const b of bulkTxs) {
            const itemKey = `${b.studentId}|${b.feeTypeId}|${b.period}`;
            if (existingInvSet.has(b.num) || activeItemKeys.has(itemKey)) continue;
            activeItemKeys.add(itemKey);
            const invId = randomUUID();
            invCreateRows.push({
              id: invId,
              schoolId,
              studentId: b.studentId,
              number: b.num,
              issueDate: new Date(b.due.getTime() - 9 * 24 * 60 * 60 * 1000),
              dueDate: b.due,
              total: b.total,
              paidAmount: b.paid,
              status: b.status,
            });
            invItemCreateRows.push({
              schoolId,
              invoiceId: invId,
              studentId: b.studentId,
              feeTypeId: b.feeTypeId,
              description: b.description,
              period: b.period,
              amount: b.amount,
              discount: b.discount,
              isActive: true,
            });
            if (b.rcp && b.method && Number(b.paid) > 0 && !existingRcpSet.has(b.rcp)) {
              const payId = randomUUID();
              payCreateRows.push({
                id: payId,
                schoolId,
                studentId: b.studentId,
                receiptNumber: b.rcp,
                amount: b.paid,
                method: b.method,
                paidAt: new Date(b.due.getTime() - 2 * 24 * 60 * 60 * 1000),
                receivedById: adminMember.userId,
                status: 'VALID',
              });
              allocCreateRows.push({
                schoolId,
                paymentId: payId,
                invoiceId: invId,
                amount: b.paid,
              });
            }
          }

          if (invCreateRows.length > 0) {
            await tx.invoice.createMany({ data: invCreateRows });
            await tx.invoiceItem.createMany({ data: invItemCreateRows });
          }
          if (payCreateRows.length > 0) {
            await tx.payment.createMany({ data: payCreateRows });
            await tx.paymentAllocation.createMany({ data: allocCreateRows });
          }

          await bumpSequences(
            tx,
            schoolId,
            [...demoInvoices.map((d) => d.num), ...bulkTxs.map((b) => b.num)],
            [
              ...demoInvoices.flatMap((d) => (d.rcp ? [d.rcp] : [])),
              ...bulkTxs.flatMap((b) => (b.rcp ? [b.rcp] : [])),
            ],
          );
        }

        if (adminMember) {
          const catDefs = [
            { slug: 'pengumuman', name: 'Pengumuman' },
            { slug: 'prestasi', name: 'Prestasi' },
            { slug: 'kegiatan', name: 'Kegiatan' },
            { slug: 'ppdb', name: 'PPDB' },
          ];
          const cats = new Map<string, string>();
          for (const c of catDefs) {
            const row = await tx.blogCategory.upsert({
              where: { schoolId_slug: { schoolId, slug: c.slug } },
              update: {},
              create: { schoolId, slug: c.slug, name: c.name },
            });
            cats.set(c.slug, row.id);
          }

          const postDefs = [
            {
              slug: 'transformasi-pembelajaran-vokasi-berbasis-industri-2026',
              title:
                'Transformasi Pembelajaran Vokasi Berbasis Industri di SMK Contoh: Kurikulum, Magang, dan Sertifikasi Kompetensi 2026',
              category: 'kegiatan',
              excerpt:
                'Laporan lengkap penerapan teaching factory, kemitraan dunia industri, dan sertifikasi BNSP di seluruh program keahlian SMK Contoh.',
              content: [
                'Memasuki tahun ajaran 2026/2027, **SMK Contoh** resmi meluncurkan program *Transformasi Pembelajaran Vokasi Berbasis Industri* yang terintegrasi di seluruh program keahlian. Program ini dirancang untuk menjawab tantangan kesenjangan antara materi pembelajaran di kelas dengan standar kerja nyata di dunia usaha dan dunia industri (DUDI).',
                '',
                '## 1. Latar Belakang & Tujuan Program',
                'Perkembangan teknologi informasi, otomasi industri, dan sistem keuangan digital menuntut lulusan sekolah menengah kejuruan memiliki **kompetensi teknis yang teruji** sekaligus *soft skills* yang matang. Tidak cukup hanya menguasai teori, siswa perlu terbiasa bekerja dengan tenggat waktu, standar mutu, dan kolaborasi tim.',
                '',
                '> "Sekolah kejuruan harus menjadi jembatan nyata menuju dunia kerja dan wirausaha. Setiap jam praktik di laboratorium maupun bengkel kami arahkan agar mencerminkan budaya kerja industri sesungguhnya." — Drs. H. Ahmad Fauzi, M.Pd., Kepala SMK Contoh',
                '',
                '![Suasana kolaborasi siswa dan pembimbing praktik di SMK Contoh](https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80&auto=format&fit=crop)',
                '',
                '## 2. Empat Pilar Pelaksanaan Teaching Factory',
                'Penerapan kurikulum berbasis proyek (*Project-Based Learning*) di SMK Contoh bertumpu pada empat pilar utama:',
                '',
                '1. **Penyelarasan Kurikulum Bersama Mitra DUDI**: Silabus dan modul praktik disusun bersama praktisi dari perusahaan teknologi, perbankan daerah, dan bengkel resmi otomotif.',
                '2. **Pembelajaran Berbasis Proyek Nyata**: Siswa mengerjakan studi kasus riil, mulai dari konfigurasi jaringan server sekolah, pembukuan koperasi digital, hingga desain identitas visual UMKM lokal.',
                '3. **Praktik Kerja Lapangan (PKL) Terstruktur**: Durasi magang minimal 6 bulan dengan pemantauan logbook berkala antara guru pembimbing dan mentor industri.',
                '4. **Uji Sertifikasi Kompetensi (LSP/BNSP)**: Sebelum lulus, setiap peserta didik mengikuti asesmen kompetensi sebagai bukti pengakuan keahlian bertaraf nasional.',
                '',
                '### Fokus Pengembangan per Bidang Keahlian',
                '- **Teknologi Informasi (TKJ, RPL, DKV)**: Pembangunan laboratorium jaringan modern, praktik pengembangan aplikasi web/mobile, serta studio produksi konten digital.',
                '- **Bisnis & Manajemen (AKL, MPLB, BDP)**: Simulasi akuntansi berbasis ERP, manajemen perkantoran digital, dan pengelolaan pemasaran daring.',
                '- **Teknik & Rekayasa (TKR, TSM, TITL)**: Pembaruan peralatan diagnosa kendaraan injeksi, instalasi tenaga listrik industri, dan standar K3 bengkel.',
                '',
                '![Praktik laboratorium komputer dan pengembangan sistem di SMK Contoh](https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80&auto=format&fit=crop)',
                '',
                '## 3. Target Capaian & Evaluasi Berkala',
                'Sepanjang semester ganjil dan genap tahun ajaran 2026/2027, tim penjaminan mutu sekolah menargetkan **minimal 85% lulusan** terserap di dunia kerja, melanjutkan ke perguruan tinggi vokasi, atau merintis usaha mandiri dalam 6 bulan setelah kelulusan.',
                '',
                'Orang tua dan wali murid dapat memantau jadwal kegiatan praktik, pengumuman ujian kompetensi, serta informasi administrasi sekolah secara transparan melalui portal resmi SMK Contoh. Untuk informasi kemitraan industri atau pertanyaan lebih lanjut, silakan hubungi bagian Hubungan Masyarakat sekolah pada jam kerja.',
              ].join('\n'),
              coverImageUrl:
                'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&q=80&auto=format&fit=crop',
              status: 'PUBLISHED' as const,
              isPinned: true,
              publishedAt: new Date('2026-11-28T03:00:00Z'),
            },
            {
              slug: 'jadwal-penilaian-akhir-semester-ganjil-2026',
              title: 'Jadwal Penilaian Akhir Semester Ganjil Tahun Ajaran 2026/2027',
              category: 'pengumuman',
              excerpt:
                'Informasi lengkap pelaksanaan PAS Ganjil beserta tata tertib peserta didik SMK Contoh.',
              content:
                'Penilaian Akhir Semester (PAS) Ganjil akan dilaksanakan pada tanggal 7–14 Desember 2026.\n\nSeluruh siswa diwajibkan membawa kartu peserta ujian dan hadir 15 menit sebelum jadwal dimulai.',
              coverImageUrl:
                'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&q=80&auto=format&fit=crop',
              status: 'PUBLISHED' as const,
              isPinned: true,
              publishedAt: new Date('2026-11-25T02:00:00Z'),
            },
            {
              slug: 'tim-tkj-juara-1-lks-tingkat-provinsi',
              title: 'Tim TKJ SMK Contoh Raih Juara 1 LKS Tingkat Provinsi',
              category: 'prestasi',
              excerpt:
                'Siswa jurusan Teknik Komputer dan Jaringan berhasil menyabet medali emas kategori IT Network System Administration.',
              content:
                'Selamat kepada perwakilan kelas XI TKJ 1 yang berhasil meraih Juara 1 pada Lomba Kompetensi Siswa (LKS) tingkat provinsi.\n\nPrestasi ini menjadi bukti komitmen sekolah dalam menyiapkan lulusan siap kerja dan berdaya saing tinggi.',
              coverImageUrl:
                'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80&auto=format&fit=crop',
              status: 'PUBLISHED' as const,
              isPinned: false,
              publishedAt: new Date('2026-11-20T04:00:00Z'),
            },
            {
              slug: 'kunjungan-industri-jurusan-akl-ke-bank-daerah',
              title: 'Kunjungan Industri Jurusan AKL ke Kantor Pusat Bank Daerah',
              category: 'kegiatan',
              excerpt:
                'Siswa kelas XI AKL mempelajari alur audit keuangan dan perbankan digital secara langsung.',
              content:
                'Sebanyak 36 siswa kelas XI Akuntansi dan Keuangan Lembaga mengikuti kegiatan kunjungan industri.\n\nPara siswa mendapat pemaparan langsung mengenai sistem akuntansi modern dan etika profesi keuangan.',
              coverImageUrl:
                'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80&auto=format&fit=crop',
              status: 'PUBLISHED' as const,
              isPinned: false,
              publishedAt: new Date('2026-11-15T03:30:00Z'),
            },
            {
              slug: 'pembukaan-ppdb-gelombang-1-tahun-2027',
              title: 'Informasi Awal PPDB Gelombang 1 Tahun Ajaran 2027/2028',
              category: 'ppdb',
              excerpt:
                'Pendaftaran peserta didik baru jalur prestasi dan reguler segera dibuka mulai Januari 2027.',
              content:
                'SMK Contoh membuka pendaftaran peserta didik baru untuk jurusan TKJ dan AKL.\n\nCalon siswa dapat menyiapkan rapor semester 1–5 serta dokumen kependudukan.',
              coverImageUrl:
                'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80&auto=format&fit=crop',
              status: 'PUBLISHED' as const,
              isPinned: false,
              publishedAt: new Date('2026-11-10T01:00:00Z'),
            },
            {
              slug: 'draft-agenda-classmeeting-desember-2026',
              title: 'Draft Agenda Classmeeting Desember 2026',
              category: 'kegiatan',
              excerpt: 'Rancangan lomba futsal, catur, dan desain poster antar kelas setelah PAS.',
              content:
                'Daftar lomba masih dalam tahap finalisasi bersama OSIS dan pembina kesiswaan.',
              coverImageUrl:
                'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=1200&q=80&auto=format&fit=crop',
              status: 'DRAFT' as const,
              isPinned: false,
              publishedAt: null,
            },
            {
              slug: 'arsip-mpls-tahun-ajaran-2026-2027',
              title: 'Dokumentasi MPLS Peserta Didik Baru 2026/2027',
              category: 'kegiatan',
              excerpt:
                'Kegiatan Masa Pengenalan Lingkungan Sekolah telah berjalan lancar selama 3 hari.',
              content: 'Terima kasih kepada seluruh panitia, guru, dan orang tua atas dukungannya.',
              coverImageUrl:
                'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&q=80&auto=format&fit=crop',
              status: 'ARCHIVED' as const,
              isPinned: false,
              publishedAt: new Date('2026-07-18T02:00:00Z'),
            },
          ];

          for (const p of postDefs) {
            const existingPost = await tx.blogPost.findUnique({
              where: { schoolId_slug: { schoolId, slug: p.slug } },
              select: { id: true, coverImageUrl: true },
            });
            if (!existingPost) {
              await tx.blogPost.create({
                data: {
                  schoolId,
                  categoryId: cats.get(p.category) ?? null,
                  authorId: adminMember.userId,
                  title: p.title,
                  slug: p.slug,
                  excerpt: p.excerpt,
                  content: p.content,
                  coverImageUrl: p.coverImageUrl,
                  status: p.status,
                  isPinned: p.isPinned,
                  publishedAt: p.publishedAt,
                },
              });
            } else if (!existingPost.coverImageUrl) {
              await tx.blogPost.update({
                where: { id: existingPost.id },
                data: { coverImageUrl: p.coverImageUrl },
              });
            }
          }

          const blogMod = await tx.schoolModule.findUnique({
            where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
            select: { config: true },
          });
          const curCfg =
            blogMod?.config && typeof blogMod.config === 'object'
              ? (blogMod.config as Record<string, unknown>)
              : {};
          const defaultHeroImg =
            'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&q=80&auto=format&fit=crop';
          const brokenHeroImg =
            'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=80&auto=format&fit=crop';
          const defaultPrincipalImg =
            'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600&q=80&auto=format&fit=crop';
          const defaultMajorMedia: Record<string, { imageUrl: string; summary: string }> = {
            TKJ: {
              imageUrl:
                'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80&auto=format&fit=crop',
              summary: 'Instalasi jaringan komputer, administrasi server, dan keamanan siber.',
            },
            AKL: {
              imageUrl:
                'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80&auto=format&fit=crop',
              summary: 'Pembukuan akuntansi modern, perpajakan, dan manajemen keuangan lembaga.',
            },
            RPL: {
              imageUrl:
                'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80&auto=format&fit=crop',
              summary:
                'Pengembangan aplikasi web, mobile, basis data, dan rekayasa perangkat lunak.',
            },
            DKV: {
              imageUrl:
                'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80&auto=format&fit=crop',
              summary: 'Desain grafis, ilustrasi digital, fotografi, dan produksi media kreatif.',
            },
            MPLB: {
              imageUrl:
                'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop',
              summary: 'Tata kelola administrasi perkantoran digital dan pelayanan bisnis modern.',
            },
            BDP: {
              imageUrl:
                'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80&auto=format&fit=crop',
              summary: 'Pemasaran digital, e-commerce, analitik penjualan, dan kewirausahaan.',
            },
            TKR: {
              imageUrl:
                'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80&auto=format&fit=crop',
              summary: 'Perawatan mesin kendaraan ringan, sistem injeksi, dan diagnosa otomotif.',
            },
            TSM: {
              imageUrl:
                'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80&auto=format&fit=crop',
              summary: 'Servis sepeda motor modern, kelistrikan kendaraan, dan manajemen bengkel.',
            },
            TITL: {
              imageUrl:
                'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80&auto=format&fit=crop',
              summary: 'Instalasi listrik bangunan, panel kontrol industri, dan keselamatan K3.',
            },
            KUL: {
              imageUrl:
                'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&q=80&auto=format&fit=crop',
              summary:
                'Seni kuliner nusantara & internasional, patiseri, dan manajemen usaha boga.',
            },
          };
          const hasMajorMedia =
            curCfg.majorMedia &&
            typeof curCfg.majorMedia === 'object' &&
            Object.keys(curCfg.majorMedia).length > 0;
          const activeTeachers = await tx.teacher.findMany({
            where: { schoolId, status: 'ACTIVE' },
            orderBy: { name: 'asc' },
            select: { id: true, name: true, gender: true, subjectSpecialty: true },
          });
          const maleTeacherPhotos = [
            'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&h=400&q=80',
          ];
          const femaleTeacherPhotos = [
            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&h=400&q=80',
            'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&h=400&q=80',
          ];
          const teacherProfiles: Record<
            string,
            { photoUrl: string; roleTitle: string; hidden: boolean }
          > = {};
          let maleIdx = 0;
          let femaleIdx = 0;
          activeTeachers.forEach((t, idx) => {
            const photoUrl =
              t.gender === 'MALE'
                ? maleTeacherPhotos[maleIdx++ % maleTeacherPhotos.length]
                : femaleTeacherPhotos[femaleIdx++ % femaleTeacherPhotos.length];
            const roleTitle =
              idx === 0
                ? 'Wakil Kepala Sekolah Bid. Kurikulum'
                : idx === 1
                  ? 'Wakil Kepala Sekolah Bid. Kesiswaan'
                  : idx === 2
                    ? 'Koordinator Humas & DUDI'
                    : t.subjectSpecialty
                      ? `Guru ${t.subjectSpecialty}`
                      : 'Guru Mata Pelajaran';
            teacherProfiles[t.id] = { photoUrl, roleTitle, hidden: false };
          });
          const smkExtracurricularDefs = [
            {
              name: 'Pramuka',
              coachName: 'Drs. Hendra Wijaya, M.Pd.',
              isMandatory: true,
              photoUrl:
                'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
              schedule: 'Jumat, 14.00 – 16.00 WIB',
              description:
                'Membentuk jiwa kepemimpinan, kemandirian, kedisiplinan, dan kepedulian sosial.',
            },
            {
              name: 'Paskibra',
              coachName: 'Budi Santoso, S.Kom.',
              isMandatory: false,
              photoUrl:
                'https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=800&q=80',
              schedule: 'Rabu & Sabtu, 15.00 WIB',
              description:
                'Latihan baris-berbaris, tata upacara bendera, dan pembinaan disiplin fisik.',
            },
            {
              name: 'Robotik & IT Club',
              coachName: 'Ahmad Fauzi, S.T.',
              isMandatory: false,
              photoUrl:
                'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
              schedule: 'Selasa, 15.30 – 17.00 WIB',
              description:
                'Pengembangan proyek mikrokontroler, IoT, pemrograman, dan persiapan lomba teknologi.',
            },
            {
              name: 'Futsal & Basket',
              coachName: 'Dimas Prasetyo, S.Pd.',
              isMandatory: false,
              photoUrl:
                'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
              schedule: 'Kamis, 15.30 – 17.30 WIB',
              description:
                'Latihan fisik, strategi tim, sportivitas, dan persiapan turnamen antarpelajar.',
            },
          ];
          const smkExtracurricularMetaByName = new Map(
            smkExtracurricularDefs.map((e) => [e.name, e]),
          );
          for (const ex of smkExtracurricularDefs) {
            await tx.academicExtracurricular.upsert({
              where: { schoolId_name: { schoolId, name: ex.name } },
              update: {
                coachName: ex.coachName,
                isMandatory: ex.isMandatory,
                isActive: true,
              },
              create: {
                schoolId,
                name: ex.name,
                coachName: ex.coachName,
                isMandatory: ex.isMandatory,
                isActive: true,
              },
            });
          }
          const activeSmkExtracurriculars = await tx.academicExtracurricular.findMany({
            where: { schoolId, isActive: true },
            select: { id: true, name: true },
          });
          const smkExtracurricularExtras: Record<
            string,
            { photoUrl: string | null; schedule: string; description: string; hidden: boolean }
          > = {};
          for (const ex of activeSmkExtracurriculars) {
            const meta = smkExtracurricularMetaByName.get(ex.name);
            if (!meta) continue;
            smkExtracurricularExtras[ex.id] = {
              photoUrl: meta.photoUrl,
              schedule: meta.schedule,
              description: meta.description,
              hidden: false,
            };
          }
          const smkRichExtras = {
            announcement: {
              enabled: true,
              text: 'Pendaftaran Siswa Baru (SPMB) Tahun Ajaran 2027/2028 Gelombang 1 Telah Dibuka!',
              linkLabel: 'Daftar Sekarang',
              linkUrl: '/ppdb',
              expiresAt: '2027-07-31',
            },
            navItems: [
              { id: 'nav-home', label: 'Beranda', target: 'home', visible: true, parentId: null },
              {
                id: 'nav-profil',
                label: 'Profil',
                target: 'group',
                visible: true,
                parentId: null,
              },
              {
                id: 'nav-sambutan',
                label: 'Sambutan',
                target: 'sambutan',
                visible: true,
                parentId: 'nav-profil',
              },
              {
                id: 'nav-visi',
                label: 'Visi & Misi',
                target: 'visi-misi',
                visible: true,
                parentId: 'nav-profil',
              },
              {
                id: 'nav-guru',
                label: 'Direktori PTK',
                target: 'guru',
                visible: true,
                parentId: 'nav-profil',
              },
              {
                id: 'nav-p-profil',
                label: 'Profil Sekolah',
                target: 'page:profil',
                visible: true,
                parentId: 'nav-profil',
              },
              {
                id: 'nav-p-tatib',
                label: 'Tata Tertib',
                target: 'page:tata-tertib',
                visible: true,
                parentId: 'nav-profil',
              },
              {
                id: 'nav-akademik',
                label: 'Akademik',
                target: 'group',
                visible: true,
                parentId: null,
              },
              {
                id: 'nav-program',
                label: 'Program/Jurusan',
                target: 'program',
                visible: true,
                parentId: 'nav-akademik',
              },
              {
                id: 'nav-ekskul',
                label: 'Ekstrakurikuler',
                target: 'ekskul',
                visible: true,
                parentId: 'nav-akademik',
              },
              {
                id: 'nav-prestasi',
                label: 'Prestasi',
                target: 'prestasi',
                visible: true,
                parentId: 'nav-akademik',
              },
              {
                id: 'nav-info',
                label: 'Informasi',
                target: 'group',
                visible: true,
                parentId: null,
              },
              {
                id: 'nav-blog',
                label: 'Berita',
                target: 'blog',
                visible: true,
                parentId: 'nav-info',
              },
              {
                id: 'nav-agenda',
                label: 'Agenda',
                target: 'agenda',
                visible: true,
                parentId: 'nav-info',
              },
              {
                id: 'nav-galeri',
                label: 'Galeri',
                target: 'galeri',
                visible: true,
                parentId: 'nav-info',
              },
              {
                id: 'nav-unduhan',
                label: 'Unduhan',
                target: 'unduhan',
                visible: true,
                parentId: 'nav-info',
              },
              { id: 'nav-ppdb', label: 'SPMB', target: 'ppdb', visible: true, parentId: null },
            ],
            pages: [
              {
                slug: 'profil',
                title: 'Profil Sekolah',
                showInNav: true,
                content:
                  '<h2>Sejarah Singkat</h2><p>SMK Contoh berdiri sebagai sekolah menengah kejuruan berbasis industri yang berkomitmen mencetak lulusan terampil, berkarakter, dan siap kerja maupun berwirausaha.</p><h2>Fasilitas Utama</h2><ul><li>Laboratorium Komputer &amp; Jaringan berstandar industri</li><li>Bengkel Praktik &amp; Studio Desain Kreatif</li><li>Perpustakaan Digital &amp; Ruang Literasi</li><li>Aula Serbaguna &amp; Lapangan Olahraga</li></ul>',
              },
              {
                slug: 'struktur-organisasi',
                title: 'Struktur Organisasi',
                showInNav: false,
                content:
                  '<h2>Pimpinan Sekolah</h2><ul><li><strong>Kepala Sekolah:</strong> Drs. H. Ahmad Fauzi, M.Pd.</li><li><strong>Wakil Bidang Kurikulum:</strong> Tim Kurikulum &amp; Pengajaran</li><li><strong>Wakil Bidang Kesiswaan:</strong> Tim Kesiswaan &amp; Pembinaan Karakter</li><li><strong>Wakil Bidang Hubin/DUDI:</strong> Tim Kerja Sama Industri &amp; PKL</li><li><strong>Kepala Tata Usaha:</strong> Unit Administrasi &amp; Layanan Sekolah</li></ul>',
              },
              {
                slug: 'tata-tertib',
                title: 'Tata Tertib Siswa',
                showInNav: true,
                content:
                  '<h2>Kedisiplinan &amp; Kehadiran</h2><p>Seluruh peserta didik wajib hadir paling lambat pukul 07.00 WIB dengan mengenakan seragam lengkap sesuai jadwal harian.</p><h2>Etika &amp; Kebersihan</h2><ul><li>Menjaga nama baik sekolah di dalam maupun di luar lingkungan sekolah.</li><li>Saling menghormati antarwarga sekolah dan menerapkan budaya 5S.</li><li>Menjaga kebersihan ruang kelas, laboratorium, dan area publik.</li></ul>',
              },
            ],
            albums: [
              {
                id: 'smk-alb-1',
                title: 'Pembelajaran & Praktik Kejuruan',
                description: 'Suasana kegiatan belajar dan praktik kompetensi siswa di sekolah.',
                date: '2026-10-12',
                photos: [
                  {
                    url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=900&q=80&auto=format&fit=crop',
                    caption: 'Ruang kelas yang nyaman dan kondusif untuk pembelajaran aktif.',
                  },
                  {
                    url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&q=80&auto=format&fit=crop',
                    caption: 'Diskusi proyek kolaboratif siswa bersama guru pembimbing.',
                  },
                ],
              },
              {
                id: 'smk-alb-2',
                title: 'Kegiatan Kesiswaan & Prestasi',
                description: 'Momen kebersamaan, ekstrakurikuler, dan kegiatan luar kelas.',
                date: '2026-11-05',
                photos: [
                  {
                    url: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=900&q=80&auto=format&fit=crop',
                    caption: 'Seminar kewirausahaan dan kesiapan kerja bersama mitra DUDI.',
                  },
                  {
                    url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=80&auto=format&fit=crop',
                    caption: 'Pembinaan prestasi dan persiapan lomba kompetensi siswa.',
                  },
                ],
              },
            ],
            events: [
              {
                id: 'smk-evt-1',
                title: 'Uji Kompetensi Keahlian (UKK) Kelas XII',
                startDate: '2027-02-15',
                endDate: '2027-02-20',
                time: '07.30 – 14.30 WIB',
                location: 'Laboratorium & Bengkel Sekolah',
                category: 'akademik',
                description:
                  'Penilaian kompetensi praktik akhir bagi seluruh peserta didik kelas XII bersama penguji eksternal DUDI.',
              },
              {
                id: 'smk-evt-2',
                title: 'Job Fair & Kemitraan Industri 2027',
                startDate: '2027-03-10',
                endDate: '2027-03-11',
                time: '08.00 – 15.00 WIB',
                location: 'Aula Utama SMK Contoh',
                category: 'umum',
                description:
                  'Bursa kerja khusus bagi siswa kelas XII dan alumni dengan lebih dari 15 perusahaan mitra.',
              },
              {
                id: 'smk-evt-3',
                title: 'Libur Awal Ramadan & Pesantren Kilat',
                startDate: '2027-02-08',
                endDate: '2027-02-10',
                time: 'Seharian',
                location: 'Masjid & Lingkungan Sekolah',
                category: 'libur',
                description:
                  'Penyesuaian jadwal pembelajaran awal bulan Ramadan sesuai kalender pendidikan.',
              },
              {
                id: 'smk-evt-4',
                title: 'Class Meeting & Pentas Seni Akhir Semester',
                startDate: '2026-12-14',
                endDate: '2026-12-16',
                time: '08.00 – 12.30 WIB',
                location: 'Lapangan Utama',
                category: 'kesiswaan',
                description:
                  'Ajang kreativitas, olahraga antarkelas, dan unjuk bakat ekstrakurikuler.',
              },
              {
                id: 'smk-evt-5',
                title: 'Penerimaan Rapor Semester Ganjil',
                startDate: '2026-12-19',
                endDate: '',
                time: '08.00 – 11.30 WIB',
                location: 'Ruang Kelas Masing-Masing',
                category: 'akademik',
                description:
                  'Pembagian laporan hasil belajar semester ganjil kepada orang tua/wali peserta didik.',
              },
            ],
            showTeachersPublic: true,
            teacherProfiles,
            showExtracurricularsPublic: true,
            extracurricularExtras: smkExtracurricularExtras,
            customExtracurriculars: [],
            achievements: [
              {
                id: 'smk-prs-1',
                title: 'Juara 1 LKS IT Network Systems Administration',
                studentOrTeam: 'Rafi Ramadhan (XII TKJ)',
                level: 'provinsi',
                year: '2026',
                category: 'Teknologi',
                description: 'Berhasil meraih nilai tertinggi dalam konfigurasi jaringan Linux.',
                photoUrl: null,
              },
              {
                id: 'smk-prs-2',
                title: 'Juara 2 Olimpiade Akuntansi Vokasi',
                studentOrTeam: 'Tim Akuntansi SMK Contoh',
                level: 'nasional',
                year: '2026',
                category: 'Akademik',
                description: 'Kompetisi penyusunan laporan keuangan berbasis aplikasi.',
                photoUrl: null,
              },
              {
                id: 'smk-prs-3',
                title: 'Juara 1 Lomba Desain Poster Digital',
                studentOrTeam: 'Nadia Putri (XI DKV)',
                level: 'kabupaten',
                year: '2026',
                category: 'Seni & Desain',
                description: 'Karya bertema literasi digital dan keselamatan berinternet.',
                photoUrl: null,
              },
              {
                id: 'smk-prs-4',
                title: 'Finalis Lomba Robotika Pelajar',
                studentOrTeam: 'Tim Robotik SMK Contoh',
                level: 'provinsi',
                year: '2025',
                category: 'Sains & Teknologi',
                description: 'Merancang robot pemilah sampah otomatis berbasis sensor.',
                photoUrl: null,
              },
            ],
            downloads: [
              {
                id: 'smk-dl-1',
                title: 'Brosur SPMB Tahun Ajaran 2027/2028',
                category: 'SPMB',
                url: 'https://smkcontoh.sch.id/dokumen/brosur-spmb-2027.pdf',
                description:
                  'Informasi lengkap jurusan, alur pendaftaran, jadwal, dan persyaratan.',
                publishedDate: '2026-11-01',
              },
              {
                id: 'smk-dl-2',
                title: 'Kalender Pendidikan 2026/2027',
                category: 'Akademik',
                url: 'https://smkcontoh.sch.id/dokumen/kalender-pendidikan-2026-2027.pdf',
                description: 'Jadwal efektif belajar, ujian semester, UKK, dan libur resmi.',
                publishedDate: '2026-07-10',
              },
              {
                id: 'smk-dl-3',
                title: 'Buku Panduan Tata Tertib Siswa',
                category: 'Kesiswaan',
                url: 'https://smkcontoh.sch.id/dokumen/tata-tertib-siswa.pdf',
                description: 'Pedoman hak, kewajiban, seragam, dan poin kedisiplinan siswa.',
                publishedDate: '2026-07-15',
              },
            ],
            partnersTitle: 'Mitra & Kerja Sama',
            heroImages: [
              'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&q=80&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&q=80&auto=format&fit=crop',
              'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1600&q=80&auto=format&fit=crop',
            ],
            partners: DEFAULT_OFFICIAL_PARTNERS,
          };
          const needsRichExtras =
            !Array.isArray(curCfg.heroImages) ||
            curCfg.heroImages.length === 0 ||
            !Array.isArray(curCfg.events) ||
            curCfg.events.length === 0 ||
            !Array.isArray(curCfg.achievements) ||
            curCfg.achievements.length === 0 ||
            !Array.isArray(curCfg.downloads) ||
            curCfg.downloads.length === 0 ||
            !Array.isArray(curCfg.partners) ||
            curCfg.partners.length === 0 ||
            !curCfg.partners.some((p: { id?: unknown }) => p.id === 'prt-kemdikbud') ||
            !curCfg.teacherProfiles ||
            typeof curCfg.teacherProfiles !== 'object' ||
            Object.keys(curCfg.teacherProfiles).length === 0 ||
            !curCfg.extracurricularExtras ||
            typeof curCfg.extracurricularExtras !== 'object' ||
            Object.keys(curCfg.extracurricularExtras).length === 0 ||
            (Array.isArray(curCfg.customExtracurriculars) &&
              curCfg.customExtracurriculars.length > 0);
          if (!curCfg.principalName) {
            await tx.schoolModule.update({
              where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
              data: {
                config: {
                  tagline: 'Unggul dalam Kompetensi, Mulia dalam Akhlak, Siap Kerja & Berwirausaha',
                  heroTitle: 'Selamat Datang di SMK Contoh',
                  heroSubtitle:
                    'Sekolah Menengah Kejuruan berbasis industri dengan jurusan Teknik Komputer & Jaringan serta Akuntansi Keuangan.',
                  heroImageUrl: defaultHeroImg,
                  principalName: 'Drs. H. Ahmad Fauzi, M.Pd.',
                  principalTitle: 'Kepala Sekolah',
                  principalPhotoUrl: defaultPrincipalImg,
                  principalMessage:
                    "Assalamu'alaikum warahmatullahi wabarakatuh.\n\nPuji syukur ke hadirat Tuhan Yang Maha Esa atas segala limpahan rahmat-Nya. Website resmi SMK Contoh hadir sebagai jendela informasi terbuka bagi siswa, orang tua, alumni, dan masyarakat luas.\n\nKami berkomitmen menghadirkan pendidikan vokasi yang relevan dengan kebutuhan dunia industri sekaligus menanamkan karakter disiplin, jujur, dan gotong royong.",
                  vision:
                    'Menjadi lembaga pendidikan kejuruan terdepan yang menghasilkan lulusan kompeten, berakhlak mulia, dan berdaya saing global.',
                  missions: [
                    'Menyelenggarakan pembelajaran berbasis proyek dan standar kompetensi industri.',
                    'Membangun karakter siswa yang disiplin, religius, dan peduli lingkungan.',
                    'Memperkuat kemitraan strategis dengan dunia usaha dan dunia industri (DUDI).',
                    'Mengoptimalkan pemanfaatan teknologi digital dalam layanan akademik dan administrasi sekolah.',
                  ],
                  address: 'Jl. Pendidikan No. 45, Kec. Sukamaju, Kota Contoh 40123',
                  phone: '(022) 720-1234',
                  email: 'info@smkcontoh.sch.id',
                  majorMedia: defaultMajorMedia,
                  ...smkRichExtras,
                },
              },
            });
          } else if (
            !curCfg.heroImageUrl ||
            curCfg.heroImageUrl === brokenHeroImg ||
            !curCfg.principalPhotoUrl ||
            !hasMajorMedia ||
            needsRichExtras
          ) {
            await tx.schoolModule.update({
              where: { schoolId_moduleKey: { schoolId, moduleKey: 'blog' } },
              data: {
                config: {
                  ...curCfg,
                  heroImageUrl:
                    !curCfg.heroImageUrl || curCfg.heroImageUrl === brokenHeroImg
                      ? defaultHeroImg
                      : curCfg.heroImageUrl,
                  principalPhotoUrl: curCfg.principalPhotoUrl ?? defaultPrincipalImg,
                  ...(hasMajorMedia ? {} : { majorMedia: defaultMajorMedia }),
                  ...(needsRichExtras ? smkRichExtras : {}),
                },
              },
            });
          }
        }
      },
      { timeout: 60_000 },
    );

    const [
      adminMembership,
      activeYear,
      firstTerm,
      seededClassrooms,
      seededTeachers,
      seededStudents,
      seededMajors,
    ] = await Promise.all([
      prisma.schoolUser.findFirst({ where: { schoolId }, select: { id: true, userId: true } }),
      prisma.academicYear.findFirst({
        where: { schoolId },
        orderBy: { startDate: 'desc' },
        select: { id: true },
      }),
      prisma.term.findFirst({
        where: { schoolId },
        orderBy: { startDate: 'asc' },
        select: { id: true },
      }),
      prisma.classroom.findMany({
        where: { schoolId },
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
      }),
      prisma.teacher.findMany({
        where: { schoolId },
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
      }),
      prisma.student.findMany({
        where: { schoolId, status: 'ACTIVE' },
        orderBy: { nis: 'asc' },
        select: { id: true, nis: true, name: true },
        take: 20,
      }),
      prisma.major.findMany({
        where: { schoolId },
        orderBy: { code: 'asc' },
        select: { id: true, code: true },
      }),
    ]);

    if (adminMembership && activeYear && firstTerm) {
      const extraCtx = {
        prisma,
        schoolId,
        adminUserId: adminMembership.userId,
        adminSchoolUserId: adminMembership.id,
        academicYearId: activeYear.id,
        termId: firstTerm.id,
        classrooms: seededClassrooms,
        teachers: seededTeachers,
        students: seededStudents,
        majors: seededMajors,
      };
      await seedAcademicExtra(extraCtx);
      await seedServicesExtra(extraCtx);
      await seedCommunityExtra(extraCtx);
    }

    const [
      years,
      terms,
      gradesN,
      majorsN,
      classrooms,
      teachersCount,
      students,
      guardians,
      enrollments,
      feeTypes,
      invoices,
      payments,
      blogCats,
      blogPosts,
    ] = await Promise.all([
      prisma.academicYear.count({ where: { schoolId } }),
      prisma.term.count({ where: { schoolId } }),
      prisma.gradeLevel.count({ where: { schoolId } }),
      prisma.major.count({ where: { schoolId } }),
      prisma.classroom.count({ where: { schoolId } }),
      prisma.teacher.count({ where: { schoolId } }),
      prisma.student.count({ where: { schoolId } }),
      prisma.guardian.count({ where: { schoolId } }),
      prisma.enrollment.count({ where: { schoolId } }),
      prisma.feeType.count({ where: { schoolId } }),
      prisma.invoice.count({ where: { schoolId } }),
      prisma.payment.count({ where: { schoolId } }),
      prisma.blogCategory.count({ where: { schoolId } }),
      prisma.blogPost.count({ where: { schoolId } }),
    ]);
    console.log(
      `seed-demo selesai: tahun ajaran=${years}, semester=${terms}, tingkat=${gradesN}, jurusan=${majorsN}, kelas=${classrooms}, guru=${teachersCount}, siswa=${students}, wali=${guardians}, penempatan=${enrollments}, biaya=${feeTypes}, tagihan=${invoices}, bayar=${payments}, kategori blog=${blogCats}, artikel blog=${blogPosts}`,
    );

    await prisma.school.updateMany({
      where: { id: schoolId, latitude: null },
      data: { latitude: -6.9175, longitude: 107.6191, locationSource: 'MANUAL' },
    });

    await seedSecondDemoSchool(prisma);
    await seedThirdDemoSchool(prisma);

    const portalPartners = DEFAULT_OFFICIAL_PARTNERS;
    const existingPortal = await prisma.platformSetting.findUnique({
      where: { key: 'institution_portal' },
      select: { value: true },
    });
    if (!existingPortal) {
      await prisma.platformSetting.create({
        data: {
          key: 'institution_portal',
          value: {
            name: 'Lembaga Pendidikan Nusantara Contoh',
            tagline: 'Mencetak generasi unggul, berkarakter, dan siap menghadapi masa depan.',
            description:
              'Lembaga Pendidikan Nusantara Contoh menaungi jenjang SMP hingga SMK terpadu dengan fasilitas modern, pembelajaran berbasis proyek, dan layanan digital terintegrasi bagi siswa serta orang tua.',
            primaryColor: '#1e3a8a',
            logoUrl: '',
            heroImageUrl:
              'https://images.unsplash.com/photo-1562774053-701939374585?w=1600&q=80&fm=webp&fit=crop',
            heroVideoUrl: 'https://assets.mixkit.co/videos/35954/35954-720.mp4',
            address: 'Jl. Pendidikan Nusantara No. 45, Kota Contoh 40123',
            phone: '(022) 7201234',
            email: 'sekretariat@nusantaracontoh.sch.id',
            customDomain: '',
            useAsHomePage: false,
            partnersTitle: 'Mitra & Jejaring Lembaga',
            partners: portalPartners,
          },
        },
      });
    } else {
      const portalVal =
        existingPortal.value && typeof existingPortal.value === 'object'
          ? (existingPortal.value as Record<string, unknown>)
          : {};
      if (
        !Array.isArray(portalVal.partners) ||
        portalVal.partners.length === 0 ||
        !portalVal.partners.some((p: { id?: unknown }) => p.id === 'prt-kemdikbud')
      ) {
        await prisma.platformSetting.update({
          where: { key: 'institution_portal' },
          data: {
            value: {
              ...portalVal,
              partnersTitle:
                typeof portalVal.partnersTitle === 'string' && portalVal.partnersTitle.trim()
                  ? portalVal.partnersTitle
                  : 'Mitra & Jejaring Lembaga',
              partners: portalPartners,
            },
          },
        });
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
