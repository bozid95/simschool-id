import { z } from 'zod';

import { parseObjectConfigSafely } from '../../../common/module-config/module-config.js';
import {
  INSTITUTION_TYPES,
  type InstitutionType,
} from '../../../common/school/institution-type.js';

const BLOG_MEDIA_PATH_RE =
  /^\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)$/i;
const INSTITUTION_MEDIA_PATH_RE =
  /^\/api\/public\/institution\/media\/[0-9a-f-]{36}\.(webp|png|jpg)$/i;
const isUploadedMediaPath = (v: string) =>
  BLOG_MEDIA_PATH_RE.test(v) || INSTITUTION_MEDIA_PATH_RE.test(v);

const httpUrlOrNull = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || /^https?:\/\//i.test(v) || isUploadedMediaPath(v),
    'URL harus diawali http://, https://, atau hasil unggahan',
  )
  .transform((v) => (v === '' ? null : v))
  .nullable();

const optionalSocialUrl = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === '' || /^https?:\/\//i.test(v), 'URL harus diawali http:// atau https://')
  .default('');

const imageUrlOrWebp = (maxLen: number) =>
  z
    .string()
    .trim()
    .refine(
      (v) =>
        v === '' ||
        isUploadedMediaPath(v) ||
        (/^https?:\/\//i.test(v) && v.length <= 500) ||
        (v.startsWith('data:image/webp;base64,') && v.length <= maxLen),
      'Harus berupa URL http(s):// atau gambar hasil unggahan yang valid',
    )
    .transform((v) => (v === '' ? null : v))
    .nullable();

const heroSlideUrlSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (v) =>
      isUploadedMediaPath(v) ||
      (/^https?:\/\//i.test(v) && v.length <= 500) ||
      (v.startsWith('data:image/webp;base64,') && v.length <= 700_000),
    'Harus berupa URL http(s):// atau gambar hasil unggahan yang valid',
  );

export const majorMediaItemSchema = z.object({
  imageUrl: httpUrlOrNull.default(null),
  summary: z.string().trim().max(240).default(''),
});

export const WEBSITE_LAYOUT_PRESETS = [
  'classic',
  'modern-split',
  'portal',
  'vocational',
  'madrasah',
  'minimal',
  'playful',
  'prestige',
  'nature',
  'gradient',
  'pkbm',
  'bento',
  'liquid-glass',
  'dark-tech',
  'editorial',
  'neo-pop',
] as const;
export type WebsiteLayoutPreset = (typeof WEBSITE_LAYOUT_PRESETS)[number];

export { INSTITUTION_TYPES, type InstitutionType };

export const websiteHighlightItemSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(300).default(''),
});

export const websiteProgramItemSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(300).default(''),
  imageUrl: httpUrlOrNull.default(null),
});

export const websiteStaticPageSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(60),
  title: z.string().trim().min(1).max(100),
  content: z.string().max(30_000).default(''),
  showInNav: z.boolean().default(true),
});

export const websiteGalleryPhotoSchema = z.object({
  url: z
    .string()
    .trim()
    .refine((v) => /^https?:\/\//i.test(v) || BLOG_MEDIA_PATH_RE.test(v), 'URL foto tidak valid'),
  caption: z.string().trim().max(160).default(''),
});

export const websiteGalleryAlbumSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(300).default(''),
  date: z.string().trim().max(30).default(''),
  photos: z.array(websiteGalleryPhotoSchema).max(12).default([]),
});

const NAV_TARGET_RE =
  /^(group|home|sambutan|visi-misi|program|blog|galeri|ppdb|agenda|guru|ekskul|prestasi|unduhan|alumni|page:[a-z0-9]+(?:-[a-z0-9]+)*|https?:\/\/\S+)$/i;

export const websiteNavItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(40),
  target: z.string().trim().max(300).regex(NAV_TARGET_RE, 'Target menu tidak valid'),
  visible: z.boolean().default(true),
  parentId: z.string().trim().max(60).nullable().optional().default(null),
});

export const websiteAnnouncementSchema = z.object({
  enabled: z.boolean().default(false),
  text: z.string().trim().max(200).default(''),
  linkLabel: z.string().trim().max(40).default(''),
  linkUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === '' || v.startsWith('/') || /^https?:\/\//i.test(v),
      'URL tautan tidak valid',
    )
    .default(''),
  expiresAt: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal YYYY-MM-DD')
    .default(''),
});

export const websitePopupSchema = z.object({
  enabled: z.boolean().default(false),
  title: z.string().trim().max(120).default(''),
  imageUrl: imageUrlOrWebp(700_000).default(null),
  linkLabel: z.string().trim().max(40).default(''),
  linkUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === '' || v.startsWith('/') || /^https?:\/\//i.test(v),
      'URL tautan tidak valid',
    )
    .default(''),
  startsAt: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format YYYY-MM-DD')
    .default(''),
  endsAt: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format YYYY-MM-DD')
    .default(''),
});

