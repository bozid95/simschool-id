import { websiteConfigSchema } from './website-config.js';
import { buildStarterWebsiteConfig } from './website-starter-config.js';

describe('buildStarterWebsiteConfig', () => {
  it.each([
    {
      schoolName: 'SMK Negeri 1 Nusantara',
      institutionType: 'smk',
      expectedPreset: 'vocational',
      expectedPrincipalTitle: 'Kepala Sekolah',
      expectedProfilTitle: 'Profil Sekolah',
    },
    {
      schoolName: 'SD Harapan Bangsa',
      institutionType: 'sd',
      expectedPreset: 'playful',
      expectedPrincipalTitle: 'Kepala Sekolah',
      expectedProfilTitle: 'Profil Sekolah',
    },
    {
      schoolName: 'MA Al-Hikmah',
      institutionType: 'ma',
      expectedPreset: 'madrasah',
      expectedPrincipalTitle: 'Kepala Madrasah',
      expectedProfilTitle: 'Profil Madrasah',
    },
    {
      schoolName: 'Pondok Pesantren Darussalam',
      institutionType: 'pesantren',
      expectedPreset: 'madrasah',
      expectedPrincipalTitle: 'Pengasuh Pesantren',
      expectedProfilTitle: 'Profil Pesantren',
    },
    {
      schoolName: 'PKBM Bina Mandiri',
      institutionType: 'pkbm',
      expectedPreset: 'pkbm',
      expectedPrincipalTitle: 'Kepala PKBM',
      expectedProfilTitle: 'Profil PKBM',
    },
  ])(
    'builds valid starter config for $institutionType',
    ({
      schoolName,
      institutionType,
      expectedPreset,
      expectedPrincipalTitle,
      expectedProfilTitle,
    }) => {
      const cfg = buildStarterWebsiteConfig({ schoolName, institutionType });

      // Must pass full schema validation
      expect(() => websiteConfigSchema.parse(cfg)).not.toThrow();

      expect(cfg.layoutPreset).toBe(expectedPreset);
      expect(cfg.principalTitle).toBe(expectedPrincipalTitle);
      expect(cfg.principalName.length).toBeGreaterThan(0);
      expect(cfg.principalMessage).toContain(schoolName);
      expect(cfg.announcement.enabled).toBe(true);
      expect(cfg.announcement.linkUrl).toBe('/ppdb');
      if (institutionType === 'pkbm') {
        expect(cfg.announcement.text).toContain('Warga Belajar Baru');
      } else if (institutionType === 'pesantren') {
        expect(cfg.announcement.text).toContain('Santri Baru');
      } else {
        expect(cfg.announcement.text).toContain('Peserta Didik Baru');
      }
      expect(cfg.events).toHaveLength(2);
      expect(cfg.events.every((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.startDate))).toBe(true);
      expect(cfg.achievements).toHaveLength(2);
      expect(cfg.albums).toHaveLength(1);
      expect(cfg.albums[0].photos).toHaveLength(2);
      expect(cfg.downloads).toHaveLength(2);
      expect(cfg.heroSubtitle).toContain(schoolName);
      expect(cfg.vision).toContain(schoolName);
      expect(cfg.missions).toHaveLength(3);
      expect(cfg.showTeachersPublic).toBe(true);
      expect(cfg.showExtracurricularsPublic).toBe(true);
      expect(cfg.showAlumniPublic).toBe(false);

      if (institutionType === 'smk') {
        expect(Object.keys(cfg.majorMedia).sort()).toEqual(['AKL', 'DKV', 'RPL', 'TKJ']);
        expect(cfg.programs).toHaveLength(0);
      } else if (institutionType === 'pkbm') {
        expect(Object.keys(cfg.majorMedia).sort()).toEqual(['PAKET-A', 'PAKET-B', 'PAKET-C']);
        expect(cfg.programs).toHaveLength(0);
      } else if (institutionType === 'ma') {
        expect(Object.keys(cfg.majorMedia).sort()).toEqual(['IPA', 'IPS']);
        expect(cfg.programs).toHaveLength(0);
      } else {
        expect(cfg.programs).toHaveLength(3);
      }

      // 3 starter static pages hidden from top-level nav (linked inside Profil dropdown)
      expect(cfg.pages.map((p) => p.slug)).toEqual([
        'profil',
        'struktur-organisasi',
        'tata-tertib',
      ]);
      expect(cfg.pages[0].title).toBe(expectedProfilTitle);
      expect(cfg.pages.every((p) => p.showInNav === false)).toBe(true);
      expect(cfg.pages.every((p) => p.content.includes('<'))).toBe(true);

      // Hierarchical navItems with valid group parentIds
      const groupIds = new Set(cfg.navItems.filter((n) => n.target === 'group').map((n) => n.id));
      expect(groupIds.size).toBe(3);

      for (const item of cfg.navItems) {
        if (item.parentId !== null) {
          expect(groupIds.has(item.parentId)).toBe(true);
        }
      }

      const topLevelLabels = cfg.navItems.filter((n) => n.parentId === null).map((n) => n.label);
      expect(topLevelLabels).toEqual(['Beranda', 'Profil', 'Akademik', 'Informasi', 'SPMB']);

      const profilPageNav = cfg.navItems.find((n) => n.target === 'page:profil');
      expect(profilPageNav?.label).toBe(expectedProfilTitle);
    },
  );

  it('escapes HTML special characters in schoolName inside starter pages', () => {
    const cfg = buildStarterWebsiteConfig({
      schoolName: 'SMA <Maju> & "Berkarya"',
      institutionType: 'sma',
    });
    expect(cfg.layoutPreset).toBe('classic');
    expect(cfg.pages[0].content).toContain('&lt;Maju&gt;');
    expect(cfg.pages[0].content).toContain('&amp;');
    expect(cfg.pages[0].content).toContain('&quot;Berkarya&quot;');
  });

  it('passes through optional teacherProfiles and extracurricularExtras', () => {
    const cfg = buildStarterWebsiteConfig({
      schoolName: 'SMP Merdeka',
      institutionType: 'smp',
      teacherProfiles: {
        'teacher-1': {
          photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=600',
          roleTitle: 'Koordinator Kurikulum',
          hidden: false,
        },
      },
      extracurricularExtras: {
        'ekskul-1': {
          photoUrl: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=800',
          schedule: 'Jumat, 14:30 - 16:30',
          description: 'Kegiatan kepanduan wajib.',
          hidden: false,
        },
      },
    });
    expect(cfg.teacherProfiles['teacher-1']).toMatchObject({
      roleTitle: 'Koordinator Kurikulum',
      hidden: false,
    });
    expect(cfg.extracurricularExtras['ekskul-1']).toMatchObject({
      schedule: 'Jumat, 14:30 - 16:30',
      hidden: false,
    });
  });
});
