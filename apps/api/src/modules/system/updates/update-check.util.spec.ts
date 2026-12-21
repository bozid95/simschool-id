import { compareSemver, isNewerVersion } from './update-check.util.js';

describe('update-check semver helpers', () => {
  it('mengenali kenaikan versi beta dan stabil dengan benar', () => {
    expect(isNewerVersion('0.1.0-beta.7', '0.1.0-beta.8')).toBe(true);
    expect(isNewerVersion('0.1.0-beta.9', '0.1.0-beta.10')).toBe(true);
    expect(isNewerVersion('0.1.0-beta.7', '0.1.0')).toBe(true);
    expect(isNewerVersion('0.1.0', '0.1.1')).toBe(true);
    expect(isNewerVersion('0.1.0', '0.2.0')).toBe(true);
    expect(isNewerVersion('0.9.9', '1.0.0')).toBe(true);
  });

  it('mengembalikan false untuk versi sama atau lebih lama', () => {
    expect(isNewerVersion('0.1.0-beta.7', '0.1.0-beta.7')).toBe(false);
    expect(isNewerVersion('0.1.0-beta.8', '0.1.0-beta.7')).toBe(false);
    expect(isNewerVersion('0.1.0', '0.1.0-beta.9')).toBe(false);
    expect(compareSemver('invalid', '0.1.0')).toBe(0);
  });
});
