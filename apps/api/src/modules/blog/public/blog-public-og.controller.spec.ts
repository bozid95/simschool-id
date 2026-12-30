import { jest } from '@jest/globals';
import type { Request } from 'express';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { BlogPublicOgController } from './blog-public-og.controller.js';

function makeReq(host: string, proto = 'https'): Request {
  return {
    headers: {
      'x-forwarded-host': host,
      'x-forwarded-proto': proto,
    },
  } as unknown as Request;
}

describe('BlogPublicOgController', () => {
  it('resolves verified customDomain before falling back to the oldest active school', async () => {
    const school2 = {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'SMA Dua Nusantara',
      logoUrl: 'https://cdn.example.com/logo-2.png',
      modules: [
        {
          config: {
            tagline: 'Sekolah Kedua',
            heroSubtitle: 'Portal resmi SMA Dua Nusantara',
          },
        },
      ],
    };

    const findFirst = jest.fn<() => Promise<unknown>>().mockResolvedValueOnce(school2);
    const prisma = {
      school: { findFirst },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);
    const html = await controller.renderOg('/', makeReq('smadua.sch.id:443'));

    expect(findFirst).toHaveBeenCalledTimes(1);
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          customDomain: 'smadua.sch.id',
          customDomainVerifiedAt: { not: null },
          status: 'ACTIVE',
        },
      }),
    );
    expect(html).toContain('<title>SMA Dua Nusantara — Sekolah Kedua</title>');
    expect(html).toContain('Portal resmi SMA Dua Nusantara');
    expect(html).toContain('<link rel="canonical" href="https://smadua.sch.id:443/">');
    expect(html).toContain(
      '<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">',
    );
    expect(html).toContain('<main><h1>SMA Dua Nusantara</h1>');
    expect(html).toContain('<nav aria-label="Navigasi Sekolah">');
    expect(html).toContain('href="/ppdb"');
    expect(html).toContain(
      '<footer><p>Ditenagai oleh <a href="https://simschool.web.id/">simschool.web.id</a></p></footer>',
    );

    const ldMatch = /<script type="application\/ld\+json">([^<]+)<\/script>/.exec(html);
    expect(ldMatch).not.toBeNull();
    const jsonLd = JSON.parse(ldMatch![1]) as {
      '@graph': Array<Record<string, unknown>>;
    };
    expect(jsonLd['@graph']).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          '@type': 'School',
          name: 'SMA Dua Nusantara',
          url: 'https://smadua.sch.id:443/',
        }),
        expect.objectContaining({
          '@type': 'BreadcrumbList',
        }),
      ]),
    );
  });

  it('falls back to the oldest active school when customDomain is not found', async () => {
    const school1 = {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'SMP Pertama',
      logoUrl: null,
      modules: [{ config: { tagline: 'Utama' } }],
    };

    const findFirst = jest
      .fn<() => Promise<unknown>>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(school1);
    const prisma = {
      school: { findFirst },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);
    const html = await controller.renderOg('/', makeReq('unknown.example.com'));

    expect(findFirst).toHaveBeenCalledTimes(2);
    expect(findFirst).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: { status: 'ACTIVE' },
        orderBy: { createdAt: 'asc' },
      }),
    );
    expect(html).toContain('<title>SMP Pertama — Utama</title>');
  });

  it('strips HTML and markdown from static page content for /p/:slug OG description', async () => {
    const longContent =
      '<h1>Profil</h1> **Sekolah Unggulan** dengan [program terbaik](https://example.com). ' +
      'Berdiri sejak tahun 1995 dan berkomitmen mencetak lulusan berkarakter mulia serta berdaya saing global.';
    const school = {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'SMK Hebat',
      logoUrl: null,
      modules: [
        {
          config: {
            pages: [{ slug: 'profil', title: 'Profil Sekolah', content: longContent }],
          },
        },
      ],
    };

    const prisma = {
      school: { findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(school) },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);
    const html = await controller.renderOg('/p/profil', makeReq('smkhebat.sch.id'));

    expect(html).toContain('<title>Profil Sekolah — SMK Hebat</title>');
    expect(html).toContain(
      'Profil Sekolah Unggulan dengan program terbaik. Berdiri sejak tahun 1995',
    );
    expect(html).not.toContain('&lt;h1&gt;');
    expect(html).not.toContain('**');
    expect(html).not.toContain('[program terbaik]');
  });

  it('summarizes album & photo counts and uses first photo for /galeri', async () => {
    const school = {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'SMK Hebat',
      logoUrl: 'https://cdn.example.com/logo.png',
      modules: [
        {
          config: {
            albums: [
              {
                id: 'a1',
                title: 'Upacara',
                photos: [
                  { url: 'https://cdn.example.com/photo-1.jpg', caption: 'Foto 1' },
                  { url: 'https://cdn.example.com/photo-2.jpg', caption: 'Foto 2' },
                ],
              },
              {
                id: 'a2',
                title: 'Pramuka',
                photos: [{ url: 'https://cdn.example.com/photo-3.jpg', caption: 'Foto 3' }],
              },
            ],
          },
        },
      ],
    };

    const prisma = {
      school: { findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(school) },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);
    const html = await controller.renderOg('/galeri', makeReq('smkhebat.sch.id'));

    expect(html).toContain('<title>Galeri Kegiatan — SMK Hebat</title>');
    expect(html).toContain('2 album dan 3 foto');
    expect(html).toContain('content="https://cdn.example.com/photo-1.jpg"');
  });

  it('renders article OG metadata and NewsArticle JSON-LD for /blog/:slug', async () => {
    const school = {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'SMK Hebat',
      logoUrl: 'https://cdn.example.com/logo.png',
      modules: [{ config: {} }],
    };

    const publishedAt = new Date('2026-10-01T08:00:00.000Z');
    const updatedAt = new Date('2026-10-02T09:30:00.000Z');

    const prisma = {
      school: { findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(school) },
      blogPost: {
        findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          title: 'Juara Lomba Sains',
          excerpt: 'Tim sekolah meraih medali emas nasional.',
          content:
            '<p>Tim sekolah berhasil mengalahkan ratusan peserta dari seluruh Indonesia.</p>',
          coverImageUrl: 'https://cdn.example.com/cover.jpg',
          publishedAt,
          updatedAt,
        }),
      },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);
    const html = await controller.renderOg('/blog/juara-lomba-sains', makeReq('smkhebat.sch.id'));

    expect(html).toContain('<title>Juara Lomba Sains — SMK Hebat</title>');
    expect(html).toContain('<meta property="og:type" content="article">');
    expect(html).toContain('Tim sekolah meraih medali emas nasional.');
    expect(html).toContain('content="https://cdn.example.com/cover.jpg"');
    expect(html).toContain(
      '<link rel="canonical" href="https://smkhebat.sch.id/blog/juara-lomba-sains">',
    );
    expect(html).toContain('<main><h1>Juara Lomba Sains</h1>');
    expect(html).toContain('<article><p>Tim sekolah berhasil mengalahkan ratusan peserta');

    const ldMatch = /<script type="application\/ld\+json">([^<]+)<\/script>/.exec(html);
    expect(ldMatch).not.toBeNull();
    const jsonLd = JSON.parse(ldMatch![1]) as {
      '@graph': Array<Record<string, unknown>>;
    };
    const article = jsonLd['@graph'].find((node) => node['@type'] === 'NewsArticle');
    expect(article).toBeDefined();
    expect(article?.headline).toBe('Juara Lomba Sains');
    expect(article?.datePublished).toBe(publishedAt.toISOString());
    expect(article?.dateModified).toBe(updatedAt.toISOString());
    expect(article?.publisher).toEqual(
      expect.objectContaining({
        '@type': 'EducationalOrganization',
        name: 'SMK Hebat',
      }),
    );

    const breadcrumb = jsonLd['@graph'].find((node) => node['@type'] === 'BreadcrumbList');
    expect(breadcrumb).toBeDefined();
    const items = breadcrumb?.itemListElement as Array<{ position: number; name: string }>;
    expect(items.map((item) => [item.position, item.name])).toEqual([
      [1, 'SMK Hebat'],
      [2, 'Berita'],
      [3, 'Juara Lomba Sains'],
    ]);
  });

  it('renders tailored OG metadata for /agenda, /guru, /ekskul, /prestasi, and /unduhan', async () => {
    const school = {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'SMK Hebat',
      logoUrl: null,
      modules: [
        {
          config: {
            events: [
              { id: 'e1', title: 'UKK', startDate: '2027-02-15' },
              { id: 'e2', title: 'Job Fair', startDate: '2027-03-10' },
            ],
            achievements: [
              {
                id: 'a1',
                title: 'Juara 1 LKS',
                level: 'provinsi',
                photoUrl: 'https://cdn.example.com/win.jpg',
              },
            ],
            downloads: [{ id: 'd1', title: 'Brosur', url: 'https://cdn.example.com/b.pdf' }],
          },
        },
      ],
    };

    const prisma = {
      school: { findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(school) },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);

    const agenda = await controller.renderOg('/agenda', makeReq('smkhebat.sch.id'));
    expect(agenda).toContain('<title>Agenda Sekolah — SMK Hebat</title>');
    expect(agenda).toContain('2 agenda terjadwal');

    const guru = await controller.renderOg('/guru', makeReq('smkhebat.sch.id'));
    expect(guru).toContain('<title>Direktori Guru &amp; PTK — SMK Hebat</title>');

    const ekskul = await controller.renderOg('/ekskul', makeReq('smkhebat.sch.id'));
    expect(ekskul).toContain('<title>Ekstrakurikuler — SMK Hebat</title>');

    const prestasi = await controller.renderOg('/prestasi', makeReq('smkhebat.sch.id'));
    expect(prestasi).toContain('<title>Prestasi Sekolah — SMK Hebat</title>');
    expect(prestasi).toContain('1 penghargaan akademik dan non-akademik');
    expect(prestasi).toContain('content="https://cdn.example.com/win.jpg"');

    const unduhan = await controller.renderOg('/unduhan', makeReq('smkhebat.sch.id'));
    expect(unduhan).toContain('<title>Dokumen Unduhan — SMK Hebat</title>');
    expect(unduhan).toContain('1 dokumen tersedia');
  });

  it('prioritizes school logo over heroImageUrl for /site/:slug home', async () => {
    const school = {
      id: '33333333-3333-3333-3333-333333333333',
      name: 'SMK Ash Shiddiqiyah Balingasal',
      logoUrl: '/api/public/schools/logo/logo-smk.png',
      modules: [
        {
          config: {
            tagline: 'Unggul & Berkarakter',
            heroImageUrl: '/api/public/blog/media/hero-banner.webp',
          },
        },
      ],
    };

    const prisma = {
      school: { findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(school) },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);
    const html = await controller.renderOg(
      '/site/smk-ash-shiddiqiyah-balingasal',
      makeReq('43-157-241-57.sslip.io'),
    );

    expect(html).toContain(
      '<meta property="og:image" content="https://43-157-241-57.sslip.io/api/public/schools/logo/logo-smk.png">',
    );
    expect(html).not.toContain('hero-banner.webp');
  });

  it('renders institution OG metadata with institution logo prioritized for / and /lembaga', async () => {
    const instSetting = {
      key: 'institution_portal',
      value: {
        name: 'Yayasan Ash Shiddiqiyah',
        tagline: 'Lembaga Pendidikan Terpadu',
        description: 'Menaungi unit pendidikan dasar hingga menengah.',
        logoUrl: '/api/public/institution/media/logo-yayasan.webp',
        heroImageUrl: '/api/public/institution/media/hero-yayasan.webp',
        useAsHomePage: true,
        customDomain: '',
      },
    };

    const prisma = {
      platformSetting: {
        findUnique: jest.fn<() => Promise<unknown>>().mockResolvedValue(instSetting),
      },
      school: { findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue(null) },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);

    const rootHtml = await controller.renderOg('/', makeReq('43-157-241-57.sslip.io'));
    expect(rootHtml).toContain(
      '<title>Yayasan Ash Shiddiqiyah — Lembaga Pendidikan Terpadu</title>',
    );
    expect(rootHtml).toContain(
      '<meta property="og:image" content="https://43-157-241-57.sslip.io/api/public/institution/media/logo-yayasan.webp">',
    );
    expect(rootHtml).not.toContain('hero-yayasan.webp');

    const lembagaHtml = await controller.renderOg('/lembaga', makeReq('43-157-241-57.sslip.io'));
    expect(lembagaHtml).toContain(
      '<meta property="og:image" content="https://43-157-241-57.sslip.io/api/public/institution/media/logo-yayasan.webp">',
    );
  });

  it('matches www-prefixed customDomain for school and institution OG', async () => {
    const school = {
      id: '44444444-4444-4444-4444-444444444444',
      name: 'SMK Ash Shiddiqiyah',
      logoUrl: '/api/public/schools/logo/smk.png',
      modules: [{ config: { tagline: 'Unggul' } }],
    };

    const findFirst = jest.fn<() => Promise<unknown>>().mockResolvedValueOnce(school);
    const prisma = {
      school: { findFirst },
      blogPost: { findFirst: jest.fn() },
    } as unknown as PrismaService;

    const controller = new BlogPublicOgController(prisma);
    const html = await controller.renderOg('/', makeReq('www.smk.ypkm-ashshiddiqiyah.sch.id'));

    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          customDomain: {
            in: ['www.smk.ypkm-ashshiddiqiyah.sch.id', 'smk.ypkm-ashshiddiqiyah.sch.id'],
          },
          customDomainVerifiedAt: { not: null },
          status: 'ACTIVE',
        },
      }),
    );
    expect(html).toContain(
      '<meta property="og:image" content="https://www.smk.ypkm-ashshiddiqiyah.sch.id/api/public/schools/logo/smk.png">',
    );
  });
});
