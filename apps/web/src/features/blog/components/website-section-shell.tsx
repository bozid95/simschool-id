import { AlertCircle, ExternalLink, Loader2, Save } from 'lucide-react';
import { type ReactNode } from 'react';
import { Link } from 'react-router';

import { PageHeader } from '@/components/layout/page-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs } from '@/components/ui/tabs';
import { useMe } from '@/features/auth/use-me';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';

import { useWebsiteSettings } from '../hooks';
import { type WebsiteConfig } from '../types';
import { useSchoolWebsiteHref } from '../use-website-domain';
import {
  type WebsiteSettingsFormState,
  useWebsiteSettingsForm,
} from './use-website-settings-form';
import { WebsitePreviewDialog } from './website-preview-dialog';

export type WebsiteSectionContext = {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
  majors: { code: string; name: string }[];
  teachers: { id: string; name: string; employmentType: string | null; photoUrl: string | null }[];
  extracurriculars: { id: string; name: string; coachName: string; isMandatory: boolean }[];
  schoolName: string;
  schoolSlug: string | null;
  initialConfig: WebsiteConfig;
};

function WebsiteSectionForm({
  initialConfig,
  majors,
  teachers,
  extracurriculars,
  canManage,
  schoolName,
  schoolSlug,
  initialTab,
  websiteHref,
  onTabChange,
  hideSaveBar,
  tabsList,
  children,
  afterForm,
  useTabs = true,
}: {
  initialConfig: WebsiteConfig;
  majors: { code: string; name: string }[];
  teachers: { id: string; name: string; employmentType: string | null; photoUrl: string | null }[];
  extracurriculars: { id: string; name: string; coachName: string; isMandatory: boolean }[];
  canManage: boolean;
  schoolName: string;
  schoolSlug: string | null;
  initialTab?: string;
  websiteHref?: string;
  onTabChange?: (nextTab: string) => void;
  hideSaveBar?: boolean | ((settings: WebsiteSettingsFormState) => boolean);
  tabsList?: (ctx: WebsiteSectionContext) => ReactNode;
  children: (ctx: WebsiteSectionContext) => ReactNode;
  afterForm?: (ctx: WebsiteSectionContext) => ReactNode;
  useTabs?: boolean;
}) {
  const settings = useWebsiteSettingsForm({ initialConfig, majors, initialTab, websiteHref });
  const { updateMut, hasUnsavedChanges, tab, setTab, majorUrlError, handleSubmit, onSubmit } =
    settings;

  useUnsavedChanges(canManage && hasUnsavedChanges && !updateMut.isPending);

  const shouldHideSaveBar =
    typeof hideSaveBar === 'function' ? hideSaveBar(settings) : Boolean(hideSaveBar);

  const ctx: WebsiteSectionContext = {
    settings,
    canManage,
    majors,
    teachers,
    extracurriculars,
    schoolName,
    schoolSlug,
    initialConfig,
  };

  const handleTabChange = (nextTab: string) => {
    setTab(nextTab);
    onTabChange?.(nextTab);
  };

  const formEl = (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {(updateMut.error || majorUrlError) && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{majorUrlError ?? updateMut.error?.message}</AlertDescription>
        </Alert>
      )}

      {children(ctx)}

      {canManage && !shouldHideSaveBar && (
        <div
          className={
            hasUnsavedChanges
              ? 'sticky bottom-3 z-30 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-background/95 px-4 py-3 shadow-lg backdrop-blur'
              : 'flex justify-end'
          }
        >
          {hasUnsavedChanges && (
            <span className="text-sm font-medium text-foreground">
              Ada perubahan yang belum disimpan.
            </span>
          )}
          <Button type="submit" disabled={updateMut.isPending}>
            {updateMut.isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {hasUnsavedChanges ? 'Simpan Perubahan Sekarang' : 'Simpan pengaturan website'}
          </Button>
        </div>
      )}
    </form>
  );

  if (!useTabs) {
    return (
      <div className="flex flex-col gap-6">
        {formEl}
        {afterForm?.(ctx)}
      </div>
    );
  }

  return (
    <Tabs value={tab} onValueChange={handleTabChange} className="flex flex-col gap-6">
      {tabsList?.(ctx)}
      {formEl}
      {afterForm?.(ctx)}
    </Tabs>
  );
}

export function WebsiteSectionShell({
  title,
  description,
  initialTab,
  onTabChange,
  hideSaveBar,
  tabsList,
  children,
  afterForm,
  useTabs = true,
}: {
  title: string;
  description: string;
  initialTab?: string;
  onTabChange?: (nextTab: string) => void;
  hideSaveBar?: boolean | ((settings: WebsiteSettingsFormState) => boolean);
  tabsList?: (ctx: WebsiteSectionContext) => ReactNode;
  children: (ctx: WebsiteSectionContext) => ReactNode;
  afterForm?: (ctx: WebsiteSectionContext) => ReactNode;
  useTabs?: boolean;
}) {
  const { data: me } = useMe();
  const canManage = !!me?.permissions.includes('blog.category.manage');
  const { data, isLoading, error } = useWebsiteSettings();
  const websiteLink = useSchoolWebsiteHref(data?.schoolSlug, canManage);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          websiteLink ? (
            <div className="flex flex-wrap items-center gap-2">
              <WebsitePreviewDialog href={websiteLink.href} external={websiteLink.external} />
              <Button asChild variant="outline">
                {websiteLink.external ? (
                  <a href={websiteLink.href} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Lihat website publik
                  </a>
                ) : (
                  <Link to={websiteLink.href} target="_blank" rel="noreferrer">
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Lihat website publik
                  </Link>
                )}
              </Button>
            </div>
          ) : undefined
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {isLoading || !data ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <WebsiteSectionForm
          key={`${JSON.stringify(data.config)}-${data.majors.length}`}
          initialConfig={data.config}
          majors={data.majors}
          teachers={data.teachers ?? []}
          extracurriculars={data.extracurriculars ?? []}
          canManage={canManage}
          schoolName={me?.school.name ?? 'sekolah'}
          schoolSlug={data.schoolSlug}
          initialTab={initialTab}
          websiteHref={websiteLink?.href}
          onTabChange={onTabChange}
          hideSaveBar={hideSaveBar}
          tabsList={tabsList}
          afterForm={afterForm}
          useTabs={useTabs}
        >
          {children}
        </WebsiteSectionForm>
      )}
    </div>
  );
}
