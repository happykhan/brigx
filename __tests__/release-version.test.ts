import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { APP_VERSION } from '@/lib/version';

it('keeps the app, lockfile and Release Please manifest on one version', () => {
  const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
  const lock = read('package-lock.json');
  expect(APP_VERSION).toBe(read('package.json').version);
  expect(lock.version).toBe(APP_VERSION);
  expect(lock.packages[''].version).toBe(APP_VERSION);
  expect(read('.release-please-manifest.json')['.']).toBe(APP_VERSION);
});
