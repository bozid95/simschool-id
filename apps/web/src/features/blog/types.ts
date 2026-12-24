import type { InstitutionType } from '@/lib/institution';

export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export type BlogCategory = {
  id: string;
  name: string;
  slug: string;
  postCount: number;
};

export type BlogPostListItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  status: PostStatus;
  isPinned: boolean;
  publishedAt: string | null;
  updatedAt: string;
  category: { id: string; name: string; slug: string } | null;
  author: { id: string; name: string };
  viewCount?: number;
};

export type BlogPostDetail = BlogPostListItem & {
  content: string;
  createdAt: string;
};

export type PublicBlogSchool = {
  name: string;
  slug: string;
  logoUrl: string | null;
  primaryColor: string | null;
  accentColor: string | null;
  customDomain?: string | null;
};

export const POST_STATUS_LABELS: Record<PostStatus, string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Terbit',
  ARCHIVED: 'Arsip',
};

export function normalizeImageUrl(raw: string | null | undefined): string {
  if (!raw) return '';
  const url = raw.trim();
  if (/^\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)$/i.test(url)) {
    return url;
  }
  if (/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/i.test(url)) return url;
  if (!/^https?:\/\/\S+$/i.test(url)) return '';

  const fileMatch = /^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i.exec(url);
  if (fileMatch) {
    return `https://drive.google.com/thumbnail?id=${fileMatch[1]}&sz=w1600`;
  }
  const openMatch = /^https?:\/\/drive\.google\.com\/(?:open|uc)\?.*?\bid=([a-zA-Z0-9_-]+)/i.exec(
    url,
  );
  if (openMatch) {
    return `https://drive.google.com/thumbnail?id=${openMatch[1]}&sz=w1600`;
  }
  return url;
}

export type MajorMediaItem = {
  imageUrl: string | null;
  summary: string;
};

export type WebsiteLayoutPreset =
  | 'classic'
  | 'modern-split'
  | 'portal'
  | 'vocational'
  | 'madrasah'
  | 'minimal'
  | 'playful'
  | 'prestige'
  | 'nature'
  | 'gradient'
  | 'pkbm'
  | 'bento';

export type { InstitutionType } from '@/lib/institution';

export type WebsiteHighlightItem = {
  title: string;
  description: string;
};

export type WebsiteProgramItem = {
  title: string;
  description: string;
  imageUrl: string | null;
};

export type WebsiteStaticPage = {
  slug: string;
  title: string;
  content: string;
  showInNav: boolean;
};

export type WebsiteGalleryPhoto = {
  url: string;
  caption: string;
};

export type WebsiteGalleryAlbum = {
  id: string;
  title: string;
  description: string;
  date: string;
  photos: WebsiteGalleryPhoto[];
};

export type WebsiteNavItem = {
  id: string;
  label: string;
  target: string;
  visible: boolean;
  parentId?: string | null;
};

export type InstalledCommunityTheme = {
  id: string;
  name: string;
  description: string;
  authorName: string;
  category: string;
  baseLayout: WebsiteLayoutPreset;
  primaryColor: string;
  accentColor: string;
  customHtml?: string;
  customCss?: string;
  customHeaderHtml?: string;
  customFooterHtml?: string;
};

export type WebsitePopup = {
  enabled: boolean;
  title: string;
  imageUrl: string | null;
  linkLabel: string;
  linkUrl: string;
  startsAt: string;
  endsAt: string;
};

export type WebsiteAnnouncement = {
  enabled: boolean;
  text: string;
  linkLabel: string;
  linkUrl: string;
  expiresAt: string;
};

export type WebsiteEventItem = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  time: string;
  location: string;
  category: 'akademik' | 'kesiswaan' | 'libur' | 'umum';
  description: string;
};

export type WebsiteTeacherProfile = {
  photoUrl: string | null;
  roleTitle: string;
  hidden: boolean;
};

