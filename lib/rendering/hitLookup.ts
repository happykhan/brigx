import type { PlotTooltip } from './types';

export interface HitRegion {
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  tooltip: PlotTooltip;
}

const turn = 2 * Math.PI;
const normalize = (angle: number) => angle < 0 ? (angle % turn + turn) % turn : angle;

export function findHitRegion(regions: readonly HitRegion[], r: number, angle: number): PlotTooltip | null {
  const a = normalize(angle);
  for (let i = regions.length - 1; i >= 0; i--) {
    const hr = regions[i];
    if (r < hr.innerRadius || r > hr.outerRadius) continue;
    const s = normalize(hr.startAngle);
    const e = normalize(hr.endAngle);
    if (s <= e ? a >= s && a <= e : a >= s || a <= e) return hr.tooltip;
  }
  return null;
}

/** Keep paint order in every angular bucket. Fall back to a scan for broad overlapping arcs. */
export function buildHitLookup(regions: readonly HitRegion[], count = 448) {
  const scan = (r: number, angle: number) => findHitRegion(regions, r, angle);
  if (regions.length < 512 || count === 0) return scan;
  const buckets: HitRegion[][] = Array.from({ length: count }, () => []);
  const bucket = (a: number) => Math.min(count - 1, Math.floor(a / turn * count));
  let budget = regions.length * 3;
  for (const region of regions) {
    const start = normalize(region.startAngle);
    const end = normalize(region.endAngle);
    if (!(start <= turn && end <= turn)) return scan;
    const first = bucket(start);
    const last = bucket(end) + (start > end ? count : 0);
    budget -= last - first + 1;
    if (budget < 0) return scan;
    for (let i = first; i <= last; i++) buckets[i % count].push(region);
  }
  return (r: number, angle: number) => findHitRegion(buckets[bucket(normalize(angle))], r, angle);
}
