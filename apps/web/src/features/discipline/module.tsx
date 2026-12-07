import {
  LayoutDashboard,
  ListChecks,
  ShieldAlert,
  SlidersHorizontal,
  SquarePen,
  TableProperties,
  UsersRound,
} from 'lucide-react';
import type { RouteObject } from 'react-router';

import type { AppModule } from '@/config/modules';
import type { ExtraRoute } from '@/config/extra-modules';

export const disciplineModule: AppModule = {
  key: 'discipline',
  name: 'Pelanggaran Siswa',
  icon: ShieldAlert,
  groupLabels: { transaction: 'Pencatatan' },
  menus: [
    {
      label: 'Dashboard',
      path: '/discipline',
      group: 'dashboard',
      permission: 'discipline.report.read',
      icon: LayoutDashboard,
    },
    {
      label: 'Catat pelanggaran',
      path: '/discipline/record',
      group: 'transaction',
      permission: 'discipline.record.create',
      icon: SquarePen,
    },
    {
      label: 'Data pelanggaran',
      path: '/discipline/records',
      group: 'transaction',
      permission: 'discipline.record.read',
      icon: TableProperties,
    },
    {
      label: 'Poin siswa',
      path: '/discipline/students',
      group: 'report',
      permission: 'discipline.record.read',
      icon: UsersRound,
    },
    {
      label: 'Jenis pelanggaran',
      path: '/discipline/rules',
      group: 'master',
      permission: 'discipline.rule.manage',
      icon: ListChecks,
    },
    {
      label: 'Pengaturan pelanggaran',
      path: '/discipline/settings',
      group: 'settings',
      permission: 'discipline.settings.manage',
      icon: SlidersHorizontal,
    },
  ],
};

export const disciplinePages: Record<string, RouteObject['lazy']> = {
  '/discipline': () => import('./dashboard-page'),
  '/discipline/record': () => import('./record-page'),
  '/discipline/records': () => import('./records-page'),
  '/discipline/students': () => import('./students-page'),
  '/discipline/rules': () => import('./rules-page'),
  '/discipline/settings': () => import('./settings-page'),
};

export const disciplineRoutes: ExtraRoute[] = [
  {
    path: '/discipline/students/:studentId',
    code: 'discipline.record.read',
    module: 'discipline',
    page: () => import('./student-detail-page'),
  },
];
