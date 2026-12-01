import type { CpetRow, LineState } from "@/types/cpet";

export interface Point {
  x: number;
  y: number;
}

export interface LineFit {
  slope: number;
  intercept: number;
}

/** Ordinary least-squares fit of y on x. */
export function fitLine(points: Point[]): LineFit {
  const n = points.length;
  if (n === 0) return { slope: 0, intercept: 0 };
  const mx = points.reduce((a, p) => a + p.x, 0) / n;
  const my = points.reduce((a, p) => a + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const p of points) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const slope = sxx === 0 ? 0 : sxy / sxx;
  return { slope, intercept: my - slope * mx };
}

/** Build a LineState spanning [x1, x2] from a fit. */
export function lineFromFit(fit: LineFit, x1: number, x2: number): LineState {
  return { x1, y1: fit.intercept + fit.slope * x1, x2, y2: fit.intercept + fit.slope * x2 };
}

export const lineSlope = (l: LineState): number =>
  l.x2 === l.x1 ? 0 : (l.y2 - l.y1) / (l.x2 - l.x1);

export const lineIntercept = (l: LineState): number => l.y1 - lineSlope(l) * l.x1;

/** x where two lines intersect, or null if (near-)parallel. */
export function intersectionX(a: LineState, b: LineState): number | null {
  const ma = lineSlope(a);
  const mb = lineSlope(b);
  if (Math.abs(ma - mb) < 1e-12) return null;
  return (lineIntercept(b) - lineIntercept(a)) / (ma - mb);
}

export interface VSlopeResult {
  line1: LineState;
  line2: LineState;
  breakpointX: number;
}

/**
 * V-slope method: two-segment least-squares fit. Splits the x-sorted points at
 * every candidate index and keeps the split with the lowest total SSE.
 * breakpointX = intersection of the two fitted lines (clamped to the data
 * domain); falls back to the split point when the lines are parallel.
 */
export function vSlope(points: Point[], minSegment = 3): VSlopeResult | null {
  const pts = [...points]
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .sort((a, b) => a.x - b.x);
  if (pts.length < minSegment * 2) return null;

  let best: { sse: number; k: number; left: LineFit; right: LineFit } | null = null;
  for (let k = minSegment - 1; k <= pts.length - minSegment; k++) {
    const left = fitLine(pts.slice(0, k + 1));
    const right = fitLine(pts.slice(k + 1));
    let sse = 0;
    for (let i = 0; i <= k; i++) sse += (pts[i].y - (left.intercept + left.slope * pts[i].x)) ** 2;
    for (let i = k + 1; i < pts.length; i++)
      sse += (pts[i].y - (right.intercept + right.slope * pts[i].x)) ** 2;
    if (!best || sse < best.sse) best = { sse, k, left, right };
  }
  if (!best) return null;

  const x1 = pts[0].x;
  const x2 = pts[pts.length - 1].x;
  const splitX = pts[best.k].x;
  // Extend both fitted lines across the full x-domain (lower slope beyond its
  // final point, upper slope beyond its first point) so the intersection is
  // always visible. Slopes/intercepts — and therefore the breakpoint — are
  // unaffected by the endpoints.
  const line1 = lineFromFit(best.left, x1, x2);
  const line2 = lineFromFit(best.right, x1, x2);
  const ix = intersectionX(line1, line2);
  const breakpointX = ix !== null ? Math.min(Math.max(ix, x1), x2) : splitX;
  return { line1, line2, breakpointX };
}

/** Round outward to the next multiple of step (e.g. 0.5). */
export const roundUpTo = (v: number, step: number): number => Math.ceil(v / step - 1e-9) * step;
export const roundDownTo = (v: number, step: number): number => Math.floor(v / step + 1e-9) * step;

/** Rows used for analysis: Load stage if present, otherwise all rows. */
export function analysisRows(rows: CpetRow[]): CpetRow[] {
  const load = rows.filter((r) => r.stage === 3);
  return load.length > 0 ? load : rows;
}

/** Extract an x/y series from rows, dropping non-finite values. */
export function series(rows: CpetRow[], xKey: string, yKey: string, xDiv = 1, yDiv = 1): Point[] {
  return rows
    .map((r) => ({ x: Number(r[xKey]) / xDiv, y: Number(r[yKey]) / yDiv }))
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
}

export function extent(points: Point[], key: "x" | "y"): [number, number] {
  if (points.length === 0) return [0, 1];
  let min = Infinity;
  let max = -Infinity;
  for (const p of points) {
    const v = p[key];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (min === max) {
    min -= 1;
    max += 1;
  }
  return [min, max];
}
