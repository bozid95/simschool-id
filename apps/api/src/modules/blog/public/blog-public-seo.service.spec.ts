import { jest } from '@jest/globals';
import type { Request } from 'express';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { BlogPublicSeoService } from './blog-public-seo.service.js';

function makeReq(host: string, proto = 'https'): Request {
  return {
    protocol: proto,
    get(name: string) {
      const lower = name.toLowerCase();
      if (lower === 'host' || lower === 'x-forwarded-host') return host;
      if (lower === 'x-forwarded-proto') return proto;
      return undefined;
    },
  } as unknown as Request;
}

describe('BlogPublicSeoService', () => {
  const buildPrisma = (config: Record<string, unknown>) =>
    ({
      school: {
        findFirst: jest.fn<() => Promise<unknown>>().mockResolvedValue({
          id: '11111111-1111-1111-1111-111111111111',
          name: 'SMAN 1 Nusantara',
          slug: 'sman1-nusantara',
          modules: [
            { moduleKey: 'blog', enabled: true, config },
            { moduleKey: 'ppdb', enabled: true, config: {} },
          ],
        }),
      },
      blogPost: {
        findMany: jest.fn<() => Promise<unknown>>().mockResolvedValue([
          {
            slug: 'berita-pertama',
            title: 'Berita Pertama',
            excerpt: 'Ringkasan berita pertama.',
            publishedAt: new Date('2026-01-10T00:00:00Z'),
            updatedAt: new Date('2026-01-12T00:00:00Z'),
          },
        ]),
      },
    }) as unknown as PrismaService;

  const sampleConfig = {
    tagline: 'Unggul dalam Prestasi',
    pages: [
      { slug: 'profil', title: 'Profil Sekolah', content: 'Konten profil', showInNav: true },
      { slug: 'ekskul', title: 'Ekstrakurikuler', content: 'Daftar ekskul', showInNav: true },
    ],
    albums: [
      {
        id: 'album-1',
        title: 'Masa Pengenalan',
        photos: [{ url: 'https://cdn.example.com/1.jpg', caption: 'Hari pertama' }],
      },
    ],
  };

  it('includes /galeri and /p/:slug URLs in sitemap.xml when present', async () => {
    const service = new BlogPublicSeoService(buildPrisma(sampleConfig));
    const xml = await service.buildSitemapXml(makeReq('sman1.sch.id'));

    expect(xml).toContain('<loc>https://sman1.sch.id/galeri</loc>');
    expect(xml).toContain('<loc>https://sman1.sch.id/p/profil</loc>');
    expect(xml).toContain('<loc>https://sman1.sch.id/p/ekskul</loc>');
    expect(xml).toContain('<changefreq>weekly</changefreq>');
    expect(xml).toContain('<priority>0.7</priority>');
  });

  it('omits /galeri in sitemap.xml when there are no albums', async () => {
    const service = new BlogPublicSeoService(buildPrisma({ pages: sampleConfig.pages, albums: [] }));
    const xml = await service.buildSitemapXml(makeReq('sman1.sch.id'));

    expect(xml).not.toContain('/galeri');
    expect(xml).toContain('<loc>https://sman1.sch.id/p/profil</loc>');
  });

  it('allows /p/ and /galeri for * and AI crawlers in robots.txt', async () => {
    const service = new BlogPublicSeoService(buildPrisma(sampleConfig));
    const txt = await service.buildRobotsTxt(makeReq('sman1.sch.id'));

    const pAllowMatches = txt.match(/^Allow: \/p\/$/gm) ?? [];
    const galeriAllowMatches = txt.match(/^Allow: \/galeri$/gm) ?? [];
    expect(pAllowMatches).toHaveLength(5);
    expect(galeriAllowMatches).toHaveLength(5);
  });

  it('includes Halaman Profil & Informasi section in llms.txt with pages and gallery links', async () => {
    const service = new BlogPublicSeoService(buildPrisma(sampleConfig));
    const txt = await service.buildLlmsTxt(makeReq('sman1.sch.id'));

    expect(txt).toContain('## Halaman Profil & Informasi');
    expect(txt).toContain('- [Profil Sekolah](https://sman1.sch.id/p/profil)');
    expect(txt).toContain('- [Ekstrakurikuler](https://sman1.sch.id/p/ekskul)');
    expect(txt).toContain('- [Galeri Kegiatan](https://sman1.sch.id/galeri)');
  });

  it('includes agenda, guru, ekskul, prestasi, and unduhan when enabled/populated', async () => {
    const richConfig = {
      ...sampleConfig,
      events: [{ id: 'e1', title: 'Rapat', startDate: '2027-02-01' }],
      showTeachersPublic: true,
      showExtracurricularsPublic: true,
      achievements: [{ id: 'a1', title: 'Juara 1', level: 'nasional' }],
      downloads: [{ id: 'd1', title: 'Brosur', url: 'https://sman1.sch.id/brosur.pdf' }],
    };
    const service = new BlogPublicSeoService(buildPrisma(richConfig));

    const xml = await service.buildSitemapXml(makeReq('sman1.sch.id'));
    expect(xml).toContain('<loc>https://sman1.sch.id/agenda</loc>');
    expect(xml).toContain('<loc>https://sman1.sch.id/guru</loc>');
    expect(xml).toContain('<loc>https://sman1.sch.id/ekskul</loc>');
    expect(xml).toContain('<loc>https://sman1.sch.id/prestasi</loc>');
    expect(xml).toContain('<loc>https://sman1.sch.id/unduhan</loc>');

    const robots = await service.buildRobotsTxt(makeReq('sman1.sch.id'));
    for (const path of ['/agenda', '/guru', '/ekskul', '/prestasi', '/unduhan']) {
      expect(robots.match(new RegExp(`^Allow: ${path}$`, 'gm'))).toHaveLength(5);
    }

    const llms = await service.buildLlmsTxt(makeReq('sman1.sch.id'));
    expect(llms).toContain('- [Agenda Sekolah](https://sman1.sch.id/agenda)');
    expect(llms).toContain('- [Direktori Guru & PTK](https://sman1.sch.id/guru)');
    expect(llms).toContain('- [Ekstrakurikuler](https://sman1.sch.id/ekskul)');
    expect(llms).toContain('- [Prestasi Sekolah](https://sman1.sch.id/prestasi)');
    expect(llms).toContain('- [Dokumen Unduhan](https://sman1.sch.id/unduhan)');
  });
});
