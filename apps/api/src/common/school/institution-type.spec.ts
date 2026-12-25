import { INSTITUTION_TYPES, leaderTitle, toInstitutionType } from './institution-type.js';

describe('toInstitutionType', () => {
  it('keeps every supported level from TK/RA to SMA/SMK/MA/MAK/PKBM', () => {
    for (const t of INSTITUTION_TYPES) expect(toInstitutionType(t)).toBe(t);
  });

  it('returns Kepala PKBM for pkbm', () => {
    expect(toInstitutionType('pkbm')).toBe('pkbm');
    expect(leaderTitle('pkbm')).toBe('Kepala PKBM');
    expect(toInstitutionType('pesantren')).toBe('pesantren');
    expect(leaderTitle('pesantren')).toBe('Pengasuh Pondok');
  });

  it('falls back to smk for unknown or empty values', () => {
    expect(toInstitutionType('sltp')).toBe('smk');
    expect(toInstitutionType(null)).toBe('smk');
    expect(toInstitutionType(undefined)).toBe('smk');
  });
});
