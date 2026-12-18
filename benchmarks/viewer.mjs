/* global console, document, performance, window, process */
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { chromium, firefox, webkit } from '@playwright/test'
import { build } from 'vite'

const engine = process.argv[2] ?? 'chromium'
const fixture = readFileSync(process.argv[3] ?? 'public/examples/ecoli-comparison.brigx-session.json', 'utf8')
const bundle = await build({
  // Reference implementation: paint every arc independently, as in v0.11.0.
  plugins: process.env.BRIGX_REFERENCE_PAINT === '1' ? [{
    name: 'reference-painter',
    load(id) {
      if (id.endsWith('/rendering/arcSeries.ts')) return `
        import { drawAnnularArc } from './canvasPrimitives'
        export function drawArcSeries(ctx, cx, cy, arcs) {
          for (const arc of arcs) {
            drawAnnularArc(ctx, cx, cy, arc.innerRadius, arc.outerRadius,
              arc.startAngle, arc.endAngle, arc.fill, arc.opacity)
          }
        }`
    },
  }] : [],
  configFile: false, logLevel: 'silent',
  build: { write: false, lib: { entry: 'lib/canvas-renderer.ts', name: 'viewer', formats: ['iife'] } },
})
const browser = await ({ chromium, firefox, webkit })[engine].launch()
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 })
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  async function heap() {
    if (!cdp) return null
    await cdp.send('HeapProfiler.collectGarbage')
    return (await cdp.send('Runtime.getHeapUsage')).usedSize
  }
  await page.addScriptTag({ content: bundle[0].output[0].code })
  await page.evaluate(text => {
    const canvas = document.createElement('canvas')
    document.body.append(canvas)
    window.load = () => {
      const parsed = JSON.parse(text)
      const { plot, imageConfig } = parsed.result ?? parsed
      const renderer = new window.viewer.CanvasPlotRenderer({
        ...imageConfig, width: 1000, height: 1000, minIdentity: plot.config.minIdentity, maxIdentity: 100,
      })
      renderer.render(canvas, plot)
      window.renderer = renderer
    }
    window.load()
  }, fixture)
  const start = await heap()
  const { metrics, pixels, tooltips } = await page.evaluate(async () => {
    const canvas = document.querySelector('canvas')
    const pixels = [canvas.toDataURL()]
    async function measure(count, task) {
      const samples = []
      for (let i = 0; i < count + 3; i++) {
        await new Promise(resolve => window.requestAnimationFrame(resolve))
        const t = performance.now()
        task(i)
        if (i >= 3) samples.push(performance.now() - t)
      }
      samples.sort((a, b) => a - b)
      return { median: samples[Math.floor(count / 2)], p95: samples[Math.ceil(count * .95) - 1] }
    }
    const load = await measure(11, window.load)
    const redraw = await measure(31, i => window.renderer.redraw(1.2, i, -i))
    pixels.push(canvas.toDataURL())
    const zoomed = await measure(31, i => window.renderer.redraw(4, 800 + i, -550 + i))
    pixels.push(canvas.toDataURL())
    window.renderer.moveLegend('gc', 25, 80, 1)
    window.renderer.redraw(1, 0, 0)
    pixels.push(canvas.toDataURL())
    window.renderer.resetLegendPositions()
    window.renderer.redraw(1, 0, 0)
    if (canvas.toDataURL() !== pixels[0]) throw Error('Reset failed to restore initial pixels')
    const hover100 = await measure(31, i => {
      for (let j = 0; j < 100; j++) window.renderer.hitTest(j * 10, i * 29, 1, 0, 0)
    })
    const tooltips = []
    for (let i = 0; i < 4096; i++) {
      const r = i % 500
      tooltips.push(window.renderer.hitTest(500 + r * Math.cos(i), 500 + r * Math.sin(i), 1, 0, 0))
    }
    return { metrics: { load, redraw, zoomed, hover100 }, pixels, tooltips }
  })
  const end = await heap()
  console.log(JSON.stringify({
    engine, version: browser.version(), milliseconds: metrics, heapBytes: { start, end },
    pngHashes: pixels.map(png => createHash('sha256').update(png).digest('hex')),
    tooltipHash: createHash('sha256').update(JSON.stringify(tooltips)).digest('hex'),
  }, null, 2))
  if (cdp && end > start * 1.05) throw Error('Retained JS heap grew by more than 5%')
} finally {
  await browser.close()
}
