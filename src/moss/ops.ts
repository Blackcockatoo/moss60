import { Builder } from "./document.ts";
import {
  circumcircle,
  convexHull,
  epsFor,
  invertPoint,
  midpoint,
  perpBisectorEnds,
  rotateAround,
  type XY,
} from "./geometry.ts";
import type { Entity, MossDocument, PointEntity } from "./types.ts";

function mapXY(e: Entity, fn: (x: number, y: number) => XY): Entity {
  if (e.type === "point") {
    const p = fn(e.x, e.y);
    return { ...e, x: p.x, y: p.y };
  }
  if (e.type === "circle") {
    const p = fn(e.cx, e.cy);
    return { ...e, cx: p.x, cy: p.y };
  }
  if (e.type === "segment") {
    const a = fn(e.x1, e.y1);
    const b = fn(e.x2, e.y2);
    return { ...e, x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  }
  if (e.type === "arc") {
    const p = fn(e.cx, e.cy);
    return { ...e, cx: p.x, cy: p.y };
  }
  if (e.type === "polygon") {
    return { ...e, points: e.points.map((pt) => fn(pt.x, pt.y)) };
  }
  if (e.type === "wire") {
    const o = fn(e.offsetX, e.offsetY);
    return { ...e, offsetX: o.x, offsetY: o.y };
  }
  return e;
}

export function transformSelected(
  doc: MossDocument,
  ids: string[],
  fn: (x: number, y: number) => XY,
): MossDocument {
  const set = new Set(ids);
  return {
    ...doc,
    entities: doc.entities.map((e) => (set.has(e.id) && !e.locked ? mapXY(e, fn) : e)),
  };
}

export function selectionCentroid(doc: MossDocument, ids: string[]): XY {
  const set = new Set(ids);
  const pts: XY[] = [];
  for (const e of doc.entities) {
    if (!set.has(e.id)) continue;
    if (e.type === "point") pts.push({ x: e.x, y: e.y });
    else if (e.type === "circle") pts.push({ x: e.cx, y: e.cy });
    else if (e.type === "segment") {
      pts.push({ x: e.x1, y: e.y1 }, { x: e.x2, y: e.y2 });
    }
  }
  if (pts.length === 0) return { x: 0, y: 0 };
  return {
    x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
    y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
  };
}

export function rotateSelection(doc: MossDocument, ids: string[], deg: number): MossDocument {
  const c = selectionCentroid(doc, ids);
  return transformSelected(doc, ids, (x, y) => rotateAround(x, y, c.x, c.y, deg));
}

export function reflectSelection(doc: MossDocument, ids: string[]): MossDocument {
  const c = selectionCentroid(doc, ids);
  return transformSelected(doc, ids, (x, y) => ({ x: c.x - (x - c.x), y }));
}

export function scaleSelection(doc: MossDocument, ids: string[], factor: number): MossDocument {
  const c = selectionCentroid(doc, ids);
  const moved = transformSelected(doc, ids, (x, y) => ({
    x: c.x + (x - c.x) * factor,
    y: c.y + (y - c.y) * factor,
  }));
  const set = new Set(ids);
  return {
    ...moved,
    entities: moved.entities.map((e) => {
      if (!set.has(e.id) || e.locked) return e;
      if (e.type === "circle" || e.type === "arc") return { ...e, r: e.r * Math.abs(factor) };
      if (e.type === "wire") return { ...e, scale: e.scale * Math.abs(factor) };
      return e;
    }),
  };
}

function pointsOf(doc: MossDocument, ids: string[]): PointEntity[] {
  const set = new Set(ids);
  return doc.entities.filter((e): e is PointEntity => e.type === "point" && set.has(e.id));
}

const opN = 1;

export function withBuilder(doc: MossDocument, fn: (b: Builder) => void): MossDocument {
  const b = new Builder(doc);
  b.step(`op-${opN}`, "Derived construction");
  fn(b);
  return b.doc;
}

export function addMidpoint(doc: MossDocument, ids: string[]): MossDocument {
  const pts = pointsOf(doc, ids);
  if (pts.length < 2) return doc;
  const a = pts[0]!;
  const b = pts[1]!;
  const m = midpoint(a, b);
  return withBuilder(doc, (builder) => {
    builder.point(m.x, m.y, {
      layer: "neutral",
      role: "midpoint",
      source: "op",
      parents: [a.id, b.id],
      generation: 1,
    });
  });
}

export function addBisector(doc: MossDocument, ids: string[]): MossDocument {
  const pts = pointsOf(doc, ids);
  if (pts.length < 2) return doc;
  const a = pts[0]!;
  const b = pts[1]!;
  const [p, q] = perpBisectorEnds(a, b, doc.unit * 4);
  return withBuilder(doc, (builder) => {
    const m = midpoint(a, b);
    builder.point(m.x, m.y, { layer: "neutral", role: "midpoint", source: "op", parents: [a.id, b.id], generation: 1 });
    builder.segment(p.x, p.y, q.x, q.y, {
      layer: "guide",
      role: "bisector",
      source: "op",
      infinite: true,
      parents: [a.id, b.id],
    });
  });
}

export function addCircumcircle(doc: MossDocument, ids: string[]): MossDocument {
  const pts = pointsOf(doc, ids);
  if (pts.length < 3) return doc;
  const hit = circumcircle(pts[0]!, pts[1]!, pts[2]!, epsFor(doc.unit));
  if (!hit) return doc;
  return withBuilder(doc, (builder) => {
    builder.circle(hit.x, hit.y, hit.r, {
      layer: "blue",
      role: "circumcircle",
      source: "op",
      parents: pts.slice(0, 3).map((p) => p.id),
      generation: 1,
    });
    builder.point(hit.x, hit.y, { layer: "blue", role: "circumcenter", source: "op", generation: 1 });
  });
}

export function addHull(doc: MossDocument, ids: string[]): MossDocument {
  const set = new Set(ids);
  const cloud: XY[] = [];
  for (const e of doc.entities) {
    if (!set.has(e.id)) continue;
    if (e.type === "point") cloud.push(e);
    if (e.type === "circle") cloud.push({ x: e.cx, y: e.cy });
  }
  const hull = convexHull(cloud);
  if (hull.length < 2) return doc;
  return withBuilder(doc, (builder) => {
    for (let i = 0; i < hull.length; i++) {
      const a = hull[i]!;
      const b = hull[(i + 1) % hull.length]!;
      builder.segment(a.x, a.y, b.x, b.y, { layer: "neutral", role: "hull", source: "op" });
    }
  });
}

export function connectAll(doc: MossDocument, ids: string[]): MossDocument {
  const pts = pointsOf(doc, ids);
  if (pts.length < 2 || pts.length > 16) return doc;
  return withBuilder(doc, (builder) => {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i]!;
        const b = pts[j]!;
        builder.segment(a.x, a.y, b.x, b.y, {
          layer: "blue",
          role: "connection",
          source: "op",
          parents: [a.id, b.id],
        });
      }
    }
  });
}

