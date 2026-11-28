import { rotateAround } from "./geometry.ts";
import { collectRings, orderNodes } from "./lattice.ts";
import { DIGITS, type StrandId } from "./strands.ts";
import type { CircleEntity, Entity, IndexMode, MapConfig, MossDocument, PointEntity } from "./types.ts";

export const DEFAULT_MAP: MapConfig = {
  phase: 0,
  zeroMode: "min",
  blueRotation: 0,
  blackRotation: 0,
  blueMode: "chords",
  blackMode: "digit-radius",
  chordRule: "index+digit",
  radiusRule: "digit/10",
};

export function latticeCircles(doc: MossDocument): CircleEntity[] {
  return doc.entities.filter((e): e is CircleEntity => e.type === "circle" && e.role === "lattice");
}

export function reindex(doc: MossDocument, mode: IndexMode): MossDocument {
  const circles = latticeCircles(doc);
  if (circles.length === 0) return { ...doc, indexMode: mode };
  const unit = doc.unit;
  const nodes = orderNodes(collectRings(1, 4, unit), mode);
  const byAxial = new Map(circles.map((c) => [`${c.axialQ},${c.axialR}`, c]));
  const next = doc.entities.map((e) => ({ ...e }));
  nodes.forEach((n, latticeIndex) => {
    const circle = byAxial.get(`${n.q},${n.r}`);
    if (!circle) return;
    const copy = next.find((e) => e.id === circle.id);
    if (copy) copy.latticeIndex = latticeIndex;
    const center = next.find(
      (e) => e.type === "point" && e.role === "center" && e.axialQ === n.q && e.axialR === n.r,
    );
    if (center) center.latticeIndex = latticeIndex;
  });
  return { ...doc, indexMode: mode, entities: next };
}

function seatDigit(index: number, phase: number, strand: StrandId): { strandIndex: number; digit: number } {
  const strandIndex = ((index % 60) + (phase % 60) + 60) % 60;
  return { strandIndex, digit: DIGITS[strand][strandIndex] ?? 0 };
}

export function paintDigits(doc: MossDocument, phase: number, strand: StrandId = "red"): MossDocument {
  const entities = doc.entities.map((e) => {
    if (e.type !== "circle" || e.role !== "lattice" || e.latticeIndex == null) return e;
    const seat = seatDigit(e.latticeIndex, phase, strand);
    return { ...e, strand, strandIndex: seat.strandIndex, digitValue: seat.digit };
  });
  return { ...doc, entities };
}

function radiusFor(digit: number, unit: number, rule: MapConfig["radiusRule"], zeroMode: MapConfig["zeroMode"]): number | null {
  if (digit === 0) {
    if (zeroMode === "skip") return null;
    if (zeroMode === "point" || zeroMode === "marker") return unit * 0.035;
    return unit * 0.06;
  }
  if (rule === "unit") return unit;
  if (rule === "digit/9") return (unit * digit) / 9;
  return (unit * digit) / 10;
}

function destination(index: number, digit: number, rule: MapConfig["chordRule"]): number | null {
  if (rule === "digit-angle") return null;
  if (digit === 0 && rule !== "opposite") return null;
  if (rule === "opposite") return (index + 30) % 60;
  if (rule === "mul") return (index * Math.max(digit, 0)) % 60;
  return (index + digit) % 60;
}

