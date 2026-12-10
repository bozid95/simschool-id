import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(WEB_DIR, 'dist');
const GUIDE_DIR = path.join(WEB_DIR, 'src', 'features', 'system', 'guide');
const SITE_ORIGIN = 'https://simschool.web.id';

const SOURCE_FILES = [
  'guide-article-selfhost.ts',
  'guide-article-themes.ts',
  'guide-articles.ts',
  'guide-articles-academic.ts',
  'guide-articles-services.ts',
  'guide-articles-extra.ts',
  'guide-articles-system.ts',
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function extractArticles() {
  const articles = [];
  const seen = new Set();
  const blockRe =
    /key:\s*'([a-z0-9-]+)',[\s\S]*?title:\s*'([^']+)',[\s\S]*?summary:\s*(?:'([^']+)'|"([^"]+)")/g;
  for (const file of SOURCE_FILES) {
    const filePath = path.join(GUIDE_DIR, file);
    if (!fs.existsSync(filePath)) continue;
    const src = fs.readFileSync(filePath, 'utf8');
    let m;
    while ((m = blockRe.exec(src)) !== null) {
      const key = m[1];
      if (seen.has(key)) continue;
      seen.add(key);
      articles.push({
        key,
        title: m[2].replace(/\\'/g, "'"),
        summary: (m[3] || m[4] || '').replace(/\\'/g, "'"),
      });
    }
  }
  return articles;
}

function buildJsonLd(page) {
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: page.breadcrumbs.map((b, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: b.name,
      item: b.url,
    })),
  };

  const mainEntity = {
    '@context': 'https://schema.org',
    '@type': page.schemaType || 'TechArticle',
    headline: page.heading,
    name: page.heading,
    description: page.description,
    url: page.url,
    inLanguage: 'id-ID',
    isPartOf: {
      '@type': 'WebSite',
      name: 'SIMSchool',
      url: `${SITE_ORIGIN}/`,
    },
  };

  return [breadcrumb, mainEntity];
}

