import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  buildHeartbeatPayload,
  getOrCreateInstanceId,
  isTelemetryEnabled,
} from './telemetry.service.js';

describe('TelemetryService helpers', () => {
  it('enables telemetry only when explicitly enabled outside test env', () => {
    expect(isTelemetryEnabled({ NODE_ENV: 'production', SIMSCHOOL_TELEMETRY_ENABLED: true })).toBe(
      true,
    );
    expect(isTelemetryEnabled({ NODE_ENV: 'production', SIMSCHOOL_TELEMETRY_ENABLED: false })).toBe(
      false,
    );
    expect(
      isTelemetryEnabled({ NODE_ENV: 'development', SIMSCHOOL_TELEMETRY_ENABLED: false }),
    ).toBe(false);
    expect(isTelemetryEnabled({ NODE_ENV: 'test', SIMSCHOOL_TELEMETRY_ENABLED: true })).toBe(false);
  });

  it('builds public directory payload without PII or user counts', () => {
    const payload = buildHeartbeatPayload(
      '11111111-1111-4111-8111-111111111111',
      {
        name: 'SMKN 1 Contoh',
        institutionType: 'smk',
        customDomain: 'sim.smkn1contoh.sch.id',
        latitude: -6.9175,
        longitude: 107.6191,
        letterhead: { address: 'Jl. Merdeka No. 1, Bandung' },
      },
      'fallback.example.sch.id',
    );

    expect(payload).toEqual({
      instanceId: '11111111-1111-4111-8111-111111111111',
      schoolName: 'SMKN 1 Contoh',
      institutionType: 'smk',
      domain: 'sim.smkn1contoh.sch.id',
      address: 'Jl. Merdeka No. 1, Bandung',
      latitude: -6.9175,
      longitude: 107.6191,
    });
    expect(Object.keys(payload).sort()).toEqual([
      'address',
      'domain',
      'instanceId',
      'institutionType',
      'latitude',
      'longitude',
      'schoolName',
    ]);
  });

  it('falls back to PUBLIC_APP_DOMAIN and omits missing optional fields', () => {
    const payload = buildHeartbeatPayload(
      '11111111-1111-4111-8111-111111111111',
      {
        name: 'SDN 2 Contoh',
        institutionType: 'sd',
        customDomain: null,
        latitude: null,
        longitude: null,
        letterhead: null,
      },
      'sim.sdn2contoh.sch.id',
    );

    expect(payload).toEqual({
      instanceId: '11111111-1111-4111-8111-111111111111',
      schoolName: 'SDN 2 Contoh',
      institutionType: 'sd',
      domain: 'sim.sdn2contoh.sch.id',
    });
  });

  it('appends /site/<slug> for multi-school servers without a dedicated custom domain', () => {
    const payload = buildHeartbeatPayload(
      '22222222-2222-4222-8222-222222222222',
      {
        name: 'SMP Nusantara',
        slug: 'smp-nusantara',
        institutionType: 'smp',
        customDomain: null,
        latitude: null,
        longitude: null,
        letterhead: null,
      },
      'yayasan.sch.id',
      true,
    );

    expect(payload.domain).toBe('yayasan.sch.id/site/smp-nusantara');
  });

  it('persists and reuses the generated instanceId across calls', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'simschool-telemetry-'));
    try {
      const idFile = path.join(tmpDir, 'telemetry-instance-id');
      const first = await getOrCreateInstanceId(idFile);
      const second = await getOrCreateInstanceId(idFile);
      expect(first).toMatch(/^[0-9a-f-]{36}$/i);
      expect(second).toBe(first);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
