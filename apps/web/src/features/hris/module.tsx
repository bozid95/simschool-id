import {
  CalendarClock,
  ClipboardList,
  Fingerprint,
  LayoutDashboard,
  UserRound,
  Users,
} from 'lucide-react';
import type { RouteObject } from 'react-router';

import type { AppModule } from '@/config/modules';

export const hrisModule: AppModule = {
  key: 'hris',
  name: 'Kepegawaian',
  icon: Users,
  groupLabels: { transaction: 'Penugasan' },
  menus: [
    {
      label: 'Dashboard',
      path: '/hris',
      group: 'dashboard',
      permission: 'hris.employee.read',
      icon: LayoutDashboard,
    },
    {
      label: 'Tugas tambahan',
      path: '/hris/assignments',
      group: 'transaction',
      permission: 'hris.assignment.read',
      icon: ClipboardList,
    },
    {
      label: 'Jadwal piket',
      path: '/hris/duty',
      group: 'transaction',
      permission: 'hris.assignment.read',
      icon: CalendarClock,
    },
    {
      label: 'Presensi pegawai',
      path: '/hris/attendance',
      group: 'transaction',
      permission: 'hris.attendance.read',
      icon: Fingerprint,
    },
    {
      label: 'Data pegawai',
      path: '/hris/employees',
      group: 'master',
      permission: 'hris.employee.read',
      icon: UserRound,
    },
  ],
};

export const hrisPages: Record<string, RouteObject['lazy']> = {
  '/hris': () => import('./dashboard-page'),
  '/hris/assignments': () => import('./assignments-page'),
  '/hris/duty': () => import('./duty-page'),
  '/hris/employees': () => import('./employees-page'),
  '/hris/attendance': () => import('./attendance-page'),
};
