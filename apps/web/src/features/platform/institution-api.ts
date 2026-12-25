import { api, apiUpload } from '@/lib/api';

export interface InstitutionPartnerItem {
  id: string;
  name: string;
  logoUrl: string | null;
  category: string;
  websiteUrl: string;
}

export interface InstitutionPortalSettings {
  name: string;
  tagline: string;
  description: string;
  primaryColor: string;
  logoUrl: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  address: string;
  phone: string;
  email: string;
  customDomain: string;
  useAsHomePage: boolean;
  partnersTitle?: string;
  partners?: InstitutionPartnerItem[];
}

export interface InstitutionPortalAdminView extends InstitutionPortalSettings {
  appDomain: string;
  appDomainIps: string[];
}

export interface PublicInstitutionSchoolItem {
  id: string;
  name: string;
  slug: string | null;
  institutionType: string;
  address: string | null;
  logoUrl: string | null;
  primaryColor: string | null;
  customDomain: string | null;
  hasWebsite: boolean;
  hasPpdb: boolean;
  activeStudents: number;
  latitude: number | null;
  longitude: number | null;
}

export interface PublicInstitutionPortal {
  settings: InstitutionPortalSettings;
  appDomain: string;
  schools: PublicInstitutionSchoolItem[];
}

function hasSeparateCustomDomain(customDomain: string | null): customDomain is string {
  if (!customDomain) return false;
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname.toLowerCase().replace(/\.$/, '') : '';
  return customDomain.toLowerCase().replace(/\.$/, '') !== currentHost;
}

export function schoolWebsiteHref(school: PublicInstitutionSchoolItem): {
  href: string;
  external: boolean;
} | null {
  if (!school.hasWebsite) return null;
  if (hasSeparateCustomDomain(school.customDomain)) {
    return { href: `https://${school.customDomain}/`, external: true };
  }
  if (school.slug) {
    return { href: `/site/${school.slug}`, external: false };
  }
  return null;
}

export function schoolPpdbHref(school: PublicInstitutionSchoolItem): {
  href: string;
  external: boolean;
} | null {
  if (!school.hasPpdb) return null;
  if (hasSeparateCustomDomain(school.customDomain)) {
    return { href: `https://${school.customDomain}/ppdb`, external: true };
  }
  if (school.slug) {
    return { href: `/site/${school.slug}/ppdb`, external: false };
  }
  return null;
}

export interface PublicInstitutionSummary {
  useAsHomePage: boolean;
  customDomain: string;
  schoolCount: number;
}

export function getPublicInstitutionSummary(): Promise<PublicInstitutionSummary> {
  return api.get<PublicInstitutionSummary>('/public/institution/summary');
}

export function getPublicInstitutionPortal(): Promise<PublicInstitutionPortal> {
  return api.get<PublicInstitutionPortal>('/public/institution');
}

export async function uploadInstitutionWebp(
  file: File,
  maxDimension: number,
  quality: number,
): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Browser tidak mendukung konversi gambar.');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', quality),
  );
  const uploadFile = blob ? new File([blob], 'image.webp', { type: 'image/webp' }) : file;
  const form = new FormData();
  form.append('file', uploadFile);
  const { url } = await apiUpload<{ url: string }>('/platform/institution/media', form);
  return url;
}

export async function convertFileToWebpDataUrl(
  file: File,
  maxDimension: number,
  quality: number,
): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Browser tidak mendukung konversi gambar.');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp;base64,')) {
    throw new Error('Browser ini tidak mendukung ekspor format WebP.');
  }
  return dataUrl;
}
