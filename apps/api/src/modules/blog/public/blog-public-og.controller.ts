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

@Public()
@Controller('public/blog/og')
export class BlogPublicOgController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=300')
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
    const canonical = `${origin}${reqPath.startsWith('/') ? reqPath : `/${reqPath}`}`;

    const sitePostMatch = /^\/site\/([^/]+)\/blog\/([^/]+)\/?$/i.exec(reqPath);
    const rootPostMatch = /^\/blog\/([^/]+)\/?$/i.exec(reqPath);
    const sitePageMatch = /^\/site\/([^/]+)\/p\/([^/]+)\/?$/i.exec(reqPath);
    const rootPageMatch = /^\/p\/([^/]+)\/?$/i.exec(reqPath);
    const siteHomeMatch = /^\/site\/([^/]+)(?:\/.*)?$/i.exec(reqPath);

    const slugHint = sitePostMatch?.[1] ?? sitePageMatch?.[1] ?? siteHomeMatch?.[1] ?? null;
    const postSlug = sitePostMatch?.[2] ?? rootPostMatch?.[1] ?? null;
    const pageSlug = sitePageMatch?.[2] ?? rootPageMatch?.[1] ?? null;
    const cleanHost = host.toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');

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
          customDomain: cleanHost,
          customDomainVerifiedAt: { not: null },
          status: 'ACTIVE',
        },
        select: schoolSelect,
      });
      if (!school) {
        school = await this.prisma.school.findFirst({
          where: { status: 'ACTIVE' },
          orderBy: { createdAt: 'asc' },
          select: schoolSelect,
        });
      }
    }

    if (!school) {
      return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>SIMSchool</title></head><body></body></html>`;
    }

    const cfg = parseWebsiteConfig(school.modules[0]?.config);
    let title = cfg.tagline ? `${school.name} — ${cfg.tagline}` : school.name;
    let description =
      cfg.heroSubtitle ||
      cfg.vision ||
      `Website resmi ${school.name}. Informasi profil dan berita terbaru.`;
    let image = toAbsoluteImageUrl(cfg.heroImageUrl || school.logoUrl, origin);
    let ogType = 'website';

    if (postSlug) {
      const post = await this.prisma.blogPost.findFirst({
        where: { schoolId: school.id, slug: postSlug, status: 'PUBLISHED' },
        select: { title: true, excerpt: true, coverImageUrl: true },
      });
      if (post) {
        title = `${post.title} — ${school.name}`;
        description = post.excerpt || description;
        image = toAbsoluteImageUrl(
          post.coverImageUrl || cfg.heroImageUrl || school.logoUrl,
          origin,
        );
        ogType = 'article';
      }
    } else if (pageSlug) {
      const page = cfg.pages.find((p) => p.slug === pageSlug);
      if (page) {
        title = `${page.title} — ${school.name}`;
        const cleaned = stripMarkup(page.content);
        if (cleaned) {
          description = cleaned.slice(0, 180);
        }
      }
    } else if (/\/galeri\/?$/i.test(reqPath)) {
      title = `Galeri Kegiatan — ${school.name}`;
      if (cfg.albums.length > 0) {
        const photoCount = cfg.albums.reduce((sum, album) => sum + album.photos.length, 0);
        description = `Dokumentasi kegiatan ${school.name}: ${cfg.albums.length} album dan ${photoCount} foto.`;
        const firstPhoto = cfg.albums.find((album) => album.photos.length > 0)?.photos[0]?.url;
        const absPhoto = toAbsoluteImageUrl(firstPhoto, origin);
        if (absPhoto) {
          image = absPhoto;
        }
      }
    } else if (/\/agenda\/?$/i.test(reqPath)) {
      title = `Agenda Sekolah — ${school.name}`;
      description =
        cfg.events.length > 0
          ? `Jadwal kegiatan dan agenda resmi ${school.name}: ${cfg.events.length} agenda terjadwal.`
          : `Jadwal kegiatan dan agenda resmi ${school.name}.`;
    } else if (/\/guru\/?$/i.test(reqPath)) {
      title = `Direktori Guru & PTK — ${school.name}`;
      description = `Mengenal tenaga pendidik dan kependidikan di ${school.name}.`;
    } else if (/\/ekskul\/?$/i.test(reqPath)) {
      title = `Ekstrakurikuler — ${school.name}`;
      description = `Beragam kegiatan ekstrakurikuler pengembangan bakat dan minat siswa di ${school.name}.`;
    } else if (/\/prestasi\/?$/i.test(reqPath)) {
      title = `Prestasi Sekolah — ${school.name}`;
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
    } else if (/\/unduhan\/?$/i.test(reqPath)) {
      title = `Dokumen Unduhan — ${school.name}`;
      description =
        cfg.downloads.length > 0
          ? `Pusat unduhan dokumen resmi ${school.name}: ${cfg.downloads.length} dokumen tersedia.`
          : `Pusat unduhan brosur, kalender pendidikan, dan dokumen resmi ${school.name}.`;
    }

    const imageMeta = image
      ? `<meta property="og:image" content="${escHtml(image)}"><meta name="twitter:image" content="${escHtml(image)}">`
      : '';

    return [
      '<!doctype html><html lang="id"><head><meta charset="utf-8">',
      `<title>${escHtml(title)}</title>`,
      `<meta name="description" content="${escHtml(description.slice(0, 200))}">`,
      `<meta property="og:type" content="${ogType}">`,
      `<meta property="og:site_name" content="${escHtml(school.name)}">`,
      `<meta property="og:title" content="${escHtml(title)}">`,
      `<meta property="og:description" content="${escHtml(description.slice(0, 200))}">`,
      `<meta property="og:url" content="${escHtml(canonical)}">`,
      imageMeta,
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${escHtml(title)}">`,
      `<meta name="twitter:description" content="${escHtml(description.slice(0, 200))}">`,
      '</head><body></body></html>',
    ].join('');
  }
}
