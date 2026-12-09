import {
  buildDownloadableThemeJson,
  slugifyThemeName,
  submitCommunityThemeSchema,
} from './community-theme.schema.js';

describe('community theme schema', () => {
  it('accepts a valid community theme payload and normalizes hex colors', () => {
    const result = submitCommunityThemeSchema.parse({
      name: 'Madrasah Hijau Emas',
      description: 'Tema resmi bernuansa hijau zamrud dan emas untuk MAN/MTsN.',
      authorName: 'Tim IT MAN Contoh',
      authorUrl: 'https://mancontoh.sch.id',
      category: 'madrasah',
      baseLayout: 'madrasah',
      primaryColor: '#065F46',
      accentColor: '#D97706',
    });
    expect(result.primaryColor).toBe('#065f46');
    expect(result.accentColor).toBe('#d97706');
    expect(result.format).toBe('simschool-theme-v1');
  });

  it('rejects invalid hex color or javascript URLs', () => {
    expect(() =>
      submitCommunityThemeSchema.parse({
        name: 'Tema Tidak Valid',
        description: 'Deskripsi cukup panjang untuk pengujian validasi.',
        authorName: 'Tester',
        authorUrl: 'javascript:alert(1)',
        baseLayout: 'classic',
        primaryColor: '#123456',
        accentColor: '#654321',
      }),
    ).toThrow();

    expect(() =>
      submitCommunityThemeSchema.parse({
        name: 'Warna Salah',
        description: 'Deskripsi cukup panjang untuk pengujian validasi.',
        authorName: 'Tester',
        baseLayout: 'classic',
        primaryColor: 'red',
        accentColor: '#654321',
      }),
    ).toThrow();
  });

  it('slugifies theme name and builds downloadable JSON cleanly', () => {
    expect(slugifyThemeName('SMK Negeri 1 — Biru Industri!')).toBe('smk-negeri-1-biru-industri');
    const json = buildDownloadableThemeJson({
      name: 'Kampus Biru',
      description: 'Tema kampus formal untuk SMA/SMK unggulan.',
      authorName: 'Komunitas',
      authorUrl: null,
      category: 'sma-smk',
      baseLayout: 'gradient',
      primaryColor: '#172554',
      accentColor: '#d97706',
    });
    expect(json.format).toBe('simschool-theme-v1');
    expect(Buffer.byteLength(JSON.stringify(json, null, 2), 'utf8')).toBeGreaterThan(100);
  });

  it('accepts up to 5 preview images and custom HTML/CSS template code', () => {
    const parsed = submitCommunityThemeSchema.parse({
      name: 'Tema Kustom Lengkap',
      description: 'Tema dengan tata letak HTML dan CSS kustom serta gambar pratinjau.',
      authorName: 'Desainer Sekolah',
      baseLayout: 'classic',
      primaryColor: '#172554',
      accentColor: '#d97706',
      previewImages: ['https://example.com/screen1.jpg', 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='],
      customHtml: '<section id="beranda"><h1>{{heroTitle}}</h1></section>',
      customCss: '#beranda { padding: 3rem; }',
    });
    expect(parsed.previewImages).toHaveLength(2);
    expect(parsed.customHtml).toContain('{{heroTitle}}');
    expect(parsed.customCss).toContain('#beranda');
  });
});
