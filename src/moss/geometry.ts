export interface XY {
  x: number;
  y: number;
}

export function epsFor(unit: number): number {
  return Math.max(1e-8, Math.abs(unit) * 1e-6);
}

export function rotateAround(x: number, y: number, cx: number, cy: number, deg: number): XY {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = x - cx;
  const dy = y - cy;
  return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
}

export type HitKind = "secant" | "tangent";

export interface CircleHit {
  x: number;
  y: number;
  kind: HitKind;
  parents: [string, string];
}

export function circleCircle(
  c1: { id: string; cx: number; cy: number; r: number },
  c2: { id: string; cx: number; cy: number; r: number },
  eps: number,
): { status: "coincident" | "disjoint" | "contained" | "ok"; points: CircleHit[] } {
  const dx = c2.cx - c1.cx;
  const dy = c2.cy - c1.cy;
  const d = Math.hypot(dx, dy);
  if (d <= eps && Math.abs(c1.r - c2.r) <= eps) return { status: "coincident", points: [] };
  if (d > c1.r + c2.r + eps) return { status: "disjoint", points: [] };
  if (d < Math.abs(c1.r - c2.r) - eps) return { status: "contained", points: [] };
  const a = (c1.r * c1.r - c2.r * c2.r + d * d) / (2 * d);
  const h2 = c1.r * c1.r - a * a;
  const xm = c1.cx + (a * dx) / d;
  const ym = c1.cy + (a * dy) / d;
  if (h2 <= eps * eps) {
    return {
      status: "ok",
      points: [{ x: xm, y: ym, kind: "tangent", parents: [c1.id, c2.id] }],
    };
  }
  const h = Math.sqrt(Math.max(0, h2));
  const rx = (-dy * h) / d;
  const ry = (dx * h) / d;
  return {
    status: "ok",
    points: [
      { x: xm + rx, y: ym + ry, kind: "secant", parents: [c1.id, c2.id] },
      { x: xm - rx, y: ym - ry, kind: "secant", parents: [c1.id, c2.id] },
    ],
  };
}

export function lineLine(
  a1: XY,
  a2: XY,
  b1: XY,
  b2: XY,
  infiniteA: boolean,
  infiniteB: boolean,
  eps: number,
): XY | null {
  const dax = a2.x - a1.x;
  const day = a2.y - a1.y;
  const dbx = b2.x - b1.x;
  const dby = b2.y - b1.y;
  const den = dax * dby - day * dbx;
  if (Math.abs(den) <= eps * Math.max(1, Math.hypot(dax, day), Math.hypot(dbx, dby))) return null;
  const t = ((b1.x - a1.x) * dby - (b1.y - a1.y) * dbx) / den;
  const u = ((b1.x - a1.x) * day - (b1.y - a1.y) * dax) / den;
  if (!infiniteA && (t < -eps || t > 1 + eps)) return null;
  if (!infiniteB && (u < -eps || u > 1 + eps)) return null;
  return { x: a1.x + t * dax, y: a1.y + t * day };
}

export function circleLine(
  c: { cx: number; cy: number; r: number },
  p1: XY,
  p2: XY,
  infinite: boolean,
  eps: number,
): { point: XY; kind: HitKind }[] {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const fx = p1.x - c.cx;
  const fy = p1.y - c.cy;
  const a = dx * dx + dy * dy;
  if (a <= eps * eps) return [];
  const b = 2 * (fx * dx + fy * dy);
  const cc = fx * fx + fy * fy - c.r * c.r;
  const disc = b * b - 4 * a * cc;
  if (disc < -eps) return [];
  const push = (t: number, kind: HitKind, out: { point: XY; kind: HitKind }[]) => {
    if (!infinite && (t < -eps || t > 1 + eps)) return;
    out.push({ point: { x: p1.x + t * dx, y: p1.y + t * dy }, kind });
  };
  const out: { point: XY; kind: HitKind }[] = [];
  if (disc <= eps) {
    push(-b / (2 * a), "tangent", out);
    return out;
  }
  const sd = Math.sqrt(disc);
  push((-b - sd) / (2 * a), "secant", out);
  push((-b + sd) / (2 * a), "secant", out);
  return out;
}

