import { describe, expect, it } from 'vitest';
import { visibleHits } from '@/lib/rendering/visibleHits';
import { buildHitLookup, findHitRegion } from '@/lib/rendering/hitLookup';
import type { AlignmentHit } from '@/lib/types';

describe('plot display optimisations', () => {
  it('matches the original longest-first containment and stable tie rules', () => {
    let seed = 137;
    const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
    for (let run = 0; run < 25; run++) {
      const hits = Array.from({ length: 300 }, (_, i): AlignmentHit => {
        const start = next() % 500;
        return {
          refStart: start, refEnd: start + next() % 25, queryName: String(i),
          percentIdentity: 95, alignmentLength: 20, queryStart: 0, queryEnd: 20, strand: '+',
        };
      });
      hits.push({ ...hits[0], queryName: 'duplicate' });
      const expected: AlignmentHit[] = [];
      for (const hit of [...hits].sort((a, b) => (b.refEnd - b.refStart) - (a.refEnd - a.refStart))) {
        if (!expected.some(prev => prev.refStart <= hit.refStart && prev.refEnd >= hit.refEnd)) expected.push(hit);
      }
      expect(visibleHits(Object.freeze(hits))).toEqual(expected);
    }
  });

  it('matches reverse paint order across angular boundaries, overlaps and broad arcs', () => {
    const regions = Array.from({ length: 1500 }, (_, i) => ({
      innerRadius: 100, outerRadius: 125, startAngle: i / 240 - 1, endAngle: i / 240 - 0.997,
      tooltip: { name: String(i) },
    }));
    regions.push({ ...regions[240], startAngle: -0.01, endAngle: 0.01, tooltip: { name: 'top' } });
    for (const list of [regions, regions.map(region => ({ ...region, endAngle: region.startAngle + 1 }))]) {
      const lookup = buildHitLookup(list);
      for (const angle of [-0.01, 0, 0.01, ...list.map(x => x.startAngle)]) {
        for (const r of [99, 100, 125, 126]) expect(lookup(r, angle)).toBe(findHitRegion(list, r, angle));
      }
    }
  });
});
