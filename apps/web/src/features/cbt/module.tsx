import {
  ClipboardCheck,
  FileQuestion,
  LayoutDashboard,
  MonitorCheck,
  ShieldCheck,
} from 'lucide-react';
import type { RouteObject } from 'react-router';

import type { ExtraRoute } from '@/config/extra-modules';
import type { AppModule } from '@/config/modules';

export const cbtModule: AppModule = {
  key: 'cbt',
  name: 'Ujian Online',
  icon: MonitorCheck,
  groupLabels: {
    dashboard: 'Ringkasan',
    transaction: 'Pelaksanaan Ujian',
    master: 'Persiapan Soal',
    report: 'Penilaian',
  },
  menus: [
    {
      label: 'Dashboard',
      path: '/cbt',
      group: 'dashboard',
      permission: 'cbt.exam.read',
      icon: LayoutDashboard,
    },
    {
      label: 'Jadwal ujian',
      path: '/cbt/exams',
      group: 'transaction',
      permission: 'cbt.exam.read',
      icon: MonitorCheck,
    },
    {
      label: 'Ruang pengawas',
      path: '/cbt/proctor',
      group: 'transaction',
      permission: 'cbt.exam.read',
      icon: ShieldCheck,
    },
    {
      label: 'Bank soal',
      path: '/cbt/questions',
      group: 'master',
      permission: 'cbt.question.manage',
      icon: FileQuestion,
    },
    {
      label: 'Koreksi & nilai',
      path: '/cbt/grading',
      group: 'report',
      permission: 'cbt.result.read',
      icon: ClipboardCheck,
    },
  ],
};

export const cbtPages: Record<string, RouteObject['lazy']> = {
  '/cbt': () => import('./pages/dashboard-page'),
  '/cbt/questions': () => import('./pages/questions-page'),
  '/cbt/exams': () => import('./pages/exams-page'),
  '/cbt/proctor': () => import('./pages/proctor-hub-page'),
  '/cbt/grading': () => import('./pages/grading-hub-page'),
};

export const cbtRoutes: ExtraRoute[] = [
  {
    path: '/cbt/questions/:subject',
    code: 'cbt.question.manage',
    module: 'cbt',
    page: () => import('./pages/subject-questions-page'),
  },
  {
    path: '/cbt/proctor/:examId',
    code: 'cbt.exam.read',
    module: 'cbt',
    page: () => import('./pages/proctor-detail-page'),
  },
  {
    path: '/cbt/grading/:examId/essay',
    code: 'cbt.result.grade',
    module: 'cbt',
    page: () => import('./pages/exam-grading-page'),
  },
  {
    path: '/cbt/grading/:examId',
    code: 'cbt.result.read',
    module: 'cbt',
    page: () => import('./pages/grading-detail-page'),
  },
  {
    path: '/cbt/exams/:examId/preview',
    code: 'cbt.exam.read',
    module: 'cbt',
    page: () => import('./pages/exam-preview-page'),
  },
  {
    path: '/cbt/exams/:examId/grading',
    code: 'cbt.result.grade',
    module: 'cbt',
    page: () => import('./pages/exam-grading-page'),
  },
  {
    path: '/cbt/exams/:examId',
    code: 'cbt.exam.read',
    module: 'cbt',
    page: () => import('./pages/exam-detail-page'),
  },
];
