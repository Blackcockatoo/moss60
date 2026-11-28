import type { Entity, MossDocument, ViewState, WireEntity } from "./types.ts";

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function projectWire(wire: WireEntity, turn: number): { x: number; y: number; z: number }[] {
  return wire.vertices.map((v) => {
    if (v.length >= 4) {
      const x0 = v[0] ?? 0;
      const y0 = v[1] ?? 0;
      const z0 = v[2] ?? 0;
      const w0 = v[3] ?? 0;
      const c1 = Math.cos(turn);
      const s1 = Math.sin(turn);
      const c2 = Math.cos(turn * 0.73);
      const s2 = Math.sin(turn * 0.73);
      const x1 = x0 * c1 - w0 * s1;
      const w1 = x0 * s1 + w0 * c1;
      const y1 = y0 * c2 - z0 * s2;
      const z1 = y0 * s2 + z0 * c2;
      const k = 3.2 / (3.2 - w1);
      const x3 = x1 * k;
      const y3 = y1 * k;
      const z3 = z1 * k;
      const k2 = 5 / (5 - z3);
      return { x: x3 * k2 * wire.scale + wire.offsetX, y: y3 * k2 * wire.scale + wire.offsetY, z: z3 };
    }
    const x0 = v[0] ?? 0;
    const y0 = v[1] ?? 0;
    const z0 = v[2] ?? 0;
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const x1 = x0 * c + z0 * s;
    const z1 = -x0 * s + z0 * c;
    const ct = 0.82;
    const st = 0.57;
    const y2 = y0 * ct - z1 * st;
    const z2 = y0 * st + z1 * ct;
    const k = 6.5 / (6.5 - z2);
    return { x: x1 * k * wire.scale + wire.offsetX, y: y2 * k * wire.scale + wire.offsetY, z: z2 };
  });
}

export function entityBounds(doc: MossDocument, turn: number): Bounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const add = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  };
  for (const e of doc.entities) {
    if (!e.visible) continue;
    if (e.type === "point") add(e.x, e.y);
    else if (e.type === "circle" || e.type === "arc") {
      add(e.cx - e.r, e.cy - e.r);
      add(e.cx + e.r, e.cy + e.r);
    } else if (e.type === "segment") {
      add(e.x1, e.y1);
      add(e.x2, e.y2);
    } else if (e.type === "polygon") {
      for (const p of e.points) add(p.x, p.y);
    } else if (e.type === "wire") {
      for (const p of projectWire(e, turn)) add(p.x, p.y);
    }
  }
  if (!Number.isFinite(minX)) return { minX: -doc.unit, minY: -doc.unit, maxX: doc.unit, maxY: doc.unit };
  return { minX, minY, maxX, maxY };
}

export function fitView(bounds: Bounds, width: number, height: number): ViewState {
  const dx = Math.max(1, bounds.maxX - bounds.minX);
  const dy = Math.max(1, bounds.maxY - bounds.minY);
  const pad = 0.86;
  const k = Math.max(0.08, Math.min(12, Math.min((width * pad) / dx, (height * pad) / dy)));
  return {
    cx: (bounds.minX + bounds.maxX) / 2,
    cy: (bounds.minY + bounds.maxY) / 2,
    k,
    turn: 0.6,
  };
}

export function clientToWorld(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  view: ViewState,
): { x: number; y: number } {
  const sx = clientX - rect.left - rect.width / 2;
  const sy = clientY - rect.top - rect.height / 2;
  return { x: view.cx + sx / view.k, y: view.cy - sy / view.k };
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function hitTest(doc: MossDocument, x: number, y: number, tol: number, visibleStep: number | null): Entity | null {
  const visible = (e: Entity) => e.visible && (visibleStep == null || e.step <= visibleStep);
  let bestEntity: Entity | null = null;
  let bestD = Infinity;
  let bestRank = -1;
  const consider = (e: Entity, d: number, rank: number) => {
    if (d > tol) return;
    if (rank > bestRank || (rank === bestRank && d < bestD)) {
      bestEntity = e;
      bestD = d;
      bestRank = rank;
    }
  };
  for (const e of doc.entities) {
    if (!visible(e)) continue;
    if (e.type === "point") consider(e, Math.hypot(e.x - x, e.y - y), 3);
    else if (e.type === "segment") consider(e, distToSegment(x, y, e.x1, e.y1, e.x2, e.y2), 2);
    else if (e.type === "circle") consider(e, Math.abs(Math.hypot(e.cx - x, e.cy - y) - e.r), 1);
    else if (e.type === "arc") {
      const d = Math.hypot(e.cx - x, e.cy - y);
      consider(e, Math.abs(d - e.r), 1);
    }
  }
  return bestEntity;
}

export function snapWorld(
  doc: MossDocument,
  x: number,
  y: number,
  tol: number,
): { x: number; y: number; id?: string } {
  let best: { x: number; y: number; id: string; d: number } | null = null;
  for (const e of doc.entities) {
    if (e.type !== "point" || !e.visible) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d <= tol && (!best || d < best.d)) best = { x: e.x, y: e.y, id: e.id, d };
  }
  return best ? { x: best.x, y: best.y, id: best.id } : { x, y };
}

export function arcPoints(cx: number, cy: number, r: number, a0: number, sweep: number, steps = 28): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  const n = Math.max(8, Math.ceil((Math.abs(sweep) / (Math.PI / 2)) * steps));
  for (let i = 0; i <= n; i++) {
    const a = a0 + sweep * (i / n);
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}
