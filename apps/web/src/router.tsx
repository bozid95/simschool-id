import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';

import { RouteErrorBoundary } from '@/app/error-boundary';
import { AppLayout } from '@/components/layout/app-layout';
import { PlatformLayout } from '@/components/layout/platform-layout';
import { RequirePermission, RequirePlatformAdmin } from '@/components/require-permission';
import { EXTRA_MODULE_ROUTES, EXTRA_PAGES } from '@/config/extra-modules';
import { MODULES, SYSTEM_MENUS } from '@/config/modules';
import { CHANGE_PASSWORD_PATH, RequireAuth } from '@/features/auth/require-auth';
import { PortalLayout } from '@/features/portal/portal-layout';
import { getCustomDomainSlug } from '@/lib/site-host';

const placeholder = () => import('@/app/placeholder-page');

type Guarded = {
  path: string;
  code: string | string[] | null;
  module?: string;
  page?: RouteObject['lazy'];
};

const EXTRA_ROUTES: Guarded[] = [
  ...EXTRA_MODULE_ROUTES,
  {
    path: '/savings/accounts/:studentId',
    code: 'savings.account.read',
    module: 'savings',
    page: () => import('@/features/savings/account-detail-page'),
  },
  {
    path: '/finance/invoices/:id',
    code: 'finance.invoice.read',
    module: 'finance',
    page: () => import('@/features/finance/invoice-detail-page'),
  },
  {
    path: '/finance/students/:id',
    code: ['finance.invoice.read', 'finance.payment.read'],
    module: 'finance',
    page: () => import('@/features/finance/student-detail-page'),
  },
  {
    path: '/finance/payments/new',
    code: 'finance.payment.create',
    module: 'finance',
    page: () => import('@/features/finance/payments-page'),
  },
  {
    path: '/blog/posts/new',
    code: 'blog.post.write',
    module: 'blog',
    page: () => import('@/features/blog/post-editor-page'),
  },
  {
    path: '/blog/posts/:id/edit',
    code: 'blog.post.write',
    module: 'blog',
    page: () => import('@/features/blog/post-editor-page'),
  },
];

const PAGE_MAP: Record<string, RouteObject['lazy']> = {
  '/core': () => import('@/features/core/dashboard-page'),
  '/core/students': () => import('@/features/core/students-page'),
  '/core/guardians': () => import('@/features/core/guardians-page'),
  '/core/teachers': () => import('@/features/core/teachers-page'),
  '/core/classrooms': () => import('@/features/core/classrooms-page'),
  '/core/promotion': () => import('@/features/core/promotion-page'),
  '/core/academic-years': () => import('@/features/core/academic-years-page'),
  '/finance': () => import('@/features/finance/dashboard-page'),
  '/finance/fee-types': () => import('@/features/finance/fee-types-page'),
  '/finance/invoices': () => import('@/features/finance/invoices-page'),
  '/finance/payments': () => import('@/features/finance/payments-page'),
  '/finance/students': () => import('@/features/finance/students-page'),
  '/finance/reports/arrears': () => import('@/features/finance/arrears-report-page'),
  '/finance/reports/income': () => import('@/features/finance/income-report-page'),
  '/finance/reports/ledger': () => import('@/features/finance/ledger-report-page'),
  '/finance/settings': () => import('@/features/finance/settings-page'),
  '/blog': () => import('@/features/blog/dashboard-page'),
  '/blog/posts': () => import('@/features/blog/posts-page'),
  '/blog/categories': () => import('@/features/blog/categories-page'),
  '/blog/settings': () => import('@/features/blog/website-settings-page'),
  '/attendance': () => import('@/features/attendance/dashboard-page'),
  '/attendance/fill': () => import('@/features/attendance/fill-page'),
  '/attendance/reports/monthly': () => import('@/features/attendance/monthly-report-page'),
  '/attendance/settings': () => import('@/features/attendance/settings-page'),
  '/savings': () => import('@/features/savings/dashboard-page'),
  '/savings/transact': () => import('@/features/savings/transact-page'),
  '/savings/accounts': () => import('@/features/savings/accounts-page'),
  '/savings/reports': () => import('@/features/savings/reports-page'),
  '/savings/settings': () => import('@/features/savings/settings-page'),
  '/ppdb': () => import('@/features/ppdb/dashboard-page'),
  '/ppdb/applicants': () => import('@/features/ppdb/applicants-page'),
  '/modules': () => import('@/features/system/modules-page'),
  '/guide': () => import('@/features/system/guide-page'),
  '/about': () => import('@/features/system/about-page'),
  '/settings': () => import('@/features/system/settings-page'),
  '/audit': () => import('@/features/system/audit-page'),
  ...EXTRA_PAGES,
};

const GUARDED: Guarded[] = [
  ...MODULES.flatMap((m) =>
    m.menus.map((menu) => ({
      path: menu.path,
      code: menu.permission,
      module: m.key,
      page: PAGE_MAP[menu.path],
    })),
  ),
  ...EXTRA_ROUTES,
  ...SYSTEM_MENUS.map((menu) => ({
    path: menu.path,
    code: menu.permission,
    page: PAGE_MAP[menu.path],
  })),
];

const PLATFORM_ROUTES: RouteObject[] = [
  { path: '/platform', lazy: () => import('@/features/platform/overview-page') },
  { path: '/platform/schools', lazy: () => import('@/features/platform/schools-page') },
  { path: '/platform/schools/:id', lazy: () => import('@/features/platform/school-detail-page') },
  { path: '/platform/invoices', lazy: () => import('@/features/platform/invoices-page') },
  { path: '/platform/pricing', lazy: () => import('@/features/platform/pricing-page') },
  { path: '/platform/themes', lazy: () => import('@/features/platform/themes-page') },
  { path: '/platform/activity', lazy: () => import('@/features/platform/activity-page') },
];

