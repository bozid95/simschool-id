import { parseWebsiteConfig, WEBSITE_LAYOUT_PRESETS } from './website-config.js';

describe('website config', () => {
  it('fills defaults for old configs without layout or institution type', () => {
    const cfg = parseWebsiteConfig({ tagline: 'Lama' });
    expect(cfg.tagline).toBe('Lama');
    expect(cfg.layoutPreset).toBe('classic');
    expect(cfg.institutionType).toBe('smk');
  });

  it('accepts the vocational and madrasah themes and madrasah institution types', () => {
    expect(parseWebsiteConfig({ layoutPreset: 'vocational' }).layoutPreset).toBe('vocational');
    const cfg = parseWebsiteConfig({ layoutPreset: 'madrasah', institutionType: 'ma' });
    expect(cfg.layoutPreset).toBe('madrasah');
    expect(cfg.institutionType).toBe('ma');
  });

  it('accepts all 16 website themes', () => {
    expect(WEBSITE_LAYOUT_PRESETS).toHaveLength(16);
    for (const preset of WEBSITE_LAYOUT_PRESETS) {
      expect(parseWebsiteConfig({ layoutPreset: preset }).layoutPreset).toBe(preset);
    }
  });

  it('accepts every level from TK/RA to SMA/SMK/MA/MAK', () => {
    for (const t of ['tk', 'ra', 'sd', 'mi', 'smp', 'mts', 'sma', 'smk', 'ma', 'mak']) {
      expect(parseWebsiteConfig({ institutionType: t }).institutionType).toBe(t);
    }
  });

  it('stores custom programs for schools without majors and drops invalid image URLs', () => {
    const cfg = parseWebsiteConfig({
      programsTitle: 'Program Unggulan',
      programs: [{ title: 'Tahfidz Al-Qur\x27an', imageUrl: '' }],
    });
    expect(cfg.programsTitle).toBe('Program Unggulan');
    expect(cfg.programs).toEqual([
      { title: 'Tahfidz Al-Qur\x27an', description: '', imageUrl: null },
    ]);
    expect(parseWebsiteConfig({}).programs).toEqual([]);
  });

  it('falls back to defaults on an unknown theme or institution type', () => {
    const cfg = parseWebsiteConfig({ layoutPreset: 'unknown', institutionType: 'sltp' });
    expect(cfg.layoutPreset).toBe('classic');
    expect(cfg.institutionType).toBe('smk');
  });

  it('parses pages, albums, navItems, and announcement with defaults', () => {
    const cfg = parseWebsiteConfig({
      pages: [{ slug: 'profil', title: 'Profil', content: 'Isi halaman' }],
      albums: [
        {
          id: 'alb-1',
          title: 'Kegiatan',
          photos: [{ url: 'https://cdn.example.com/foto.jpg', caption: 'Foto 1' }],
        },
      ],
      navItems: [
        { id: 'nav-1', label: 'Beranda', target: 'home' },
        { id: 'nav-2', label: 'Profil', target: 'page:profil' },
      ],
      announcement: {
        enabled: true,
        text: 'PPDB dibuka!',
        linkLabel: 'Daftar',
        linkUrl: '/ppdb',
        expiresAt: '2026-12-31',
      },
    });

    expect(cfg.pages).toEqual([
      { slug: 'profil', title: 'Profil', content: 'Isi halaman', showInNav: true },
    ]);
    expect(cfg.albums).toEqual([
      {
        id: 'alb-1',
        title: 'Kegiatan',
        description: '',
        date: '',
        photos: [{ url: 'https://cdn.example.com/foto.jpg', caption: 'Foto 1' }],
      },
    ]);
    expect(cfg.navItems).toEqual([
      { id: 'nav-1', label: 'Beranda', target: 'home', visible: true, parentId: null },
      { id: 'nav-2', label: 'Profil', target: 'page:profil', visible: true, parentId: null },
    ]);
    expect(cfg.announcement).toEqual({
      enabled: true,
      text: 'PPDB dibuka!',
      linkLabel: 'Daftar',
      linkUrl: '/ppdb',
      expiresAt: '2026-12-31',
    });
  });

  it('uses default announcement when omitted and rejects invalid announcement fields', () => {
    expect(parseWebsiteConfig({}).announcement).toEqual({
      enabled: false,
      text: '',
      linkLabel: '',
      linkUrl: '',
      expiresAt: '',
    });

    // Invalid linkUrl or expiresAt causes parseWebsiteConfig to fall back to defaults
    const invalidUrl = parseWebsiteConfig({
      announcement: { enabled: true, text: 'Info', linkUrl: 'javascript:alert(1)' },
    });
    expect(invalidUrl.announcement.enabled).toBe(false);

    const invalidDate = parseWebsiteConfig({
      announcement: { enabled: true, text: 'Info', expiresAt: '31-12-2026' },
    });
    expect(invalidDate.announcement.enabled).toBe(false);
  });

  it('allows new nav targets and parses events, teachers, extracurriculars, achievements, and downloads', () => {
    const cfg = parseWebsiteConfig({
      navItems: [
        { id: 'n1', label: 'Agenda', target: 'agenda' },
        { id: 'n2', label: 'Guru', target: 'guru' },
        { id: 'n3', label: 'Ekskul', target: 'ekskul' },
        { id: 'n4', label: 'Prestasi', target: 'prestasi' },
        { id: 'n5', label: 'Unduhan', target: 'unduhan' },
      ],
      events: [
        {
          id: 'e1',
          title: 'Ujian Akhir',
          startDate: '2027-05-10',
          endDate: '2027-05-15',
          category: 'akademik',
        },
      ],
      showTeachersPublic: true,
      teacherProfiles: {
        't-1': { photoUrl: 'https://cdn.example.com/t1.jpg', roleTitle: 'Waka Kurikulum' },
      },
      showExtracurricularsPublic: true,
      extracurricularExtras: {
        'ek-1': { schedule: 'Jumat 14.00', description: 'Wajib kelas X' },
      },
      customExtracurriculars: [{ id: 'ce-1', name: 'Robotik', isMandatory: false }],
      achievements: [{ id: 'a-1', title: 'Juara 1 LKS', level: 'provinsi', year: '2026' }],
      downloads: [
        {
          id: 'd-1',
          title: 'Brosur SPMB',
          url: 'https://cdn.example.com/brosur.pdf',
          publishedDate: '2026-11-01',
        },
      ],
    });

    expect(cfg.navItems.map((n) => n.target)).toEqual([
      'agenda',
      'guru',
      'ekskul',
      'prestasi',
      'unduhan',
    ]);
    expect(cfg.events).toHaveLength(1);
    expect(cfg.events[0]).toMatchObject({ id: 'e1', category: 'akademik', time: '', location: '' });
    expect(cfg.showTeachersPublic).toBe(true);
    expect(cfg.teacherProfiles['t-1']).toEqual({
      photoUrl: 'https://cdn.example.com/t1.jpg',
      roleTitle: 'Waka Kurikulum',
      hidden: false,
    });
    expect(cfg.showExtracurricularsPublic).toBe(true);
    expect(cfg.extracurricularExtras['ek-1']).toEqual({
      photoUrl: null,
      schedule: 'Jumat 14.00',
      description: 'Wajib kelas X',
      hidden: false,
    });
    expect(cfg.customExtracurriculars).toEqual([
      {
        id: 'ce-1',
        name: 'Robotik',
        coachName: '',
        schedule: '',
        isMandatory: false,
        description: '',
        photoUrl: null,
      },
    ]);
    expect(cfg.achievements).toHaveLength(1);
    expect(cfg.achievements[0].level).toBe('provinsi');
    expect(cfg.downloads).toHaveLength(1);
    expect(cfg.downloads[0].url).toBe('https://cdn.example.com/brosur.pdf');
  });

  it('uses safe defaults for new content fields when omitted', () => {
    const cfg = parseWebsiteConfig({});
    expect(cfg.events).toEqual([]);
    expect(cfg.showTeachersPublic).toBe(false);
    expect(cfg.showAlumniPublic).toBe(false);
    expect(cfg.teacherProfiles).toEqual({});
    expect(cfg.showExtracurricularsPublic).toBe(true);
    expect(cfg.extracurricularExtras).toEqual({});
    expect(cfg.customExtracurriculars).toEqual([]);
    expect(cfg.achievements).toEqual([]);
    expect(cfg.downloads).toEqual([]);
    expect(cfg.popup).toEqual({
      enabled: false,
      title: '',
      imageUrl: null,
      linkLabel: '',
      linkUrl: '',
      startsAt: '',
      endsAt: '',
    });
  });

  it('parses valid popup config and rejects invalid popup fields', () => {
    const cfg = parseWebsiteConfig({
      popup: {
        enabled: true,
        title: 'Pengumuman SPMB',
        imageUrl: 'https://cdn.example.com/poster.webp',
        linkLabel: 'Daftar Sekarang',
        linkUrl: '/ppdb',
        startsAt: '2026-12-01',
        endsAt: '2026-12-31',
      },
    });
    expect(cfg.popup).toEqual({
      enabled: true,
      title: 'Pengumuman SPMB',
      imageUrl: 'https://cdn.example.com/poster.webp',
      linkLabel: 'Daftar Sekarang',
      linkUrl: '/ppdb',
      startsAt: '2026-12-01',
      endsAt: '2026-12-31',
    });

    const invalidLink = parseWebsiteConfig({
      popup: { enabled: true, linkUrl: 'javascript:alert(1)' },
    });
    expect(invalidLink.popup.enabled).toBe(false);

    const invalidDate = parseWebsiteConfig({
      popup: { enabled: true, startsAt: '01-12-2026' },
    });
    expect(invalidDate.popup.enabled).toBe(false);
  });

  it('parses partners and partnersTitle and defaults partners to empty array', () => {
    const empty = parseWebsiteConfig({});
    expect(empty.partnersTitle).toBe('');
    expect(empty.partners).toEqual([]);

    const cfg = parseWebsiteConfig({
      partnersTitle: 'Mitra & Kerja Sama',
      partners: [
        {
          id: 'p-1',
          name: 'PT Telkom Indonesia',
          logoUrl: 'https://cdn.example.com/telkom.png',
          category: 'DUDI',
          websiteUrl: 'https://telkom.co.id',
        },
      ],
    });
    expect(cfg.partnersTitle).toBe('Mitra & Kerja Sama');
    expect(cfg.partners).toEqual([
      {
        id: 'p-1',
        name: 'PT Telkom Indonesia',
        logoUrl: 'https://cdn.example.com/telkom.png',
        category: 'DUDI',
        websiteUrl: 'https://telkom.co.id',
      },
    ]);
  });

  it('parses heroImages URLs and defaults to empty array', () => {
    expect(parseWebsiteConfig({}).heroImages).toEqual([]);

    const urls = [
      'https://cdn.example.com/hero-1.jpg',
      '/api/public/blog/media/11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222.webp',
      '/api/public/institution/media/33333333-3333-4333-8333-333333333333.webp',
      'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=',
    ];
    expect(parseWebsiteConfig({ heroImages: urls }).heroImages).toEqual(urls);

    const tooMany = Array.from({ length: 6 }, (_, i) => `https://cdn.example.com/h-${i}.jpg`);
    expect(parseWebsiteConfig({ heroImages: tooMany }).heroImages).toEqual([]);

    const invalid = ['javascript:alert(1)'];
    expect(parseWebsiteConfig({ heroImages: invalid }).heroImages).toEqual([]);
  });
});
