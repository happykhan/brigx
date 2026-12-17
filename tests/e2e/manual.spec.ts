import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('the manual opens separately, supports search under production CSP and serves the practice set', async ({ page }) => {
  const headers = await readFile('public/_headers', 'utf8')
  const policy = headers.match(/Content-Security-Policy: (.+)/)?.[1]
  if (!policy) throw new Error('Missing production content security policy')
  await page.goto('/app')
  const manual = page.getByRole('link', { name: 'Manual', exact: true })
  await expect(manual).toHaveAttribute('target', '_blank')
  await expect(manual).toHaveAttribute('href', '/docs/')
  await page.route('**/docs/', async route => {
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': policy } })
  })
  await page.goto('/docs/')
  await expect(page.getByRole('link', { name: 'Make your first plot' })).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download the practice files' }).click()
  expect((await download).suggestedFilename()).toBe('practice.zip')
  await page.keyboard.press('/')
  await page.getByPlaceholder('Search').fill('spacer')
  await page.getByText('Set the spacer before running', { exact: false }).first().click()
  await expect(page).toHaveURL(/guides\/multi-fasta-reference\//)
})

test('the two practice queries reproduce the coverage in the manual', async ({ page }) => {
  await page.goto('/app')
  await expect(page.getByLabel('BLAST Engine')).toHaveValue('plus')
  const assets = new Set<string>()
  page.on('request', request => {
    const path = new URL(request.url()).pathname
    if (path.startsWith('/wasm/blast/')) assets.add(path)
  })
  await page.getByLabel('Reference genome file').setInputFiles('docs/tutorial/reference.fa')
  await expect(page.getByRole('heading', { name: 'Statistics' })).toBeVisible()
  for (const name of ['complete', 'gap']) {
    await page.getByRole('button', { name: 'Add New Ring' }).click()
    await page.locator('input[type="file"][multiple]').last().setInputFiles(`docs/tutorial/${name}.fa`)
  }
  await page.getByRole('button', { name: 'Run Alignments' }).click()
  await expect(page.getByText('Coverage: 100.0% | Avg Identity: 100.0%')).toBeVisible()
  await expect(page.getByText('Coverage: 80.0% | Avg Identity: 100.0%')).toBeVisible()
  expect([...assets].sort()).toEqual(['/wasm/blast/blastn.js', '/wasm/blast/blastn.wasm'])
})