export const DEFAULT_WEBSITE_HIGHLIGHTS = [
  {
    title: 'Pembelajaran Modern & Adaptif',
    description:
      'Kurikulum terstruktur yang selaras dengan perkembangan teknologi dan kebutuhan masa depan.',
  },
  {
    title: 'Pembinaan Prestasi & Bakat',
    description:
      'Pendampingan aktif lomba akademik, non-akademik, serta pengembangan karakter siswa.',
  },
  {
    title: 'Siap Melangkah ke Jenjang Berikutnya',
    description:
      'Bekal literasi, numerasi, keterampilan, dan karakter untuk melanjutkan pendidikan maupun berkarier.',
  },
  {
    title: 'Lingkungan Aman & Berkarakter',
    description:
      'Ekosistem sekolah yang kondusif, disiplin, dan menjunjung tinggi nilai integritas.',
  },
];

export const WEBSITE_EVENT_CATEGORIES = ['akademik', 'kesiswaan', 'libur', 'umum'] as const;
export type WebsiteEventCategory = (typeof WEBSITE_EVENT_CATEGORIES)[number];

export const websiteEventItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(120),
  startDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal YYYY-MM-DD'),
  endDate: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal YYYY-MM-DD')
    .default(''),
  time: z.string().trim().max(40).default(''),
  location: z.string().trim().max(120).default(''),
  category: z.enum(WEBSITE_EVENT_CATEGORIES).default('umum'),
  description: z.string().trim().max(400).default(''),
});

export const websiteTeacherProfileSchema = z.object({
  photoUrl: imageUrlOrWebp(350_000).default(null),
  roleTitle: z.string().trim().max(80).default(''),
  hidden: z.boolean().default(false),
});

export const websiteExtracurricularExtraSchema = z.object({
  photoUrl: imageUrlOrWebp(350_000).default(null),
  schedule: z.string().trim().max(80).default(''),
  description: z.string().trim().max(300).default(''),
  hidden: z.boolean().default(false),
});

export const websiteCustomExtracurricularSchema = z.object({
  id: z.string().trim().min(1).max(60),
  name: z.string().trim().min(1).max(80),
  coachName: z.string().trim().max(80).default(''),
  schedule: z.string().trim().max(80).default(''),
  isMandatory: z.boolean().default(false),
  description: z.string().trim().max(300).default(''),
  photoUrl: imageUrlOrWebp(350_000).default(null),
});

export const WEBSITE_ACHIEVEMENT_LEVELS = [
  'sekolah',
  'kecamatan',
  'kabupaten',
  'provinsi',
  'nasional',
  'internasional',
] as const;
export type WebsiteAchievementLevel = (typeof WEBSITE_ACHIEVEMENT_LEVELS)[number];

export const websiteAchievementItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(140),
  studentOrTeam: z.string().trim().max(120).default(''),
  level: z.enum(WEBSITE_ACHIEVEMENT_LEVELS).default('kabupaten'),
  year: z.string().trim().max(10).default(''),
  category: z.string().trim().max(60).default(''),
  description: z.string().trim().max(300).default(''),
  photoUrl: imageUrlOrWebp(350_000).default(null),
});

export const websitePartnerItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  name: z.string().trim().min(1).max(100),
  logoUrl: imageUrlOrWebp(250_000).default(null),
  category: z.string().trim().max(60).default(''),
  websiteUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === '' || /^https?:\/\//i.test(v), 'URL harus diawali http:// atau https://')
    .default(''),
});

export const websiteDownloadItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(140),
  category: z.string().trim().max(60).default(''),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => /^https?:\/\//i.test(v), 'URL dokumen harus diawali http:// atau https://'),
  description: z.string().trim().max(240).default(''),
  publishedDate: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal YYYY-MM-DD')
    .default(''),
});

export const installedThemeItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(320).default(''),
  authorName: z.string().trim().max(80).default('Komunitas'),
  category: z.string().trim().max(30).default('umum'),
  baseLayout: z.enum(WEBSITE_LAYOUT_PRESETS).default('classic'),
  primaryColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#172554'),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#d97706'),
  customHtml: z.string().max(40_000).default(''),
  customCss: z.string().max(20_000).default(''),
  customHeaderHtml: z.string().max(15_000).default(''),
  customFooterHtml: z.string().max(15_000).default(''),
});

export type InstalledThemeItem = z.infer<typeof installedThemeItemSchema>;

export const websiteTestimonialItemSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(100),
  role: z.string().trim().max(100).default(''),
  quote: z.string().trim().min(1).max(500),
  photoUrl: imageUrlOrWebp(350_000).default(null),
});

export const websiteFaqItemSchema = z.object({
  id: z.string().trim().min(1).max(64),
  question: z.string().trim().min(1).max(200),
  answer: z.string().trim().min(1).max(1000),
});

