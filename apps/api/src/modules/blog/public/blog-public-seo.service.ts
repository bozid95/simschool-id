import { Injectable, NotFoundException } from '@nestjs/common';
import type { Request } from 'express';

import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { parseWebsiteConfig } from '../website/website-config.js';

const LANDING_HOSTS = new Set(['simschool.web.id', 'www.simschool.web.id']);

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function extractRequestOrigin(req: Request): { bareHost: string; origin: string } {
  const rawHostHeader = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const bareHost = rawHostHeader.toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  const rawProto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const proto = rawProto === 'http' ? 'http' : 'https';
  const origin = rawHostHeader ? `${proto}://${rawHostHeader}` : '';
  return { bareHost, origin };
}

@Injectable()
export class BlogPublicSeoService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveSchoolForSeo(req: Request) {
    const { bareHost, origin } = extractRequestOrigin(req);
    if (!bareHost || !origin || LANDING_HOSTS.has(bareHost)) {
      throw new NotFoundException('Gunakan berkas statis untuk domain utama');
    }

    const now = new Date();
    const activeBlogFilter = {
      status: 'ACTIVE' as const,
      modules: { some: { moduleKey: 'blog', enabled: true } },
      subscriptions: {
        some: {
          moduleKey: 'blog',
          status: 'ACTIVE' as const,
          startsAt: { lte: now },
          OR: [{ endsAt: null }, { endsAt: { gt: now } }],
        },
      },
    };

    const selectFields = {
      id: true,
      name: true,
      slug: true,
      modules: {
        where: { moduleKey: { in: ['blog', 'ppdb', 'guestbook'] } },
        select: { moduleKey: true, enabled: true, config: true },
      },
    } satisfies Prisma.SchoolSelect;

    let school = await this.prisma.school.findFirst({
      where: {
        customDomain: bareHost,
        customDomainVerifiedAt: { not: null },
        ...activeBlogFilter,
      },
      select: selectFields,
    });

    if (!school) {
      school = await this.prisma.school.findFirst({
        where: activeBlogFilter,
        orderBy: { createdAt: 'asc' },
        select: selectFields,
      });
    }

    if (!school) {
      throw new NotFoundException('Website sekolah tidak ditemukan');
    }

    const blogMod = school.modules.find((m) => m.moduleKey === 'blog');
    const ppdbEnabled = school.modules.some((m) => m.moduleKey === 'ppdb' && m.enabled);
    const guestbookEnabled = school.modules.some((m) => m.moduleKey === 'guestbook' && m.enabled);
    const website = parseWebsiteConfig(blogMod?.config);

    const posts = await this.prisma.blogPost.findMany({
      where: {
        schoolId: school.id,
        status: 'PUBLISHED',
        publishedAt: { lte: now },
      },
      orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
      take: 500,
      select: {
        slug: true,
        title: true,
        excerpt: true,
        publishedAt: true,
        updatedAt: true,
      },
    });