export function applyMapping(doc: MossDocument, cfg: MapConfig): MossDocument {
  const painted = paintDigits(doc, cfg.phase, "red");
  const kept = painted.entities.filter((e) => e.source !== "mapping");
  const circles = kept.filter((e): e is CircleEntity => e.type === "circle" && e.role === "lattice");
  if (circles.length === 0) return { ...painted, entities: kept };
  const bySeat = new Map<number, CircleEntity>();
  for (const c of circles) {
    if (c.latticeIndex != null) bySeat.set(c.latticeIndex, c);
  }
  const blueStep = painted.steps.findIndex((s) => s.id === "map-blue");
  const blackStep = painted.steps.findIndex((s) => s.id === "map-black");
  const fallback = Math.max(0, painted.steps.length - 1);
  const added: Entity[] = [];

  const spin = (x: number, y: number, deg: number) => (deg ? rotateAround(x, y, 0, 0, deg) : { x, y });

  if (cfg.blueMode !== "off") {
    for (const circle of circles) {
      if (circle.latticeIndex == null) continue;
      const seat = seatDigit(circle.latticeIndex, cfg.phase, "blue");
      if (cfg.blueMode === "radial" || cfg.chordRule === "digit-angle") {
        if (seat.digit === 0 && cfg.zeroMode === "skip") continue;
        const theta = (seat.digit / 9) * Math.PI * 2;
        const end = spin(Math.cos(theta) * doc.unit * 4.2, Math.sin(theta) * doc.unit * 4.2, cfg.blueRotation);
        const start = spin(0, 0, cfg.blueRotation);
        added.push(ray(start, end, circle, seat, blueStep >= 0 ? blueStep : fallback, circle.latticeIndex));
        continue;
      }
      const destIndex = destination(circle.latticeIndex, seat.digit, cfg.chordRule);
      if (destIndex == null) continue;
      const dest = bySeat.get(destIndex);
      if (!dest || dest.id === circle.id) continue;
      const a = spin(circle.cx, circle.cy, cfg.blueRotation);
      const b = spin(dest.cx, dest.cy, cfg.blueRotation);
      added.push({
        id: `chord-${circle.latticeIndex}-${destIndex}`,
        type: "segment",
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        layer: "blue",
        parents: [circle.id, dest.id],
        generation: 1,
        visible: true,
        locked: false,
        step: blueStep >= 0 ? blueStep : fallback,
        source: "mapping",
        strand: "blue",
        strandIndex: seat.strandIndex,
        digitValue: seat.digit,
        latticeIndex: circle.latticeIndex,
        role: "chord",
      });
    }
  }

  if (cfg.blackMode === "digit-radius") {
    for (const circle of circles) {
      if (circle.latticeIndex == null) continue;
      const seat = seatDigit(circle.latticeIndex, cfg.phase, "black");
      const r = radiusFor(seat.digit, doc.unit, cfg.radiusRule, cfg.zeroMode);
      if (r == null) continue;
      const at = spin(circle.cx, circle.cy, cfg.blackRotation);
      added.push({
        id: `rad-${circle.latticeIndex}`,
        type: "circle",
        cx: at.x,
        cy: at.y,
        r,
        layer: "black",
        parents: [circle.id],
        generation: 1,
        visible: true,
        locked: false,
        step: blackStep >= 0 ? blackStep : fallback,
        source: "mapping",
        strand: "black",
        strandIndex: seat.strandIndex,
        digitValue: seat.digit,
        latticeIndex: circle.latticeIndex,
        role: seat.digit === 0 ? "zero-marker" : "digit-radius",
      });
    }
  }

  return { ...painted, entities: [...kept, ...added] };
}

function ray(
  start: { x: number; y: number },
  end: { x: number; y: number },
  circle: CircleEntity,
  seat: { strandIndex: number; digit: number },
  step: number,
  latticeIndex: number,
): Entity {
  return {
    id: `ray-${latticeIndex}`,
    type: "segment",
    x1: start.x,
    y1: start.y,
    x2: end.x,
    y2: end.y,
    layer: "blue",
    parents: [circle.id],
    generation: 1,
    visible: true,
    locked: false,
    step,
    source: "mapping",
    strand: "blue",
    strandIndex: seat.strandIndex,
    digitValue: seat.digit,
    role: "radial",
  };
}

export function centerOf(entities: Entity[]): { x: number; y: number } {
  const pts = entities.flatMap((e) => {
    if (e.type === "point") return [{ x: e.x, y: e.y }];
    if (e.type === "circle") return [{ x: e.cx, y: e.cy }];
    return [];
  });
  if (pts.length === 0) return { x: 0, y: 0 };
  return {
    x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
    y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
  };
}

export function pointPosition(e: PointEntity): { x: number; y: number } {
  return { x: e.x, y: e.y };
}