export const websiteAlumniItemSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(100),
  graduationYear: z.string().trim().max(16).default(''),
  activity: z.enum(['WORKING', 'STUDYING', 'ENTREPRENEUR', 'SEEKING', 'OTHER']).default('WORKING'),
  institution: z.string().trim().max(150).default(''),
  position: z.string().trim().max(120).default(''),
});

export const websiteConfigSchema = z.object({
  layoutPreset: z.enum(WEBSITE_LAYOUT_PRESETS).default('classic'),
  institutionType: z.enum(INSTITUTION_TYPES).default('smk'),
  tagline: z.string().trim().max(160).default('Mencetak Generasi Unggul dan Berkarakter'),
  heroTitle: z.string().trim().max(160).default(''),
  heroSubtitle: z
    .string()
    .trim()
    .max(500)
    .default('Selamat datang di portal resmi informasi, berita, dan pengumuman sekolah.'),
  heroImageUrl: imageUrlOrWebp(700_000).default(null),
  heroImages: z.array(heroSlideUrlSchema).max(5).default([]),
  principalName: z.string().trim().max(120).default(''),
  principalTitle: z.string().trim().max(80).default('Kepala Sekolah'),
  principalPhotoUrl: imageUrlOrWebp(350_000).default(null),
  principalMessage: z.string().trim().max(5000).default(''),
  vision: z.string().trim().max(1000).default(''),
  missions: z.array(z.string().trim().min(1).max(300)).max(15).default([]),
  address: z.string().trim().max(400).default(''),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  phone: z.string().trim().max(60).default(''),
  email: z.string().trim().max(120).default(''),
  whatsappNumber: z.string().trim().max(30).default(''),
  whatsappMessage: z.string().trim().max(240).default(''),
  socialInstagram: optionalSocialUrl,
  socialYoutube: optionalSocialUrl,
  socialTiktok: optionalSocialUrl,
  socialFacebook: optionalSocialUrl,
  highlights: z.array(websiteHighlightItemSchema).max(6).default(DEFAULT_WEBSITE_HIGHLIGHTS),
  majorMedia: z.record(z.string().trim().max(30), majorMediaItemSchema).default({}),
  programsTitle: z.string().trim().max(60).default(''),
  programs: z.array(websiteProgramItemSchema).max(8).default([]),
  pages: z.array(websiteStaticPageSchema).max(10).default([]),
  albums: z.array(websiteGalleryAlbumSchema).max(12).default([]),
  navItems: z.array(websiteNavItemSchema).max(20).default([]),
  announcement: websiteAnnouncementSchema.default({
    enabled: false,
    text: '',
    linkLabel: '',
    linkUrl: '',
    expiresAt: '',
  }),
  popup: websitePopupSchema.default({
    enabled: false,
    title: '',
    imageUrl: null,
    linkLabel: '',
    linkUrl: '',
    startsAt: '',
    endsAt: '',
  }),
  events: z.array(websiteEventItemSchema).max(40).default([]),
  showTeachersPublic: z.boolean().default(false),
  teacherProfiles: z.record(z.string().max(64), websiteTeacherProfileSchema).default({}),
  showExtracurricularsPublic: z.boolean().default(true),
  extracurricularExtras: z
    .record(z.string().max(64), websiteExtracurricularExtraSchema)
    .default({}),
  customExtracurriculars: z.array(websiteCustomExtracurricularSchema).max(20).default([]),
  achievements: z.array(websiteAchievementItemSchema).max(30).default([]),
  partnersTitle: z.string().trim().max(80).default(''),
  partners: z.array(websitePartnerItemSchema).max(24).default([]),
  downloads: z.array(websiteDownloadItemSchema).max(30).default([]),
  showProfileVideoOnHome: z.boolean().default(true),
  profileVideoTitle: z.string().trim().max(120).default(''),
  profileVideoUrl: z.string().trim().max(300).default(''),
  showPpdbStepsOnHome: z.boolean().default(true),
  showTestimonialsOnHome: z.boolean().default(true),
  testimonials: z.array(websiteTestimonialItemSchema).max(12).default([]),
  showFaqOnHome: z.boolean().default(true),
  faqs: z.array(websiteFaqItemSchema).max(15).default([]),
  showAlumniPublic: z.boolean().default(false),
  featuredAlumni: z.array(websiteAlumniItemSchema).max(24).default([]),
  customHtml: z.string().max(40_000).default(''),
  customCss: z.string().max(20_000).default(''),
  customHeaderHtml: z.string().max(15_000).default(''),
  customFooterHtml: z.string().max(15_000).default(''),
  activeCommunityThemeId: z.string().trim().max(80).nullable().default(null),
  installedThemes: z.array(installedThemeItemSchema).max(12).default([]),
});

export type WebsiteConfig = z.infer<typeof websiteConfigSchema>;

export const DEFAULT_WEBSITE_CONFIG: WebsiteConfig = websiteConfigSchema.parse({});

export function parseWebsiteConfig(raw: unknown): WebsiteConfig {
  return parseObjectConfigSafely(websiteConfigSchema, raw, 'blog.website');
}