    return {
      origin,
      school,
      website,
      ppdbEnabled,
      guestbookEnabled,
      posts,
    };
  }

  async buildSitemapXml(req: Request): Promise<string> {
    const { origin, website, ppdbEnabled, guestbookEnabled, posts } =
      await this.resolveSchoolForSeo(req);
    const today = new Date().toISOString().slice(0, 10);

    const staticUrls = [
      { loc: `${origin}/`, lastmod: today, changefreq: 'weekly', priority: '1.0' },
      { loc: `${origin}/blog`, lastmod: today, changefreq: 'daily', priority: '0.9' },
      ...(website.albums.length > 0
        ? [{ loc: `${origin}/galeri`, lastmod: today, changefreq: 'weekly', priority: '0.7' }]
        : []),
      ...(website.events.length > 0
        ? [{ loc: `${origin}/agenda`, lastmod: today, changefreq: 'weekly', priority: '0.7' }]
        : []),
      ...(website.showTeachersPublic
        ? [{ loc: `${origin}/guru`, lastmod: today, changefreq: 'monthly', priority: '0.7' }]
        : []),
      ...(website.showExtracurricularsPublic
        ? [{ loc: `${origin}/ekskul`, lastmod: today, changefreq: 'monthly', priority: '0.7' }]
        : []),
      ...(website.achievements.length > 0
        ? [{ loc: `${origin}/prestasi`, lastmod: today, changefreq: 'monthly', priority: '0.7' }]
        : []),
      ...(website.downloads.length > 0
        ? [{ loc: `${origin}/unduhan`, lastmod: today, changefreq: 'monthly', priority: '0.6' }]
        : []),
      ...website.pages.map((page) => ({
        loc: `${origin}/p/${encodeURIComponent(page.slug)}`,
        lastmod: today,
        changefreq: 'monthly',
        priority: '0.7',
      })),
      ...(ppdbEnabled
        ? [{ loc: `${origin}/ppdb`, lastmod: today, changefreq: 'weekly', priority: '0.8' }]
        : []),
      ...(guestbookEnabled
        ? [{ loc: `${origin}/guestbook`, lastmod: today, changefreq: 'monthly', priority: '0.5' }]
        : []),
    ];

    const postUrls = posts.map((post) => {
      const modDate = (post.updatedAt ?? post.publishedAt ?? new Date()).toISOString().slice(0, 10);
      return {
        loc: `${origin}/blog/${encodeURIComponent(post.slug)}`,
        lastmod: modDate,
        changefreq: 'monthly',
        priority: '0.7',
      };
    });

    const items = [...staticUrls, ...postUrls]
      .map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
  }

  async buildRobotsTxt(req: Request): Promise<string> {
    const { origin } = await this.resolveSchoolForSeo(req);
    return `User-agent: *
Allow: /
Allow: /blog
Allow: /p/
Allow: /galeri
Allow: /agenda
Allow: /guru
Allow: /ekskul
Allow: /prestasi
Allow: /unduhan
Allow: /ppdb
Allow: /guestbook
Allow: /llms.txt
Disallow: /api
Disallow: /app
Disallow: /core
Disallow: /finance
Disallow: /savings
Disallow: /attendance
Disallow: /academic
Disallow: /cbt
Disallow: /hris
Disallow: /discipline
Disallow: /library
Disallow: /inventory
Disallow: /evoting
Disallow: /letters
Disallow: /safety
Disallow: /habits
Disallow: /alumni
Disallow: /modules
Disallow: /settings
Disallow: /audit
Disallow: /guide
Disallow: /platform
Disallow: /portal
Disallow: /login
Disallow: /change-password

User-agent: OAI-SearchBot
Allow: /
Allow: /blog
Allow: /p/
Allow: /galeri
Allow: /agenda
Allow: /guru
Allow: /ekskul
Allow: /prestasi
Allow: /unduhan
Allow: /ppdb
Allow: /llms.txt
Disallow: /api
Disallow: /login
Disallow: /portal

User-agent: PerplexityBot
Allow: /
Allow: /blog
Allow: /p/
Allow: /galeri
Allow: /agenda
Allow: /guru
Allow: /ekskul
Allow: /prestasi
Allow: /unduhan
Allow: /ppdb
Allow: /llms.txt
Disallow: /api
Disallow: /login
Disallow: /portal

User-agent: ClaudeBot
Allow: /
Allow: /blog
Allow: /p/
Allow: /galeri
Allow: /agenda
Allow: /guru
Allow: /ekskul
Allow: /prestasi
Allow: /unduhan
Allow: /ppdb
Allow: /llms.txt
Disallow: /api
Disallow: /login
Disallow: /portal

User-agent: Google-Extended
Allow: /
Allow: /blog
Allow: /p/
Allow: /galeri
Allow: /agenda
Allow: /guru
Allow: /ekskul
Allow: /prestasi
Allow: /unduhan
Allow: /ppdb
Allow: /llms.txt
Disallow: /api
Disallow: /login
Disallow: /portal

Sitemap: ${origin}/sitemap.xml
`;
  }

  async buildLlmsTxt(req: Request): Promise<string> {
    const { origin, school, website, ppdbEnabled, guestbookEnabled, posts } =
      await this.resolveSchoolForSeo(req);
    const description =
      website.heroSubtitle?.trim() ||
      website.tagline?.trim() ||
      website.vision?.trim() ||
      `Website resmi ${school.name} (berbasis SIMSchool).`;

    const lines = [
      `# ${school.name}`,
      '',
      `> ${description.replace(/\s+/g, ' ')}`,
      '',
      '## Informasi Sekolah',
      `- Website resmi: ${origin}/`,
      `- Berita & Pengumuman: ${origin}/blog`,
      ...(ppdbEnabled ? [`- Pendaftaran Siswa Baru (SPMB/PPDB): ${origin}/ppdb`] : []),
      ...(guestbookEnabled ? [`- Buku Tamu Online: ${origin}/guestbook`] : []),
      ...(website.address ? [`- Alamat: ${website.address}`] : []),
      ...(website.phone ? [`- Telepon: ${website.phone}`] : []),
      ...(website.email ? [`- Email: ${website.email}`] : []),
    ];

    const hasProfileLinks =
      website.pages.length > 0 ||
      website.albums.length > 0 ||
      website.events.length > 0 ||
      website.showTeachersPublic ||
      website.showExtracurricularsPublic ||
      website.achievements.length > 0 ||
      website.downloads.length > 0;
    if (hasProfileLinks) {
      lines.push('', '## Halaman Profil & Informasi');
      for (const page of website.pages) {
        lines.push(`- [${page.title}](${origin}/p/${page.slug})`);
      }
      if (website.albums.length > 0) {
        lines.push(`- [Galeri Kegiatan](${origin}/galeri)`);
      }
      if (website.events.length > 0) {
        lines.push(`- [Agenda Sekolah](${origin}/agenda)`);
      }
      if (website.showTeachersPublic) {
        lines.push(`- [Direktori Guru & PTK](${origin}/guru)`);
      }
      if (website.showExtracurricularsPublic) {
        lines.push(`- [Ekstrakurikuler](${origin}/ekskul)`);
      }
      if (website.achievements.length > 0) {
        lines.push(`- [Prestasi Sekolah](${origin}/prestasi)`);
      }
      if (website.downloads.length > 0) {
        lines.push(`- [Dokumen Unduhan](${origin}/unduhan)`);
      }
    }

    if (posts.length > 0) {
      lines.push('', '## Berita & Artikel Terbaru');
      for (const post of posts.slice(0, 30)) {
        const excerpt = post.excerpt ? `: ${post.excerpt.replace(/\s+/g, ' ')}` : '';
        lines.push(`- [${post.title}](${origin}/blog/${encodeURIComponent(post.slug)})${excerpt}`);
      }
    }

    lines.push('');
    return lines.join('\n');
  }
}
