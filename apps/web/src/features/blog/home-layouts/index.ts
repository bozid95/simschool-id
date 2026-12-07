import type { ComponentType } from 'react';

import type { WebsiteLayoutPreset } from '../types';
import { ClassicHomeLayout } from './classic';
import { GradientHomeLayout } from './gradient';
import { MadrasahHomeLayout } from './madrasah';
import { MinimalHomeLayout } from './minimal';
import { ModernSplitHomeLayout } from './modern-split';
import { NatureHomeLayout } from './nature';
import { PlayfulHomeLayout } from './playful';
import { PortalHomeLayout } from './portal';
import { PrestigeHomeLayout } from './prestige';
import type { HomeLayoutProps } from './utils';
import { VocationalHomeLayout } from './vocational';

export { AnnouncementTicker } from './shared';
export type { HomeLayoutProps } from './utils';

export const HOME_LAYOUTS: Record<WebsiteLayoutPreset, ComponentType<HomeLayoutProps>> = {
  classic: ClassicHomeLayout,
  'modern-split': ModernSplitHomeLayout,
  portal: PortalHomeLayout,
  vocational: VocationalHomeLayout,
  madrasah: MadrasahHomeLayout,
  minimal: MinimalHomeLayout,
  playful: PlayfulHomeLayout,
  prestige: PrestigeHomeLayout,
  nature: NatureHomeLayout,
  gradient: GradientHomeLayout,
};
