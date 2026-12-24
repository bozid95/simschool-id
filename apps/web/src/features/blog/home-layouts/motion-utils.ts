import type { WebsiteLayoutPreset } from '../types';

export type MotionPreset = 'classic' | 'editorial' | 'snap' | 'spring';

export function getMotionPreset(preset: WebsiteLayoutPreset): MotionPreset {
  switch (preset) {
    case 'prestige':
    case 'madrasah':
    case 'minimal':
    case 'portal':
      return 'editorial';
    case 'vocational':
      return 'snap';
    case 'playful':
    case 'nature':
      return 'spring';
    default:
      return 'classic';
  }
}
