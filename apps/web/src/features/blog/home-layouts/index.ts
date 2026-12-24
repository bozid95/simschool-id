import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

import type { WebsiteLayoutPreset } from '../types';
import type { HomeLayoutProps } from './utils';

export { AnnouncementTicker } from './shared';
export type { HomeLayoutProps } from './utils';

export const CustomTemplateHomeLayout: LazyExoticComponent<ComponentType<HomeLayoutProps>> = lazy(
  () => import('./custom-template').then((m) => ({ default: m.CustomTemplateHomeLayout })),
);

export type CommunityThemeModule = {
  themeMeta?: {
    id: string;
    name: string;
    description?: string;
    author?: string;
  };
  default?: ComponentType<HomeLayoutProps>;
};

const communityModules = import.meta.glob<CommunityThemeModule>('./community/*.tsx', {
  eager: true,
});

export const COMMUNITY_REACT_LAYOUTS: Record<
  string,
  ComponentType<HomeLayoutProps>
> = Object.fromEntries(
  Object.values(communityModules)
    .filter((mod) => mod.themeMeta?.id && typeof mod.default === 'function')
    .map((mod) => [mod.themeMeta!.id, mod.default!]),
);

export const HOME_LAYOUTS: Record<
  WebsiteLayoutPreset,
  LazyExoticComponent<ComponentType<HomeLayoutProps>>
> = {
  classic: lazy(() => import('./classic').then((m) => ({ default: m.ClassicHomeLayout }))),
  'modern-split': lazy(() =>
    import('./modern-split').then((m) => ({ default: m.ModernSplitHomeLayout })),
  ),
  portal: lazy(() => import('./portal').then((m) => ({ default: m.PortalHomeLayout }))),
  vocational: lazy(() =>
    import('./vocational').then((m) => ({ default: m.VocationalHomeLayout })),
  ),
  madrasah: lazy(() => import('./madrasah').then((m) => ({ default: m.MadrasahHomeLayout }))),
  minimal: lazy(() => import('./minimal').then((m) => ({ default: m.MinimalHomeLayout }))),
  playful: lazy(() => import('./playful').then((m) => ({ default: m.PlayfulHomeLayout }))),
  prestige: lazy(() => import('./prestige').then((m) => ({ default: m.PrestigeHomeLayout }))),
  nature: lazy(() => import('./nature').then((m) => ({ default: m.NatureHomeLayout }))),
  gradient: lazy(() => import('./gradient').then((m) => ({ default: m.GradientHomeLayout }))),
  pkbm: lazy(() => import('./pkbm').then((m) => ({ default: m.PkbmHomeLayout }))),
  bento: lazy(() => import('./bento').then((m) => ({ default: m.BentoHomeLayout }))),
};
