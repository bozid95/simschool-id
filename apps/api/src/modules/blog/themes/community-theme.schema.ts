import { z } from 'zod';

import { INSTITUTION_TYPES } from '../../../common/school/institution-type.js';
import { WEBSITE_LAYOUT_PRESETS } from '../website/website-config.js';

export const COMMUNITY_THEME_CATEGORIES = [
  'umum',
  'sma-smk',
  'madrasah',
  'sd-tk',
  'adiwiyata',
] as const;

export type CommunityThemeCategory = (typeof COMMUNITY_THEME_CATEGORIES)[number];

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Warna harus format hex 6 digit, contoh #1e3a8a')
  .transform((v) => v.toLowerCase());

const optionalHttpUrl = z
  .string()
  .trim()
  .max(240)
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'URL harus diawali http:// atau https://')
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .optional()
  .default(null);

const previewImageItem = z
  .string()
  .trim()
  .max(360_000, 'Ukuran satu gambar pratinjau terlalu besar')
  .refine(
    (v) =>
      /^https?:\/\/\S+$/i.test(v) ||
      /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(v),
    'Gambar pratinjau harus berupa URL gambar atau unggahan JPG/PNG/WebP',
  );

export const submitCommunityThemeSchema = z.object({
  format: z.literal('simschool-theme-v1').optional().default('simschool-theme-v1'),
  name: z.string().trim().min(3, 'Nama tema minimal 3 karakter').max(80),
  description: z.string().trim().min(10, 'Deskripsi minimal 10 karakter').max(320),
  authorName: z.string().trim().min(2, 'Nama pembuat minimal 2 karakter').max(80),
  authorUrl: optionalHttpUrl,
  category: z.enum(COMMUNITY_THEME_CATEGORIES).default('umum'),
  baseLayout: z.enum(WEBSITE_LAYOUT_PRESETS),
  institutionType: z.enum(INSTITUTION_TYPES).optional().default('smk'),
  primaryColor: hexColor,
  accentColor: hexColor,
  tagline: z.string().trim().max(160).optional().default(''),
  heroSubtitle: z.string().trim().max(320).optional().default(''),
  previewImages: z
    .array(previewImageItem)
    .max(5, 'Maksimal 5 gambar pratinjau')
    .optional()
    .default([]),
  customHtml: z.string().max(40_000, 'Kode HTML maksimal 40.000 karakter').optional().default(''),
  customCss: z.string().max(20_000, 'Kode CSS maksimal 20.000 karakter').optional().default(''),
  customHeaderHtml: z.string().max(15_000).optional().default(''),
  customFooterHtml: z.string().max(15_000).optional().default(''),
});

export type SubmitCommunityThemeInput = z.infer<typeof submitCommunityThemeSchema>;

export const updateCommunityThemeStatusSchema = z.object({
  status: z.enum(['PUBLISHED', 'PENDING', 'HIDDEN']),
});

export function buildDownloadableThemeJson(input: {
  name: string;
  description: string;
  authorName: string;
  authorUrl: string | null;
  category: string;
  baseLayout: string;
  institutionType?: string;
  primaryColor: string;
  accentColor: string;
  tagline?: string;
  heroSubtitle?: string;
  previewImages?: string[];
  customHtml?: string;
  customCss?: string;
  customHeaderHtml?: string;
  customFooterHtml?: string;
}) {
  return {
    format: 'simschool-theme-v1' as const,
    name: input.name,
    description: input.description,
    authorName: input.authorName,
    ...(input.authorUrl ? { authorUrl: input.authorUrl } : {}),
    category: input.category,
    baseLayout: input.baseLayout,
    ...(input.institutionType ? { institutionType: input.institutionType } : {}),
    primaryColor: input.primaryColor,
    accentColor: input.accentColor,
    ...(input.tagline ? { tagline: input.tagline } : {}),
    ...(input.heroSubtitle ? { heroSubtitle: input.heroSubtitle } : {}),
    ...(input.previewImages && input.previewImages.length > 0
      ? { previewImages: input.previewImages }
      : {}),
    ...(input.customHtml ? { customHtml: input.customHtml } : {}),
    ...(input.customCss ? { customCss: input.customCss } : {}),
    ...(input.customHeaderHtml ? { customHeaderHtml: input.customHeaderHtml } : {}),
    ...(input.customFooterHtml ? { customFooterHtml: input.customFooterHtml } : {}),
  };
}

export function slugifyThemeName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || 'tema-komunitas';
}
