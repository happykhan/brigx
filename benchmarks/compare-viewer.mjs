/* global process, console */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

function run(reference) {
  const args = ['benchmarks/viewer.mjs', ...process.argv.slice(2)]
  return JSON.parse(execFileSync(process.execPath, args, {
    encoding: 'utf8', timeout: 120_000,
    env: { ...process.env, BRIGX_REFERENCE_PAINT: reference ? '1' : '0' },
  }))
}

const baseline = run(true)
const current = run(false)
assert.deepEqual(current.pngHashes, baseline.pngHashes, 'Canvas image mismatch')
assert.equal(current.tooltipHash, baseline.tooltipHash, 'Tooltip mismatch')
console.log(`${current.engine} ${current.version}: four images and 4096 tooltip probes matched`)
for (const [metric, sample] of Object.entries(current.milliseconds)) {
  console.log(`${metric} median: ${baseline.milliseconds[metric].median.toFixed(2)} → ${sample.median.toFixed(2)} ms`)
}
if (current.heapBytes.end !== null) {
  console.log(`Retained JS heap: ${baseline.heapBytes.end} → ${current.heapBytes.end} bytes`)
}
