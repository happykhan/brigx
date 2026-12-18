import type { AlignmentHit } from '../types'

/** Remove fully enclosed arcs, preserving longest-first paint order and input order on ties. */
export function visibleHits(hits: readonly AlignmentHit[]): AlignmentHit[] {
  const indices = hits.map((_, i) => i)
  indices.sort((i, j) => hits[i].refStart - hits[j].refStart || hits[j].refEnd - hits[i].refEnd)
  let furthest = -Infinity
  const kept: number[] = []
  for (const i of indices) {
    // All previous starts are <= this start. A single maximum suffices for containment.
    if (hits[i].refEnd <= furthest) continue
    furthest = hits[i].refEnd
    kept.push(i)
  }
  const span = (i: number) => hits[i].refEnd - hits[i].refStart
  return kept.sort((i, j) => span(j) - span(i) || i - j).map(i => hits[i])
}
