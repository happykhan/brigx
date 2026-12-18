/* global process, performance, console */
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { build } from 'vite'
import { buildHitLookup, findHitRegion } from '../lib/rendering/hitLookup.ts'

const bundle = await build({
  configFile: false, logLevel: 'silent',
  build: { write: false, lib: { entry: 'lib/plotScene.ts', formats: ['es'] } },
})
const { buildPlotScene } = await import(`data:text/javascript,${encodeURIComponent(bundle[0].output[0].code)}`)
const { plot, imageConfig } = JSON.parse(readFileSync('public/examples/ecoli-comparison.brigx-session.json')).result
const scene = buildPlotScene(plot, {
  ...imageConfig, width: 1000, height: 1000, minIdentity: plot.config.minIdentity, maxIdentity: 100,
})
const regions = [...scene.gcContent.arcs, ...scene.gcSkew.arcs, ...scene.rings.flatMap(r => r.alignmentArcs)]
const points = Array.from({ length: 4096 }, (_, i) => {
  const region = regions[i * 7919 % regions.length]
  const r = (region.innerRadius + region.outerRadius) / 2
  const angle = i % 2 ? region.startAngle : Math.sin(i) * Math.PI
  return { r, angle, expected: findHitRegion(regions, r, angle) }
})
// Accept only numeric parameters. Never evaluate generated source.
for await (const line of createInterface({ input: process.stdin })) {
  const count = Number(line)
  if (!Number.isInteger(count) || count < 0 || count > 2048) throw Error('Invalid bucket count')
  const times = []
  for (let run = 0; run < 11; run++) {
    const start = performance.now()
    const lookup = buildHitLookup(regions, count)
    for (const { r, angle, expected } of points) {
      if (lookup(r, angle) !== expected) throw Error('Tooltip mismatch')
    }
    if (run >= 2) times.push(performance.now() - start)
  }
  console.log(times.sort((a, b) => a - b)[4])
}