function toRoute({ path, code, module, page }: Guarded): RouteObject {
  const lazy = page ?? placeholder;
  if (code === null) return { path, lazy };
  return {
    path,
    element: <RequirePermission code={code} module={module} />,
    children: [{ index: true, lazy }],
  };
}

const platformRoute: RouteObject = {
  element: <RequirePlatformAdmin />,
  children: [
    {
      element: <PlatformLayout />,
      children: PLATFORM_ROUTES,
    },
  ],
};

const appRoutes: RouteObject[] = [
  {
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: '/', lazy: () => import('@/features/landing/landing-page') },
      { path: '/panduan', lazy: () => import('@/features/landing/public-guide-page') },
      { path: '/panduan/:topic', lazy: () => import('@/features/landing/public-guide-page') },
      { path: '/tema', lazy: () => import('@/features/landing/themes-gallery-page') },
      { path: '/login', lazy: () => import('@/features/auth/login-page') },
      { path: '/platform/login', lazy: () => import('@/features/auth/platform-login-page') },
      { path: '/portal/login', lazy: () => import('@/features/portal/login-page') },
      {
        path: '/portal/change-password',
        lazy: () => import('@/features/portal/change-password-page'),
      },
      {
        path: '/portal',
        element: <PortalLayout />,
        children: [
          { index: true, lazy: () => import('@/features/portal/dashboard-page') },
          { path: 'finance', lazy: () => import('@/features/portal/finance-page') },
          { path: 'attendance', lazy: () => import('@/features/portal/attendance-page') },
          { path: 'savings', lazy: () => import('@/features/portal/savings-page') },
          { path: 'discipline', lazy: () => import('@/features/portal/discipline-page') },
          { path: 'safety', lazy: () => import('@/features/portal/safety-page') },
          { path: 'habits', lazy: () => import('@/features/portal/habits-page') },
          { path: 'alumni', lazy: () => import('@/features/portal/alumni-page') },
          { path: 'library', lazy: () => import('@/features/portal/library-page') },
          { path: 'voting', lazy: () => import('@/features/portal/voting-page') },
          { path: 'exams', lazy: () => import('@/features/portal/exams-page') },
          { path: 'exams/:examId', lazy: () => import('@/features/portal/exam-take-page') },
          { path: 'report-cards', lazy: () => import('@/features/portal/report-cards-page') },
          {
            path: 'report-cards/:termId',
            lazy: () => import('@/features/portal/report-card-page'),
          },
          { path: 'profile', lazy: () => import('@/features/portal/profile-page') },
        ],
      },
      { path: '/site/:schoolSlug', lazy: () => import('@/features/blog/public-home-page') },
      { path: '/site/:schoolSlug/blog', lazy: () => import('@/features/blog/public-blog-page') },
      {
        path: '/site/:schoolSlug/blog/:postSlug',
        lazy: () => import('@/features/blog/public-post-page'),
      },
      { path: '/site/:schoolSlug/ppdb', lazy: () => import('@/features/ppdb/public-ppdb-page') },
      {
        path: '/site/:schoolSlug/guestbook',
        lazy: () => import('@/features/guestbook/public-guestbook-page'),
      },
      platformRoute,
      {
        element: <RequireAuth />,
        children: [
          {
            path: CHANGE_PASSWORD_PATH,
            lazy: () => import('@/features/auth/change-password-page'),
          },
          {
            element: <AppLayout />,
            children: [
              { path: '/app', lazy: () => import('@/app/home-redirect') },
              ...GUARDED.map(toRoute),
            ],
          },
        ],
      },
      { path: '*', lazy: () => import('@/app/not-found') },
    ],
  },
];

const siteRoutes: RouteObject[] = [
  { path: '/', lazy: () => import('@/features/blog/public-home-page') },
  { path: '/blog', lazy: () => import('@/features/blog/public-blog-page') },
  { path: '/blog/:postSlug', lazy: () => import('@/features/blog/public-post-page') },
  { path: '/ppdb', lazy: () => import('@/features/ppdb/public-ppdb-page') },
  { path: '/guestbook', lazy: () => import('@/features/guestbook/public-guestbook-page') },
];

const PRIMARY_ONLY = new Set(['/', '/panduan', '/panduan/:topic', '/tema', '/platform/login']);

function customDomainRoutes(): RouteObject[] {
  const kept = (appRoutes[0].children ?? []).filter(
    (r) => r !== platformRoute && !PRIMARY_ONLY.has(r.path ?? ''),
  );
  return [{ errorElement: <RouteErrorBoundary />, children: [...siteRoutes, ...kept] }];
}

function selfHostedRoutes(): RouteObject[] {
  const kept = (appRoutes[0].children ?? []).filter(
    (r) => r !== platformRoute && !PRIMARY_ONLY.has(r.path ?? ''),
  );
  const front: RouteObject[] =
    getCustomDomainSlug() === null
      ? [{ path: '/', element: <Navigate to="/login" replace /> }]
      : siteRoutes;
  return [{ errorElement: <RouteErrorBoundary />, children: [...front, ...kept] }];
}

export function createAppRouter(mode: 'primary' | 'custom' | 'self-hosted') {
  if (mode === 'custom') return createBrowserRouter(customDomainRoutes());
  if (mode === 'self-hosted') return createBrowserRouter(selfHostedRoutes());
  return createBrowserRouter(appRoutes);
}
