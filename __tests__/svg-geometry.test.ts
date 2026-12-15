import { describe, expect, it } from 'vitest';
import { createArcPath, positionToAngle } from '@/lib/geometry';

describe('SVG ring geometry', () => {
  const length = 3_998_190;
  it.each([length, length - 1])('splits both edges of a ring ending at %i without closing a gap', end => {
    const angle = positionToAngle(end, length);
    const path = createArcPath(500, 500, 288, 308, positionToAngle(0, length), angle);
    expect(path.match(/A 308 308 0 0 1 /g)).toHaveLength(2);
    expect(path.match(/A 288 288 0 0 0 /g)).toHaveLength(2);
    expect(path).toContain(`L ${500 + 288 * Math.cos(angle)} ${500 + 288 * Math.sin(angle)}`);
  });
});
