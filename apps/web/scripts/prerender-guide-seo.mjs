import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(WEB_DIR, 'dist');
const GUIDE_DIR = path.join(WEB_DIR, 'src', 'features', 'system', 'guide');
const SITE_ORIGIN = 'https://simschool.web.id';

const SOURCE_FILES = [
  'guide-articles.ts',
  'guide-articles-academic.ts',
  'guide-articles-services.ts',
  'guide-articles-extra.ts',
  'guide-article-selfhost.ts',
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractArticles() {
  const articles = [];
  const blockRe =
    /key:\s*'([a-z0-9-]+)',[\s\S]*?title:\s*'([^']+)',[\s\S]*?summary:\s*(?:'([^']+)'|"([^"]+)")/g;
  for (const file of SOURCE_FILES) {
    const src = fs.readFileSync(path.join(GUIDE_DIR, file), 'utf8');
    let m;
    while ((m = blockRe.exec(src)) !== null) {
      articles.push({
        key: m[1],
        title: m[2].replace(/\\'/g, "'"),
        summary: (m[3] || m[4] || '').replace(/\\'/g, "'"),
      });
    }
  }
  return articles;
}

function buildHtml(template, page) {
  const safeTitle = escapeHtml(page.title);
  const safeDesc = escapeHtml(page.description);
  const safeUrl = escapeHtml(page.url);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Panduan', item: `${SITE_ORIGIN}/panduan` },
      ...(page.key === 'overview'
        ? []
        : [{ '@type': 'ListItem', position: 3, name: page.heading, item: page.url }]),
    ],
  });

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
  html = html.replace(
    /<\/head>/,
    `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`,
  );
  html = html.replace(
    /<noscript>[\s\S]*?<\/noscript>/,
    `<noscript><h1>${escapeHtml(page.heading)}</h1><p>${safeDesc}</p></noscript>`,
  );
  return html;
}

function main() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) return;
  const template = fs.readFileSync(indexPath, 'utf8');
  const articles = extractArticles();

  const pages = [
    {
      key: 'overview',
      outDir: path.join(DIST_DIR, 'panduan'),
      heading: 'Dokumentasi & Panduan Pengguna SIMSchool',
      title: 'Dokumentasi & Panduan Pengguna — SIMSchool',
      description:
        'Panduan lengkap penggunaan SIMSchool: pemasangan VPS 1 perintah, alur setup sekolah, panduan modul operasional, flowchart kerja, dan tanya jawab (Q&A).',
      url: `${SITE_ORIGIN}/panduan`,
    },
    ...articles.map((a) => ({
      key: a.key,
      outDir: path.join(DIST_DIR, 'panduan', a.key),
      heading: a.title,
      title: `${a.title} — Panduan SIMSchool`,
      description: a.summary,
      url: `${SITE_ORIGIN}/panduan/${a.key}`,
    })),
  ];

  for (const p of pages) {
    fs.mkdirSync(p.outDir, { recursive: true });
    fs.writeFileSync(path.join(p.outDir, 'index.html'), buildHtml(template, p));
  }
  console.log(`Prerendered SEO metadata for ${pages.length} /panduan pages.`);
}

main();
