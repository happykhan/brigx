import type { ArcScene } from '../plotScene';

interface PlotBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Undo pan and zoom so the canvas edges are relative to the plot centre. */
function visibleBounds(ctx: CanvasRenderingContext2D, cx: number, cy: number): PlotBounds | null {
  const { a: scaleX, d: scaleY, e: offsetX, f: offsetY, b, c } = ctx.getTransform();
  // For rotation, skew or reflection, play it safe and draw every arc.
  if (b || c || scaleX <= 0 || scaleY <= 0) return null;

  const padding = 2; // Keep antialiased pixels at the canvas edges.
  return {
    left: (-padding - offsetX) / scaleX - cx,
    right: (ctx.canvas.width + padding - offsetX) / scaleX - cx,
    top: (-padding - offsetY) / scaleY - cy,
    bottom: (ctx.canvas.height + padding - offsetY) / scaleY - cy,
  };
}

function isOffscreen(arc: ArcScene, bounds: PlotBounds): boolean {
  if (arc.endAngle < arc.startAngle || arc.innerRadius < 0 || arc.innerRadius > arc.outerRadius) {
    return false;
  }

  const midRadius = (arc.innerRadius + arc.outerRadius) / 2;
  const midAngle = (arc.startAngle + arc.endAngle) / 2;
  const x = midRadius * Math.cos(midAngle);
  const y = midRadius * Math.sin(midAngle);

  // From the midpoint, half the thickness plus half the outer arc length
  // reaches every point on the arc. Skip it only if the entire box is outside.
  const thickness = arc.outerRadius - arc.innerRadius;
  const outerLength = arc.outerRadius * (arc.endAngle - arc.startAngle);
  const reach = (thickness + outerLength) / 2;
  return x + reach < bounds.left || x - reach > bounds.right ||
    y + reach < bounds.top || y - reach > bounds.bottom;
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
      if (bounds && isOffscreen(arc, bounds)) continue;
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
