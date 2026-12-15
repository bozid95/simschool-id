import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const apiDir = path.resolve(import.meta.dirname, '..');
const prismaCli = path.join(apiDir, 'node_modules/prisma/build/index.js');

export default async function globalSetup(): Promise<void> {
  const { loadTestEnv } = (await import(
    pathToFileURL(path.join(import.meta.dirname, 'test-env.ts')).href
  )) as { loadTestEnv: () => string };
  const testUrl = loadTestEnv();
  execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], {
    cwd: apiDir,
    env: { ...process.env, DATABASE_URL: testUrl },
    stdio: 'inherit',
  });
}