export interface MergedNode {
  x: number;
  y: number;
  parents: string[];
  kind: HitKind;
}

export function dedupePoints(
  raw: { x: number; y: number; parents: string[]; kind: HitKind }[],
  eps: number,
): MergedNode[] {
  const cell = Math.max(eps, 1e-12);
  const grid = new Map<string, number[]>();
  const merged: { x: number; y: number; parents: Set<string>; tangent: boolean; secant: boolean }[] = [];
  const key = (ix: number, iy: number) => `${ix},${iy}`;

  for (const p of raw) {
    const ix = Math.round(p.x / cell);
    const iy = Math.round(p.y / cell);
    let found = -1;
    for (let dx = -1; dx <= 1 && found < 0; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const bucket = grid.get(key(ix + dx, iy + dy));
        if (!bucket) continue;
        for (const idx of bucket) {
          const m = merged[idx];
          if (m && Math.hypot(m.x - p.x, m.y - p.y) <= eps * 2) {
            found = idx;
            break;
          }
        }
        if (found >= 0) break;
      }
    }
    if (found < 0) {
      const idx = merged.length;
      merged.push({
        x: p.x,
        y: p.y,
        parents: new Set(p.parents),
        tangent: p.kind === "tangent",
        secant: p.kind === "secant",
      });
      const k = key(ix, iy);
      const bucket = grid.get(k);
      if (bucket) bucket.push(idx);
      else grid.set(k, [idx]);
    } else {
      const m = merged[found];
      if (!m) continue;
      for (const id of p.parents) m.parents.add(id);
      if (p.kind === "tangent") m.tangent = true;
      if (p.kind === "secant") m.secant = true;
    }
  }

  return merged.map((m) => ({
    x: m.x,
    y: m.y,
    parents: [...m.parents],
    kind: m.secant ? "secant" : "tangent",
  }));
}

export function circumcircle(a: XY, b: XY, c: XY, eps: number): { x: number; y: number; r: number } | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) <= eps) return null;
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  const x = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const y = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  return { x, y, r: Math.hypot(x - a.x, y - a.y) };
}

export function convexHull(points: XY[]): XY[] {
  const uniq = new Map<string, XY>();
  for (const p of points) uniq.set(`${p.x.toFixed(6)},${p.y.toFixed(6)}`, p);
  const pts = [...uniq.values()].sort((a, b) => a.x - b.x || a.y - b.y);
  if (pts.length <= 2) return pts;
  const cross = (o: XY, a: XY, b: XY) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: XY[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: XY[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop();
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

export function invertPoint(x: number, y: number, cx: number, cy: number, radius: number): XY | null {
  const dx = x - cx;
  const dy = y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 < 1e-18) return null;
  const k = (radius * radius) / d2;
  return { x: cx + dx * k, y: cy + dy * k };
}

export function midpoint(a: XY, b: XY): XY {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function perpBisectorEnds(a: XY, b: XY, reach: number): [XY, XY] {
  const m = midpoint(a, b);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;
  return [
    { x: m.x - px * reach, y: m.y - py * reach },
    { x: m.x + px * reach, y: m.y + py * reach },
  ];
}

export const PHI = (1 + Math.sqrt(5)) / 2;

export function edgesByMinDistance(vertices: number[][], slack = 1.02): [number, number][] {
  let min = Infinity;
  const dists: number[] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const a = vertices[i]!;
      const b = vertices[j]!;
      let s = 0;
      const n = Math.max(a.length, b.length);
      for (let k = 0; k < n; k++) {
        const d = (a[k] ?? 0) - (b[k] ?? 0);
        s += d * d;
      }
      const dist = Math.sqrt(s);
      dists.push(dist);
      if (dist > 1e-9 && dist < min) min = dist;
    }
  }
  const edges: [number, number][] = [];
  let cursor = 0;
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const dist = dists[cursor++]!;
      if (dist <= min * slack && dist > 1e-9) edges.push([i, j]);
    }
  }
  return edges;
}
