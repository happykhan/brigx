import { describe, expect, it, vi } from 'vitest';
import { drawArcSeries } from '@/lib/rendering/arcSeries';
import type { ArcScene } from '@/lib/plotScene';

function context() {
  return {
    save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), closePath: vi.fn(),
    arc: vi.fn(), fill: vi.fn(), fillStyle: 'white', globalAlpha: 1,
    canvas: { width: 200, height: 200 },
    getTransform: () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 }),
  };
}

const arc: ArcScene = {
  innerRadius: 20, outerRadius: 25, startAngle: 0, endAngle: 0.02,
  fill: '#123456', opacity: 0.8, tooltip: {},
};

describe('Canvas track painter', () => {
  it('skips offscreen sectors but retains edge pixels, long arcs and wraparound', () => {
    const ctx = context();
    const far = { ...arc, innerRadius: 75, outerRadius: 80 };
    drawArcSeries(ctx as unknown as CanvasRenderingContext2D, 50, 50, [
      far, arc, { ...far, innerRadius: 50, outerRadius: 51 },
      { ...far, endAngle: Math.PI * 2 }, { ...far, startAngle: 5.9 },
    ]);
    expect(ctx.fill).toHaveBeenCalledTimes(4);
    expect(ctx.arc).toHaveBeenNthCalledWith(1, 50, 50, 25, 0, 0.02);
    expect(ctx.save).toHaveBeenCalledTimes(1);
    expect(ctx.restore).toHaveBeenCalledTimes(1);
  });

  it('paints all arcs under rotation and restores state after a drawing error', () => {
    const ctx = context();
    ctx.getTransform = () => ({ a: 0, b: 1, c: -1, d: 0, e: 0, f: 0 });
    ctx.fill.mockImplementation(() => { throw new Error('paint failed'); });
    expect(() => drawArcSeries(ctx as unknown as CanvasRenderingContext2D, 500, 500, [arc]))
      .toThrow('paint failed');
    expect(ctx.restore).toHaveBeenCalledTimes(1);
  });
});
