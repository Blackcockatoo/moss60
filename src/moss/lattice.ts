import type { IndexMode } from "./types.ts";

export interface Axial {
  q: number;
  r: number;
}

export interface LatticeNode extends Axial {
  x: number;
  y: number;
  ring: number;
}

export function axialToWorld(q: number, r: number, unit: number): { x: number; y: number } {
  return {
    x: unit * (q + r / 2),
    y: unit * (Math.sqrt(3) / 2) * r,
  };
}

export function ringOf(q: number, r: number): number {
  const s = -q - r;
  return Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
}

const DIRS: readonly (readonly [number, number])[] = [
  [1, -1],
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
];

/** Hex ring in axial coordinates. Ring 0 is the origin. Ring n has 6n cells. */
export function hexRing(n: number): Axial[] {
  if (n === 0) return [{ q: 0, r: 0 }];
  let q = -n;
  let r = 0;
  const out: Axial[] = [];
  for (let i = 0; i < 6; i++) {
    const dir = DIRS[i]!;
    for (let j = 0; j < n; j++) {
      out.push({ q, r });
      q += dir[0];
      r += dir[1];
    }
  }
  return out;
}

export function collectRings(from: number, to: number, unit: number): LatticeNode[] {
  const nodes: LatticeNode[] = [];
  for (let n = from; n <= to; n++) {
    for (const cell of hexRing(n)) {
      const p = axialToWorld(cell.q, cell.r, unit);
      nodes.push({ q: cell.q, r: cell.r, x: p.x, y: p.y, ring: n });
    }
  }
  return nodes;
}

function ang(n: LatticeNode): number {
  return Math.atan2(n.y, n.x);
}

function orderByRings(nodes: LatticeNode[], direction: 1 | -1, spiral: boolean): LatticeNode[] {
  const rings = new Map<number, LatticeNode[]>();
  for (const n of nodes) {
    const list = rings.get(n.ring);
    if (list) list.push(n);
    else rings.set(n.ring, [n]);
  }
  const keys = [...rings.keys()].sort((a, b) => a - b);
  const out: LatticeNode[] = [];
  let start = -Math.PI;
  for (const key of keys) {
    const list = [...(rings.get(key) ?? [])].sort((a, b) => direction * (ang(a) - ang(b)));
    if (!spiral) {
      out.push(...list);
      continue;
    }
    const ordered = [...list].sort((a, b) => ang(a) - ang(b));
    let idx = ordered.findIndex((n) => ang(n) >= start - 1e-8);
    if (idx < 0) idx = 0;
    const turned = ordered.slice(idx).concat(ordered.slice(0, idx));
    out.push(...turned);
    const last = turned[turned.length - 1];
    if (last) start = ang(last);
  }
  return out;
}

function orderRadial(nodes: LatticeNode[]): LatticeNode[] {
  const sector = (n: LatticeNode) => {
    const deg = ((ang(n) * 180) / Math.PI + 360) % 360;
    return Math.floor(deg / 60) % 6;
  };
  return [...nodes].sort((a, b) => {
    const ds = sector(a) - sector(b);
    if (ds) return ds;
    if (a.ring !== b.ring) return a.ring - b.ring;
    return ang(a) - ang(b);
  });
}

function orderOpposite(nodes: LatticeNode[]): LatticeNode[] {
  const key = (q: number, r: number) => `${q},${r}`;
  const map = new Map(nodes.map((n) => [key(n.q, n.r), n]));
  const used = new Set<string>();
  const pairs: [LatticeNode, LatticeNode][] = [];
  const sorted = [...nodes].sort((a, b) => a.ring - b.ring || ang(a) - ang(b));
  for (const n of sorted) {
    const k = key(n.q, n.r);
    if (used.has(k)) continue;
    const opp = map.get(key(-n.q, -n.r));
    if (!opp || opp === n) continue;
    used.add(k);
    used.add(key(opp.q, opp.r));
    const norm = (ang(n) + Math.PI * 2) % (Math.PI * 2);
    if (norm >= Math.PI) pairs.push([opp, n]);
    else pairs.push([n, opp]);
  }
  pairs.sort((a, b) => a[0].ring - b[0].ring || ang(a[0]) - ang(b[0]));
  const out: LatticeNode[] = [];
  const tail: LatticeNode[] = [];
  for (const [a, b] of pairs) {
    out.push(a);
    tail.push(b);
  }
  return out.concat(tail);
}

export function orderNodes(nodes: LatticeNode[], mode: IndexMode): LatticeNode[] {
  if (mode === "opposite-pairs") return orderOpposite(nodes);
  if (mode === "radial") return orderRadial(nodes);
  if (mode === "ring-cw") return orderByRings(nodes, -1, false);
  if (mode === "spiral") return orderByRings(nodes, 1, true);
  return orderByRings(nodes, 1, false);
}

export function countThroughRing(n: number): number {
  return 1 + 3 * n * (n + 1);
}
