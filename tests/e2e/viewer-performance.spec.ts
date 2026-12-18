import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { gzipSync, gunzipSync } from 'node:zlib';

const fixture = 'public/examples/ecoli-comparison.brigx-session.json';

test('lightweight landing figure matches the full session pixels and stays local', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  const response = page.waitForResponse('**/examples/landing.json');
  await page.goto('/');
  const data = await (await response).body();
  expect(gzipSync(data).length).toBeLessThan(500_000);
  expect(requests.some(url => url.endsWith('ecoli-comparison.brigx-session.json'))).toBe(false);
  const canvas = page.locator('canvas');
  const image = () => canvas.evaluate(el => (el as HTMLCanvasElement).toDataURL());
  await expect(canvas).toHaveAttribute('width', '1000');
  const landing = await image();
  await page.goto('/viewer');
  await page.locator('input[type=file]').setInputFiles(fixture);
  await expect(canvas).toBeVisible();
  await expect.poll(async () => (await image()) === landing).toBe(true);
  expect(requests.filter(url => /^https?:/.test(url) && new URL(url).origin !== new URL(page.url()).origin)).toEqual([]);
});

test('a loaded viewer opens local sessions and supports keyboard navigation offline', async ({ page, context }) => {
  await page.goto('/viewer');
  const input = page.locator('input[type=file]');
  await input.waitFor({ state: 'attached' });
  await context.setOffline(true);
  await input.setInputFiles(fixture);
  const canvas = page.getByRole('img', { name: /visible rings/ });
  await canvas.press('ArrowRight');
  await expect(page.getByTestId('plot-area')).toHaveAttribute('data-plot-pan-x', '20');
  await canvas.press('+');
  await expect(page.getByTestId('plot-zoom')).toHaveText('120%');
  await canvas.press('0');
  await expect(page.getByTestId('plot-zoom')).toHaveText('100%');
  await expect(page.getByTestId('plot-area')).toHaveAttribute('data-plot-pan-x', '0');
});

test('gzip session round trip through editor and viewer preserves the plot', async ({ page }) => {
  await page.goto('/app');
  await page.getByLabel('Load session').setInputFiles(fixture);
  await expect(page.locator('canvas')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save .gz' }).click();
  const saved = await download;
  const buffer = await readFile(await saved.path());
  const result = JSON.parse(gunzipSync(buffer).toString()).result;
  expect(result.plot.rings[0].hits.length).toBeGreaterThan(1000);
  const file = { name: saved.suggestedFilename(), mimeType: 'application/gzip', buffer };
  expect(file.name).toMatch(/\.brigx-session\.json\.gz$/);
  await page.goto('/viewer');
  await page.locator('input[type=file]').setInputFiles({ ...file, buffer: buffer.subarray(0, 25) });
  await expect(page.getByRole('heading', { name: 'Open a read-only BRIGX result' })).toHaveCount(0);
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.locator('canvas')).toBeVisible();
  await page.goto('/app');
  await page.getByLabel('Load session').setInputFiles(file);
  await expect(page.locator('canvas')).toBeVisible();
});