export type WebsiteExtracurricularExtra = {
  photoUrl: string | null;
  schedule: string;
  description: string;
  hidden: boolean;
};

export type WebsiteCustomExtracurricular = {
  id: string;
  name: string;
  coachName: string;
  schedule: string;
  isMandatory: boolean;
  description: string;
  photoUrl: string | null;
};

export type WebsiteAchievementItem = {
  id: string;
  title: string;
  studentOrTeam: string;
  level: 'sekolah' | 'kecamatan' | 'kabupaten' | 'provinsi' | 'nasional' | 'internasional';
  year: string;
  category: string;
  description: string;
  photoUrl: string | null;
};

export type WebsiteDownloadItem = {
  id: string;
  title: string;
  category: string;
  url: string;
  description: string;
  publishedDate: string;
};

export type WebsitePartnerItem = {
  id: string;
  name: string;
  logoUrl: string | null;
  category: string;
  websiteUrl: string;
};

export type PublicTeacherItem = {
  id: string;
  name: string;
  roleTitle: string;
  employmentType: string | null;
  photoUrl: string | null;
};

export type PublicExtracurricularItem = {
  id: string;
  name: string;
  coachName: string;
  isMandatory: boolean;
  schedule: string;
  description: string;
  photoUrl: string | null;
};

export type WebsiteConfig = {
  layoutPreset?: WebsiteLayoutPreset;
  institutionType?: InstitutionType;
  highlights?: WebsiteHighlightItem[];
  announcement?: WebsiteAnnouncement;
  popup?: WebsitePopup;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string | null;
  heroImages?: string[];
  principalName: string;
  principalTitle: string;
  principalPhotoUrl: string | null;
  principalMessage: string;
  vision: string;
  missions: string[];
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  phone: string;
  email: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  socialInstagram?: string;
  socialYoutube?: string;
  socialTiktok?: string;
  socialFacebook?: string;
  majorMedia: Record<string, MajorMediaItem>;
  programsTitle?: string;
  programs?: WebsiteProgramItem[];
  pages?: WebsiteStaticPage[];
  albums?: WebsiteGalleryAlbum[];
  navItems?: WebsiteNavItem[];
  events?: WebsiteEventItem[];
  showTeachersPublic?: boolean;
  teacherProfiles?: Record<string, WebsiteTeacherProfile>;
  showExtracurricularsPublic?: boolean;
  extracurricularExtras?: Record<string, WebsiteExtracurricularExtra>;
  customExtracurriculars?: WebsiteCustomExtracurricular[];
  achievements?: WebsiteAchievementItem[];
  downloads?: WebsiteDownloadItem[];
  partnersTitle?: string;
  partners?: WebsitePartnerItem[];
  customHtml?: string;
  customCss?: string;
  customHeaderHtml?: string;
  customFooterHtml?: string;
  activeCommunityThemeId?: string | null;
  installedThemes?: InstalledCommunityTheme[];
};

export type WebsiteSettingsResponse = {
  schoolSlug: string | null;
  config: WebsiteConfig;
  majors: { code: string; name: string }[];
  teachers?: { id: string; name: string; employmentType: string | null; photoUrl: string | null }[];
  extracurriculars?: { id: string; name: string; coachName: string; isMandatory: boolean }[];
};

export type PublicWebsiteHome = {
  school: PublicBlogSchool;
  website: WebsiteConfig;
  stats: {
    activeStudents: number;
    classrooms: number;
    majors: number;
    publishedPosts: number;
    activeAcademicYear: string | null;
  };
  majors: { code: string; name: string; imageUrl: string | null; summary: string }[];
  pinnedPosts: BlogPostListItem[];
  latestPosts: BlogPostListItem[];
  categories: { name: string; slug: string }[];
  ppdbOpen?: boolean;
  ppdbHomeOpen?: boolean;
  publicTeachers?: PublicTeacherItem[];
  publicExtracurriculars?: PublicExtracurricularItem[];
};
