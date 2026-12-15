import { expect, test } from '@playwright/test';
import fs from 'node:fs/promises';

test('a full comparison ring stays hollow and continuous in preview, PNG and SVG', async ({ page }) => {
  const session = JSON.parse(await fs.readFile('public/examples/ecoli-comparison.brigx-session.json', 'utf8'));
  const { reference, rings } = session.result.plot;
  const ring = rings[0];
  ring.hits = [{ ...ring.hits[0], refStart: 0, refEnd: reference.length,
    queryStart: 1, queryEnd: reference.length, alignmentLength: reference.length, percentIdentity: 100 }];

  await page.goto('/app');
  await page.getByLabel('Load session').setInputFiles({
    name: 'full-ring.brigx-session.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(session)),
  });
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  const sources = [await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())];
  for (const format of ['PNG', 'SVG']) {
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: format, exact: true }).click();
    const bytes = await fs.readFile(await (await pending).path());
    sources.push(`data:image/${format === 'SVG' ? 'svg+xml' : 'png'};base64,${bytes.toString('base64')}`);
  }

  for (const [index, source] of sources.entries()) {
    const samples = await page.evaluate(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const target = document.createElement('canvas');
      target.width = target.height = 1000;
      const context = target.getContext('2d')!;
      context.drawImage(image, 0, 0, 1000, 1000);
      const pixels = context.getImageData(0, 0, 1000, 1000).data;
      // Sample the red first ring and the interior at every degree.
      const countRed = (radius: number) => {
        let count = 0;
        for (let degree = 0; degree < 360; degree++) {
          const angle = degree * Math.PI / 180;
          const x = Math.round(500 + radius * Math.cos(angle));
          const y = Math.round(500 + radius * Math.sin(angle));
          const offset = (1000 * y + x) * 4;
          if (pixels[offset] > 200 && pixels[offset + 1] < 100 && pixels[offset + 2] < 100) count++;
        }
        return count;
      };
      return { ring: countRed(298), interior: countRed(220) };
    }, source);
    expect(samples, ['preview', 'PNG', 'SVG'][index]).toEqual({ ring: 360, interior: 0 });
  }
});
