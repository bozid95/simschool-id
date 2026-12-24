export type ColorPreset = {
  key: string;
  name: string;
  primary: string;
  accent: string;
};

export const DEFAULT_PRIMARY = '#1e3a8a';
export const DEFAULT_ACCENT = '#fbbf24';

export const COLOR_PRESETS: ColorPreset[] = [
  { key: 'navy', name: 'Biru Nusantara', primary: '#1e3a8a', accent: '#fbbf24' },
  { key: 'emerald', name: 'Hijau Zamrud', primary: '#065f46', accent: '#f59e0b' },
  { key: 'maroon', name: 'Merah Marun', primary: '#7f1d1d', accent: '#fbbf24' },
  { key: 'teal', name: 'Biru Laut', primary: '#0f766e', accent: '#f59e0b' },
  { key: 'indigo', name: 'Ungu Akademik', primary: '#3730a3', accent: '#38bdf8' },
  { key: 'slate', name: 'Abu Institusi', primary: '#1e293b', accent: '#f59e0b' },
];

const MANAGED_VARS = [
  '--primary',
  '--primary-foreground',
  '--ring',
  '--chart-1',
  '--secondary',
  '--secondary-foreground',
  '--accent',
  '--accent-foreground',
  '--sidebar',
  '--sidebar-accent',
  '--sidebar-border',
  '--sidebar-ring',
  '--sidebar-primary',
  '--sidebar-primary-foreground',
  '--chart-2',
] as const;

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

const INK_FOREGROUND = '#0f172a';
const WHITE_FOREGROUND = '#ffffff';

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relativeLuminanceFromRgb(r: number, g: number, b: number): number {
  const [lr, lg, lb] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrastRatio(lumA: number, lumB: number): number {
  const light = Math.max(lumA, lumB);
  const dark = Math.min(lumA, lumB);
  return (light + 0.05) / (dark + 0.05);
}

const WHITE_LUM = 1;
const INK_LUM = relativeLuminanceFromRgb(15, 23, 42);

/**
 * Returns a WCAG-compliant foreground color (`#ffffff` or `#0f172a`)
 * for text rendered on top of the given `#rrggbb` background color.
 */
export function getReadableForeground(bgHex: string): string {
  if (!HEX_RE.test(bgHex)) return WHITE_FOREGROUND;
  const [r, g, b] = hexToRgb(bgHex);
  const lum = relativeLuminanceFromRgb(r, g, b);
  return contrastRatio(lum, WHITE_LUM) >= contrastRatio(lum, INK_LUM)
    ? WHITE_FOREGROUND
    : INK_FOREGROUND;
}

export function applySchoolTheme(primaryColor?: string | null, accentColor?: string | null): void {
  const root = document.documentElement.style;
  for (const key of MANAGED_VARS) {
    root.removeProperty(key);
  }

  if (primaryColor && HEX_RE.test(primaryColor)) {
    const [r, g, b] = hexToRgb(primaryColor);
    const primaryLum = relativeLuminanceFromRgb(r, g, b);
    // Approximate luminance of `color-mix(in srgb, primary 8%, #ffffff)`
    const tintLum = relativeLuminanceFromRgb(
      r * 0.08 + 255 * 0.92,
      g * 0.08 + 255 * 0.92,
      b * 0.08 + 255 * 0.92,
    );
    const readableOnTint =
      contrastRatio(primaryLum, tintLum) >= 4.5 ? primaryColor : INK_FOREGROUND;

    root.setProperty('--primary', primaryColor);
    root.setProperty('--primary-foreground', getReadableForeground(primaryColor));
    root.setProperty('--ring', primaryColor);
    root.setProperty('--chart-1', primaryColor);
    root.setProperty('--secondary', `color-mix(in srgb, ${primaryColor} 8%, #ffffff)`);
    root.setProperty('--secondary-foreground', readableOnTint);
    root.setProperty('--accent', `color-mix(in srgb, ${primaryColor} 8%, #ffffff)`);
    root.setProperty('--accent-foreground', readableOnTint);
    root.setProperty('--sidebar', `color-mix(in srgb, ${primaryColor} 65%, #020617)`);
    root.setProperty('--sidebar-accent', primaryColor);
    root.setProperty('--sidebar-border', `color-mix(in srgb, ${primaryColor} 80%, #ffffff)`);
    root.setProperty('--sidebar-ring', primaryColor);
  }

  if (accentColor && HEX_RE.test(accentColor)) {
    root.setProperty('--sidebar-primary', accentColor);
    root.setProperty('--sidebar-primary-foreground', getReadableForeground(accentColor));
    root.setProperty('--chart-2', accentColor);
  }
}
