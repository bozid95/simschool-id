import { Controller, Get, Header, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '../../../common/decorators/public.decorator.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { parseWebsiteConfig } from '../website/website-config.js';

function escHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toAbsoluteImageUrl(raw: string | null | undefined, origin: string): string {
  if (!raw) return '';
  const url = raw.trim();
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return `${origin}${url}`;
  return '';
}

function stripMarkup(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[#>*+-]+\s+/gm, '')
    .replace(/[*_~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function safeJsonLd(payload: Record<string, unknown>): string {
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

const PUBLIC_NAV_LINKS = [
  { path: '/', label: 'Beranda' },
  { path: '/blog', label: 'Berita' },
  { path: '/agenda', label: 'Agenda' },
  { path: '/guru', label: 'Guru & PTK' },
  { path: '/ekskul', label: 'Ekstrakurikuler' },
  { path: '/prestasi', label: 'Prestasi' },
  { path: '/galeri', label: 'Galeri' },
  { path: '/unduhan', label: 'Unduhan' },
  { path: '/ppdb', label: 'PPDB' },
] as const;

type BreadcrumbEntry = { name: string; item: string };

function buildBreadcrumbList(entries: BreadcrumbEntry[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: entries.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

type InstitutionOgSettings = {
  name: string;
  tagline: string;
  description: string;
  logoUrl: string;
  heroImageUrl: string;
  address: string;
  phone: string;
  email: string;
  customDomain: string;
  useAsHomePage: boolean;
};

function readInstitutionOgSettings(raw: unknown): InstitutionOgSettings | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const str = (key: string) => (typeof obj[key] === 'string' ? obj[key].trim() : '');
  return {
    name: str('name'),
    tagline: str('tagline'),
    description: str('description'),
    logoUrl: str('logoUrl'),
    heroImageUrl: str('heroImageUrl'),
    address: str('address'),
    phone: str('phone'),
    email: str('email'),
    customDomain: str('customDomain')
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/\.$/, ''),
    useAsHomePage: obj.useAsHomePage === true,
  };
}

function renderInstitutionOgHtml(
  settings: InstitutionOgSettings,
  origin: string,
  canonical: string,
): string {
  const siteName = settings.name || 'Portal Lembaga Pendidikan';
  const title = settings.tagline ? `${siteName} — ${settings.tagline}` : siteName;
  const descShort = (
    settings.description ||
    settings.tagline ||
    `Portal resmi ${siteName}. Informasi unit sekolah, profil lembaga, dan layanan pendidikan digital.`
  ).slice(0, 200);
  const logoAbs = toAbsoluteImageUrl(settings.logoUrl, origin);
  const image = logoAbs || toAbsoluteImageUrl(settings.heroImageUrl, origin);

  const orgNode: Record<string, unknown> = {
    '@type': 'EducationalOrganization',
    name: siteName,
    url: canonical,
    description: descShort,
    ...(logoAbs ? { logo: logoAbs } : {}),
    ...(image ? { image } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.address,
            addressCountry: 'ID',
          },
        }
      : {}),
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [orgNode, buildBreadcrumbList([{ name: siteName, item: canonical }])],
  };

  const imageMeta = image
    ? `<meta property="og:image" content="${escHtml(image)}"><meta property="og:image:alt" content="${escHtml(title)}"><meta name="twitter:image" content="${escHtml(image)}">`
    : '';

  return [
    '<!doctype html><html lang="id"><head><meta charset="utf-8">',
    `<title>${escHtml(title)}</title>`,
    `<link rel="canonical" href="${escHtml(canonical)}">`,
    '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">',
    `<meta name="description" content="${escHtml(descShort)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${escHtml(siteName)}">`,
    `<meta property="og:title" content="${escHtml(title)}">`,
    `<meta property="og:description" content="${escHtml(descShort)}">`,
    `<meta property="og:url" content="${escHtml(canonical)}">`,
    imageMeta,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escHtml(title)}">`,
    `<meta name="twitter:description" content="${escHtml(descShort)}">`,
    `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`,
    '</head><body>',
    `<main><h1>${escHtml(siteName)}</h1><p>${escHtml(descShort)}</p></main>`,
    '</body></html>',
  ].join('');
}

@Public()
@Controller('public/blog/og')
export class BlogPublicOgController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=60')
  async renderOg(@Query('path') rawPath: string | undefined, @Req() req: Request): Promise<string> {
    const reqPath = (rawPath || '/').split('?')[0] || '/';
    const proto =
      String(req.headers['x-forwarded-proto'] || 'https')
        .split(',')[0]
        .trim() || 'https';
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost')
      .split(',')[0]
      .trim();
    const origin = `${proto}://${host}`;
    const normalizedPath = reqPath.startsWith('/') ? reqPath : `/${reqPath}`;
    const canonical = `${origin}${normalizedPath}`;
    const cleanHost = host.toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
    const apexHost = cleanHost.replace(/^www\./, '');
    const hostCandidates = cleanHost === apexHost ? [cleanHost] : [cleanHost, apexHost];

    const isInstitutionRoute = /^\/lembaga\/?$/i.test(normalizedPath);
    const isRootRoute = normalizedPath === '/';

    if (isInstitutionRoute) {
      const row = await this.prisma.platformSetting?.findUnique({
        where: { key: 'institution_portal' },
      });
      const inst = readInstitutionOgSettings(row?.value);
      if (inst) {
        return renderInstitutionOgHtml(inst, origin, canonical);
      }
    }

    const sitePostMatch = /^\/site\/([^/]+)\/blog\/([^/]+)\/?$/i.exec(reqPath);
    const rootPostMatch = /^\/blog\/([^/]+)\/?$/i.exec(reqPath);
    const sitePageMatch = /^\/site\/([^/]+)\/p\/([^/]+)\/?$/i.exec(reqPath);
    const rootPageMatch = /^\/p\/([^/]+)\/?$/i.exec(reqPath);
    const siteHomeMatch = /^\/site\/([^/]+)(?:\/.*)?$/i.exec(reqPath);

    const slugHint = sitePostMatch?.[1] ?? sitePageMatch?.[1] ?? siteHomeMatch?.[1] ?? null;
    const postSlug = sitePostMatch?.[2] ?? rootPostMatch?.[1] ?? null;
    const pageSlug = sitePageMatch?.[2] ?? rootPageMatch?.[1] ?? null;
    const basePath = slugHint ? `/site/${slugHint}` : '';
    const homeUrl = `${origin}${basePath || '/'}`;

    const schoolSelect = {
      id: true,
      name: true,
      logoUrl: true,
      modules: { where: { moduleKey: 'blog' }, select: { config: true }, take: 1 },
    };

    let school;
    if (slugHint) {
      school = await this.prisma.school.findFirst({
        where: { slug: slugHint.toLowerCase(), status: 'ACTIVE' },
        select: schoolSelect,
      });
    } else {
      school = await this.prisma.school.findFirst({
        where: {
          customDomain: hostCandidates.length === 1 ? cleanHost : { in: hostCandidates },
          customDomainVerifiedAt: { not: null },
          status: 'ACTIVE',
        },
        select: schoolSelect,
      });
      if (!school && isRootRoute) {
        const row = await this.prisma.platformSetting?.findUnique({
          where: { key: 'institution_portal' },
        });
        const inst = readInstitutionOgSettings(row?.value);
        const instApex = inst?.customDomain.replace(/^www\./, '') ?? '';
        if (inst && (inst.useAsHomePage || (instApex && instApex === apexHost))) {
          return renderInstitutionOgHtml(inst, origin, canonical);
        }
      }
      if (!school) {
        school = await this.prisma.school.findFirst({
          where: { status: 'ACTIVE' },
          orderBy: { createdAt: 'asc' },
          select: schoolSelect,
        });
      }
    }

    if (!school) {
      return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>SIMSchool</title><meta name="robots" content="noindex, nofollow"></head><body><main><h1>SIMSchool</h1></main></body></html>`;
    }

    const cfg = parseWebsiteConfig(school.modules[0]?.config);
    const logoAbs = toAbsoluteImageUrl(school.logoUrl, origin);
    const heroAbs = toAbsoluteImageUrl(cfg.heroImageUrl, origin);
    let title = cfg.tagline ? `${school.name} — ${cfg.tagline}` : school.name;
    let heading = school.name;
    let description =
      cfg.heroSubtitle ||
      cfg.vision ||
      `Website resmi ${school.name}. Informasi profil dan berita terbaru.`;
    let excerpt = '';
    let image = logoAbs || heroAbs;
    let ogType = 'website';

    const subPath = basePath ? normalizedPath.slice(basePath.length) || '/' : normalizedPath;
    const isHome = subPath === '/' || subPath === '';
    const breadcrumbs: BreadcrumbEntry[] = [{ name: school.name, item: homeUrl }];
    let primaryNode: Record<string, unknown> | null = null;

    if (postSlug) {
      const post = await this.prisma.blogPost.findFirst({
        where: { schoolId: school.id, slug: postSlug, status: 'PUBLISHED' },
        select: {
          title: true,
          excerpt: true,
          content: true,
          coverImageUrl: true,
          publishedAt: true,
          updatedAt: true,
        },
      });
      if (post) {
        title = `${post.title} — ${school.name}`;
        heading = post.title;
        const bodyText = stripMarkup(post.content || '');
        description = post.excerpt || bodyText.slice(0, 200) || description;
        excerpt = bodyText.slice(0, 400);
        image = toAbsoluteImageUrl(post.coverImageUrl, origin) || logoAbs || heroAbs;
        ogType = 'article';
        breadcrumbs.push(
          { name: 'Berita', item: `${origin}${basePath}/blog` },
          { name: post.title, item: canonical },
        );
        primaryNode = {
          '@type': 'NewsArticle',
          headline: post.title,
          description: description.slice(0, 200),
          ...(image ? { image } : {}),
          ...(post.publishedAt ? { datePublished: post.publishedAt.toISOString() } : {}),
          ...(post.updatedAt
            ? { dateModified: post.updatedAt.toISOString() }
            : post.publishedAt
              ? { dateModified: post.publishedAt.toISOString() }
              : {}),
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          publisher: {
            '@type': 'EducationalOrganization',
            name: school.name,
            ...(logoAbs ? { logo: { '@type': 'ImageObject', url: logoAbs } } : {}),
          },
          inLanguage: 'id-ID',
        };
      }
    } else if (pageSlug) {
      const page = cfg.pages.find((p) => p.slug === pageSlug);
      if (page) {
        title = `${page.title} — ${school.name}`;
        heading = page.title;
        const cleaned = stripMarkup(page.content);
        if (cleaned) {
          description = cleaned.slice(0, 180);
          excerpt = cleaned.slice(0, 400);
        }
        breadcrumbs.push({ name: page.title, item: canonical });
      }
    } else if (/\/blog\/?$/i.test(reqPath)) {
      title = `Berita & Artikel — ${school.name}`;
      heading = 'Berita & Artikel';
      description = `Berita terbaru, pengumuman, dan artikel resmi dari ${school.name}.`;
      breadcrumbs.push({ name: heading, item: canonical });
    } else if (/\/galeri\/?$/i.test(reqPath)) {
      title = `Galeri Kegiatan — ${school.name}`;
      heading = 'Galeri Kegiatan';
      if (cfg.albums.length > 0) {
        const photoCount = cfg.albums.reduce((sum, album) => sum + album.photos.length, 0);
        description = `Dokumentasi kegiatan ${school.name}: ${cfg.albums.length} album dan ${photoCount} foto.`;
        const firstPhoto = cfg.albums.find((album) => album.photos.length > 0)?.photos[0]?.url;
        const absPhoto = toAbsoluteImageUrl(firstPhoto, origin);
        if (absPhoto) {
          image = absPhoto;
        }
      }
      breadcrumbs.push({ name: heading, item: canonical });
    } else if (/\/agenda\/?$/i.test(reqPath)) {
      title = `Agenda Sekolah — ${school.name}`;
      heading = 'Agenda Sekolah';
      description =
        cfg.events.length > 0
          ? `Jadwal kegiatan dan agenda resmi ${school.name}: ${cfg.events.length} agenda terjadwal.`
          : `Jadwal kegiatan dan agenda resmi ${school.name}.`;
      breadcrumbs.push({ name: heading, item: canonical });
    } else if (/\/guru\/?$/i.test(reqPath)) {
      title = `Direktori Guru & PTK — ${school.name}`;
      heading = 'Direktori Guru & PTK';
      description = `Mengenal tenaga pendidik dan kependidikan di ${school.name}.`;
      breadcrumbs.push({ name: heading, item: canonical });
    } else if (/\/ekskul\/?$/i.test(reqPath)) {
      title = `Ekstrakurikuler — ${school.name}`;
      heading = 'Ekstrakurikuler';
      description = `Beragam kegiatan ekstrakurikuler pengembangan bakat dan minat siswa di ${school.name}.`;
      breadcrumbs.push({ name: heading, item: canonical });
    } else if (/\/prestasi\/?$/i.test(reqPath)) {
      title = `Prestasi Sekolah — ${school.name}`;
      heading = 'Prestasi Sekolah';
      if (cfg.achievements.length > 0) {
        description = `Rekam jejak prestasi siswa dan sekolah ${school.name}: ${cfg.achievements.length} penghargaan akademik dan non-akademik.`;
        const firstPhoto = cfg.achievements.find((a) => Boolean(a.photoUrl))?.photoUrl;
        const absPhoto = toAbsoluteImageUrl(firstPhoto, origin);
        if (absPhoto) {
          image = absPhoto;
        }
      } else {
        description = `Rekam jejak prestasi akademik dan non-akademik ${school.name}.`;
      }
      breadcrumbs.push({ name: heading, item: canonical });
    } else if (/\/unduhan\/?$/i.test(reqPath)) {
      title = `Dokumen Unduhan — ${school.name}`;
      heading = 'Dokumen Unduhan';
      description =
        cfg.downloads.length > 0
          ? `Pusat unduhan dokumen resmi ${school.name}: ${cfg.downloads.length} dokumen tersedia.`
          : `Pusat unduhan brosur, kalender pendidikan, dan dokumen resmi ${school.name}.`;
      breadcrumbs.push({ name: heading, item: canonical });
    } else if (/\/ppdb\/?$/i.test(reqPath)) {
      title = `PPDB Online — ${school.name}`;
      heading = 'PPDB Online';
      description = `Informasi dan pendaftaran peserta didik baru di ${school.name}.`;
      breadcrumbs.push({ name: heading, item: canonical });
    }

    const descShort = description.slice(0, 200);
    if (!primaryNode) {
      if (isHome) {
        primaryNode = {
          '@type': 'School',
          name: school.name,
          url: canonical,
          description: descShort,
          ...(logoAbs ? { logo: logoAbs } : {}),
          ...(image ? { image } : {}),
          ...(cfg.phone ? { telephone: cfg.phone } : {}),
          ...(cfg.email ? { email: cfg.email } : {}),
          ...(cfg.address
            ? {
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: cfg.address,
                  addressCountry: 'ID',
                },
              }
            : {}),
        };
      } else {
        const isCollection = /\/(blog|agenda|guru|ekskul|prestasi|galeri|unduhan)\/?$/i.test(
          reqPath,
        );
        primaryNode = {
          '@type': isCollection ? 'CollectionPage' : 'WebPage',
          name: heading,
          description: descShort,
          url: canonical,
          inLanguage: 'id-ID',
        };
      }
    }

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [primaryNode, buildBreadcrumbList(breadcrumbs)],
    };

    const imageMeta = image
      ? `<meta property="og:image" content="${escHtml(image)}"><meta property="og:image:alt" content="${escHtml(title)}"><meta name="twitter:image" content="${escHtml(image)}">`
      : '';
    const excerptHtml =
      excerpt && excerpt !== descShort ? `<article><p>${escHtml(excerpt)}</p></article>` : '';
    const navHtml = PUBLIC_NAV_LINKS.map((item) => {
      const href = item.path === '/' ? `${basePath || '/'}` : `${basePath}${item.path}`;
      return `<li><a href="${escHtml(href)}">${escHtml(item.label)}</a></li>`;
    }).join('');

    return [
      '<!doctype html><html lang="id"><head><meta charset="utf-8">',
      `<title>${escHtml(title)}</title>`,
      `<link rel="canonical" href="${escHtml(canonical)}">`,
      '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">',
      `<meta name="description" content="${escHtml(descShort)}">`,
      `<meta property="og:type" content="${ogType}">`,
      `<meta property="og:site_name" content="${escHtml(school.name)}">`,
      `<meta property="og:title" content="${escHtml(title)}">`,
      `<meta property="og:description" content="${escHtml(descShort)}">`,
      `<meta property="og:url" content="${escHtml(canonical)}">`,
      imageMeta,
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${escHtml(title)}">`,
      `<meta name="twitter:description" content="${escHtml(descShort)}">`,
      `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`,
      '</head><body>',
      `<main><h1>${escHtml(heading)}</h1><p>${escHtml(descShort)}</p>${excerptHtml}`,
      `<nav aria-label="Navigasi Sekolah"><ul>${navHtml}</ul></nav>`,
      '</main>',
      '<footer><p>Ditenagai oleh <a href="https://simschool.web.id/">simschool.web.id</a></p></footer>',
      '</body></html>',
    ].join('');
  }
}