function buildHtml(template, page) {
  const safeTitle = escapeHtml(page.title);
  const safeDesc = escapeHtml(page.description);
  const safeUrl = escapeHtml(page.url);
  const jsonLdScripts = buildJsonLd(page)
    .map((obj) => `  <script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n');

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${safeDesc}" />`,
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${safeUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${safeUrl}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${safeTitle}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${safeDesc}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`,
  );
  html = html.replace(/<\/head>/, `${jsonLdScripts}\n  </head>`);
  html = html.replace(
    /<noscript>[\s\S]*?<\/noscript>/,
    `<noscript><h1>${escapeHtml(page.heading)}</h1><p>${safeDesc}</p></noscript>`,
  );
  return html;
}

function buildSitemapXml(articles) {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_ORIGIN}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/tema`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/panduan`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/panduan/overview`, changefreq: 'monthly', priority: '0.8' },
    ...articles.map((a) => ({
      loc: `${SITE_ORIGIN}/panduan/${a.key}`,
      changefreq: a.key === 'self-host' || a.key === 'tema-komunitas' ? 'weekly' : 'monthly',
      priority: a.key === 'self-host' ? '0.9' : a.key === 'tema-komunitas' ? '0.8' : '0.7',
    })),
  ];

  const items = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

function buildLlmsTxt(articles, full) {
  const header = `# SIMSchool

> Aplikasi manajemen sekolah gratis & open source (AGPL-3.0) untuk SD, SMP, SMA, SMK, dan Madrasah (MI, MTs, MA). Tersedia 18 modul terintegrasi yang bisa diaktifkan atau dinonaktifkan sesuai kebutuhan sekolah, pengaturan hak akses (RBAC) per peran, website sekolah dengan berbagai template bawaan & tema komunitas gratis, serta installer VPS 1 perintah.

## Informasi Utama
- Situs resmi: ${SITE_ORIGIN}/
- Demo interaktif: https://demo.simschool.web.id
- Galeri tema sekolah gratis: ${SITE_ORIGIN}/tema
- Panduan lengkap: ${SITE_ORIGIN}/panduan
- Repositori GitHub: https://github.com/bozid95/simschool-id
- Lisensi: AGPL-3.0-only
- Pemasangan VPS 1 perintah: \`curl -fsSL https://raw.githubusercontent.com/bozid95/simschool-id/main/install.sh | sudo bash\`

## Keunggulan Utama
- **Modular & 100% Gratis**: Sekolah bebas menyalakan modul yang dibutuhkan saja dan mematikan sisanya kapan saja tanpa biaya tambahan.
- **Role & Permission (RBAC)**: Hak akses terpisah untuk Admin, Kepala Sekolah, Bendahara, Guru, Wali Kelas (termasuk pembatasan per kelas), Tata Usaha, serta Portal Siswa & Orang Tua.
- **Template Website Sekolah & Tema Komunitas**: 10 tema bawaan (termasuk tema Madrasah Kemenag) + tema komunitas gratis yang bisa diimpor/ekspor via JSON dan dipasang dalam 1 klik.
- **Self-Hosted atau Cloud**: Bisa dipasang di server sekolah sendiri dengan HTTPS otomatis dan backup harian.

## Daftar Panduan & Modul
`;

  const lines = articles.map((a) =>
    full
      ? `### ${a.title}\n- URL: ${SITE_ORIGIN}/panduan/${a.key}\n- Ringkasan: ${a.summary}\n`
      : `- [${a.title}](${SITE_ORIGIN}/panduan/${a.key}): ${a.summary}`,
  );

  return `${header}${lines.join('\n')}\n`;
}

function main() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) return;
  const template = fs.readFileSync(indexPath, 'utf8');
  const articles = extractArticles();

  const pages = [
    {
      key: 'tema',
      outDir: path.join(DIST_DIR, 'tema'),
      schemaType: 'CollectionPage',
      heading: 'Galeri Tema Website Sekolah Gratis — SIMSchool',
      title: 'Tema Website Sekolah Gratis & Siap Pakai — SIMSchool',
      description:
        'Pilih dan pasang tema website sekolah gratis untuk SD, SMP, SMA, SMK, dan Madrasah. Tersedia 10 tema bawaan dan tema komunitas yang bisa dikustomisasi bebas.',
      url: `${SITE_ORIGIN}/tema`,
      breadcrumbs: [
        { name: 'Beranda', url: `${SITE_ORIGIN}/` },
        { name: 'Galeri Tema', url: `${SITE_ORIGIN}/tema` },
      ],
    },
    {
      key: 'overview',
      outDir: path.join(DIST_DIR, 'panduan'),
      schemaType: 'WebPage',
      heading: 'Dokumentasi & Panduan Pengguna SIMSchool',
      title: 'Dokumentasi & Panduan Pengguna — SIMSchool',
      description:
        'Panduan lengkap penggunaan SIMSchool: pemasangan VPS 1 perintah, alur setup sekolah, panduan modul operasional, flowchart kerja, dan tanya jawab (Q&A).',
      url: `${SITE_ORIGIN}/panduan`,
      breadcrumbs: [
        { name: 'Beranda', url: `${SITE_ORIGIN}/` },
        { name: 'Panduan', url: `${SITE_ORIGIN}/panduan` },
      ],
    },
    {
      key: 'overview-sub',
      outDir: path.join(DIST_DIR, 'panduan', 'overview'),
      schemaType: 'WebPage',
      heading: 'Ringkasan Alur & Peran Pengguna SIMSchool',
      title: 'Ringkasan Alur & Peran Pengguna — Panduan SIMSchool',
      description:
        'Ringkasan tugas harian tiap peran staf sekolah dan alur setup awal SIMSchool dari nol hingga siap operasional.',
      url: `${SITE_ORIGIN}/panduan/overview`,
      breadcrumbs: [
        { name: 'Beranda', url: `${SITE_ORIGIN}/` },
        { name: 'Panduan', url: `${SITE_ORIGIN}/panduan` },
        { name: 'Ringkasan', url: `${SITE_ORIGIN}/panduan/overview` },
      ],
    },
    ...articles.map((a) => ({
      key: a.key,
      outDir: path.join(DIST_DIR, 'panduan', a.key),
      schemaType: 'TechArticle',
      heading: a.title,
      title: `${a.title} — Panduan SIMSchool`,
      description: a.summary,
      url: `${SITE_ORIGIN}/panduan/${a.key}`,
      breadcrumbs: [
        { name: 'Beranda', url: `${SITE_ORIGIN}/` },
        { name: 'Panduan', url: `${SITE_ORIGIN}/panduan` },
        { name: a.title, url: `${SITE_ORIGIN}/panduan/${a.key}` },
      ],
    })),
  ];

  for (const p of pages) {
    fs.mkdirSync(p.outDir, { recursive: true });
    fs.writeFileSync(path.join(p.outDir, 'index.html'), buildHtml(template, p));
  }

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), buildSitemapXml(articles));
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), buildLlmsTxt(articles, false));
  fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), buildLlmsTxt(articles, true));

  console.log(
    `Prerendered SEO metadata for ${pages.length} static pages (+ sitemap.xml, llms.txt, llms-full.txt).`,
  );
}

main();