export function invertSelection(doc: MossDocument, ids: string[]): MossDocument {
  const set = new Set(ids);
  const radius = doc.unit;
  return withBuilder(doc, (builder) => {
    for (const e of doc.entities) {
      if (!set.has(e.id) || e.type !== "point") continue;
      const p = invertPoint(e.x, e.y, 0, 0, radius);
      if (!p) continue;
      builder.point(p.x, p.y, {
        layer: "black",
        role: "inverse",
        source: "op",
        parents: [e.id],
        generation: e.generation + 1,
      });
    }
  });
}

export function duplicateSelection(doc: MossDocument, ids: string[]): MossDocument {
  const set = new Set(ids);
  const b = new Builder(doc);
  b.step("dup", "Duplicate");
  const shift = doc.unit * 0.35;
  for (const e of doc.entities) {
    if (!set.has(e.id) || e.locked) continue;
    const moved = mapXY(e, (x, y) => ({ x: x + shift, y: y + shift }));
    b.add({ ...moved, id: b.nid("d"), source: "op", parents: [e.id], generation: e.generation + 1, locked: false });
  }
  return b.doc;
}

export function eraseIds(doc: MossDocument, ids: string[]): MossDocument {
  const set = new Set(ids);
  return { ...doc, entities: doc.entities.filter((e) => !set.has(e.id) || e.locked) };
}

export function toggleLock(doc: MossDocument, ids: string[]): MossDocument {
  const set = new Set(ids);
  return { ...doc, entities: doc.entities.map((e) => (set.has(e.id) ? { ...e, locked: !e.locked } : e)) };
}

export function recurse(doc: MossDocument, depth: number, maxEntities: number): { doc: MossDocument; halted: boolean } {
  const seeds = doc.entities.filter((e) => e.type === "point" && e.isIntersection);
  const use = seeds.length > 0 ? seeds : doc.entities.filter((e) => e.type === "point" && e.role === "center");
  let radius = doc.unit / 2;
  const b = new Builder(doc);
  let halted = false;
  const capped = Math.min(Math.max(1, depth), 8);
  for (let d = 0; d < capped; d++) {
    if (b.doc.entities.length + use.length > maxEntities) {
      halted = true;
      break;
    }
    b.step(`recurse-${d}`, `Recurse depth ${d + 1}`, `Radius ${radius.toFixed(2)}`);
    for (const seed of use) {
      if (seed.type !== "point") continue;
      if (b.doc.entities.length >= maxEntities) {
        halted = true;
        break;
      }
      b.circle(seed.x, seed.y, radius, {
        layer: d % 2 === 0 ? "blue" : "red",
        role: "recursion",
        source: "recursion",
        parents: [seed.id],
        generation: d + 1,
      });
    }
    radius /= 2;
    if (halted) break;
  }
  return { doc: b.doc, halted };
}
