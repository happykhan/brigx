import { describe, expect, it } from 'vitest';
import { createArcPath, positionToAngle } from '@/lib/geometry';

describe('SVG ring geometry', () => {
  const length = 3_998_190;
  it('routes both edges of the full self-match through the opposite side of the plot', () => {
    const path = createArcPath(500, 500, 292, 312, positionToAngle(0, length), positionToAngle(length, length));
    expect(path).toContain('A 312 312 0 0 1 500 812');
    expect(path).toContain('A 292 292 0 0 0 500 792');
  });

  it.each([length, length - 1])('splits both edges of a ring ending at %i without closing a gap', end => {
    const angle = positionToAngle(end, length);
    const path = createArcPath(500, 500, 292, 312, positionToAngle(0, length), angle);
    expect(path.match(/A 312 312 0 0 1 /g)).toHaveLength(2);
    expect(path.match(/A 292 292 0 0 0 /g)).toHaveLength(2);
    expect(path).toContain(`L ${500 + 292 * Math.cos(angle)} ${500 + 292 * Math.sin(angle)}`);
  });
});
