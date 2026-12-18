import type { ArcScene } from '../plotScene';

// Only axis-aligned scale/translation is used by the plot. Allow two device pixels
// for antialiasing. A rotated or reflected canvas simply draws the full series.
function visibleBounds(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const { a, b, c, d, e, f } = ctx.getTransform();
  if (b || c || a <= 0 || d <= 0) return null;
  const left = (-2 - e) / a - cx;
  const right = (ctx.canvas.width + 2 - e) / a - cx;
  const top = (-2 - f) / d - cy;
  const bottom = (ctx.canvas.height + 2 - f) / d - cy;
  return { left, right, top, bottom, inside: Math.min(-left, right, -top, bottom) };
}

function outside(arc: ArcScene, bounds: NonNullable<ReturnType<typeof visibleBounds>>) {
  if (arc.outerRadius <= bounds.inside || arc.endAngle < arc.startAngle ||
      arc.innerRadius < 0 || arc.innerRadius > arc.outerRadius) return false;
  // Half the radial thickness plus half the outer arc length bounds the
  // distance from the middle of the arc to every point in the sector.
  const radius = (arc.innerRadius + arc.outerRadius) / 2;
  const reach = (arc.outerRadius - arc.innerRadius + arc.outerRadius * (arc.endAngle - arc.startAngle)) / 2;
  const angle = (arc.startAngle + arc.endAngle) / 2;
  const x = radius * Math.cos(angle);
  if (x + reach < bounds.left || x - reach > bounds.right) return true;
  const y = radius * Math.sin(angle);
  return y + reach < bounds.top || y - reach > bounds.bottom;
}

/** Share canvas state across a track, keeping independent fills in original paint order. */
export function drawArcSeries(ctx: CanvasRenderingContext2D, cx: number, cy: number, arcs: readonly ArcScene[]) {
  if (!arcs.length) return;
  const bounds = visibleBounds(ctx, cx, cy);
  const initialFill = ctx.fillStyle;
  ctx.save();
  try {
    let alpha: number | undefined;
    let fill: string | undefined;
    for (const arc of arcs) {
      if (bounds && outside(arc, bounds)) continue;
      if (arc.opacity !== alpha) {
        alpha = arc.opacity;
        ctx.globalAlpha = alpha;
      }
      if (arc.fill !== fill) {
        // Canvas ignores invalid CSS colours. Preserve the per-arc fallback
        // instead of silently inheriting the previous arc's colour.
        if (fill !== undefined) ctx.fillStyle = initialFill;
        fill = arc.fill;
        ctx.fillStyle = fill;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, arc.outerRadius, arc.startAngle, arc.endAngle);
      ctx.arc(cx, cy, arc.innerRadius, arc.endAngle, arc.startAngle, true);
      ctx.closePath();
      ctx.fill();
    }
  } finally {
    ctx.restore();
  }
}
