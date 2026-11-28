import { circleCircle, circleLine, dedupePoints, epsFor, lineLine, type HitKind } from "./geometry.ts";
import type { Entity, LayerId, MossDocument, PointEntity, SegmentEntity, Source, Step } from "./types.ts";

export function emptyDoc(name = "Untitled", unit = 72): MossDocument {
  return {
    name,
    unit,
    presetId: null,
    indexMode: "opposite-pairs",
    steps: [],
    entities: [],
    derived: [],
  };
}

export class Builder {
  doc: MossDocument;
  private n = 1;
  stepIndex = -1;

  constructor(doc: MossDocument) {
    this.doc = doc;
    let max = 0;
    for (const e of doc.entities) {
      const match = /(\d+)$/.exec(e.id);
      if (match) max = Math.max(max, Number(match[1]));
    }
    this.n = max + 1;
  }

  step(id: string, label: string, detail?: string): number {
    this.doc.steps.push({ id, label, detail });
    this.stepIndex = this.doc.steps.length - 1;
    return this.stepIndex;
  }

  nid(prefix: string): string {
    const id = `${prefix}${this.n}`;
    this.n += 1;
    return id;
  }

  add<T extends Entity>(entity: T): T {
    if (entity.step < 0) entity.step = Math.max(0, this.stepIndex);
    this.doc.entities.push(entity);
    return entity;
  }

  point(
    x: number,
    y: number,
    opts: Partial<PointEntity> & { layer?: LayerId; source?: Source } = {},
  ): PointEntity {
    return this.add({
      id: opts.id ?? this.nid("p"),
      type: "point",
      x,
      y,
      layer: opts.layer ?? "neutral",
      parents: opts.parents ?? [],
      generation: opts.generation ?? 0,
      visible: opts.visible ?? true,
      locked: opts.locked ?? false,
      step: opts.step ?? this.stepIndex,
      source: opts.source ?? "preset",
      strand: opts.strand,
      strandIndex: opts.strandIndex,
      digitValue: opts.digitValue,
      latticeIndex: opts.latticeIndex,
      axialQ: opts.axialQ,
      axialR: opts.axialR,
      role: opts.role,
      label: opts.label,
      multiplicity: opts.multiplicity,
      isIntersection: opts.isIntersection,
    });
  }

  circle(
    cx: number,
    cy: number,
    r: number,
    opts: Partial<Entity> & { dashed?: boolean; layer?: LayerId; source?: Source } = {},
  ) {
    return this.add({
      id: opts.id ?? this.nid("c"),
      type: "circle" as const,
      cx,
      cy,
      r,
      dashed: opts.dashed,
      layer: opts.layer ?? "neutral",
      parents: opts.parents ?? [],
      generation: opts.generation ?? 0,
      visible: opts.visible ?? true,
      locked: opts.locked ?? false,
      step: opts.step ?? this.stepIndex,
      source: opts.source ?? "preset",
      strand: opts.strand,
      strandIndex: opts.strandIndex,
      digitValue: opts.digitValue,
      latticeIndex: opts.latticeIndex,
      axialQ: opts.axialQ,
      axialR: opts.axialR,
      role: opts.role,
      label: opts.label,
      multiplicity: opts.multiplicity,
    });
  }

  segment(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    opts: Partial<SegmentEntity> = {},
  ): SegmentEntity {
    return this.add({
      id: opts.id ?? this.nid("s"),
      type: "segment",
      x1,
      y1,
      x2,
      y2,
      infinite: opts.infinite,
      layer: opts.layer ?? "neutral",
      parents: opts.parents ?? [],
      generation: opts.generation ?? 0,
      visible: opts.visible ?? true,
      locked: opts.locked ?? false,
      step: opts.step ?? this.stepIndex,
      source: opts.source ?? "preset",
      strand: opts.strand,
      strandIndex: opts.strandIndex,
      digitValue: opts.digitValue,
      role: opts.role,
      label: opts.label,
    });
  }

  arc(
    cx: number,
    cy: number,
    r: number,
    a0: number,
    sweep: number,
    opts: Partial<Entity> & { layer?: LayerId; source?: Source } = {},
  ) {
    return this.add({
      id: opts.id ?? this.nid("a"),
      type: "arc" as const,
      cx,
      cy,
      r,
      a0,
      sweep,
      layer: opts.layer ?? "neutral",
      parents: opts.parents ?? [],
      generation: opts.generation ?? 1,
      visible: true,
      locked: false,
      step: opts.step ?? this.stepIndex,
      source: opts.source ?? "preset",
      role: opts.role,
      label: opts.label,
    });
  }

  polygon(points: { x: number; y: number }[], opts: Partial<Entity> & { layer?: LayerId } = {}) {
    return this.add({
      id: opts.id ?? this.nid("g"),
      type: "polygon" as const,
      points,
      layer: opts.layer ?? "neutral",
      parents: opts.parents ?? [],
      generation: opts.generation ?? 0,
      visible: true,
      locked: false,
      step: opts.step ?? this.stepIndex,
      source: opts.source ?? "preset",
      role: opts.role,
      label: opts.label,
    });
  }

  wire(opts: {
    dim: 3 | 4;
    vertices: number[][];
    edges: [number, number][];
    scale: number;
    offsetX?: number;
    offsetY?: number;
    layer?: LayerId;
    role?: string;
    label?: string;
    source?: Source;
  }) {
    return this.add({
      id: this.nid("w"),
      type: "wire" as const,
      dim: opts.dim,
      vertices: opts.vertices,
      edges: opts.edges,
      scale: opts.scale,
      offsetX: opts.offsetX ?? 0,
      offsetY: opts.offsetY ?? 0,
      layer: opts.layer ?? "neutral",
      parents: [],
      generation: 0,
      visible: true,
      locked: false,
      step: this.stepIndex,
      source: opts.source ?? "preset",
      role: opts.role,
      label: opts.label,
    });
  }
}

export interface IntersectFilter {
  mode: "all" | "tangent" | "cross" | "multiplicity";
  minParents: number;
}

export function registerIntersections(doc: MossDocument, filter: IntersectFilter = { mode: "all", minParents: 2 }): MossDocument {
  const eps = epsFor(doc.unit);
  const kept = doc.entities
    .filter((e) => e.source !== "intersection")
    .map((e) => ({ ...e, parents: [...e.parents] }));
  const circles = kept.filter((e) => e.type === "circle" && e.visible && e.role !== "guide");
  const segments = kept.filter((e) => e.type === "segment" && e.visible);
  const raw: { x: number; y: number; parents: string[]; kind: HitKind }[] = [];

  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const a = circles[i];
      const b = circles[j];
      if (a?.type !== "circle" || b?.type !== "circle") continue;
      const hit = circleCircle(a, b, eps);
      if (hit.status !== "ok") continue;
      for (const p of hit.points) raw.push(p);
    }
  }

  for (let i = 0; i < segments.length; i++) {
    for (let j = i + 1; j < segments.length; j++) {
      const a = segments[i];
      const b = segments[j];
      if (a?.type !== "segment" || b?.type !== "segment") continue;
      const hit = lineLine(
        { x: a.x1, y: a.y1 },
        { x: a.x2, y: a.y2 },
        { x: b.x1, y: b.y1 },
        { x: b.x2, y: b.y2 },
        Boolean(a.infinite),
        Boolean(b.infinite),
        eps,
      );
      if (hit) raw.push({ ...hit, parents: [a.id, b.id], kind: "secant" });
    }
  }

  for (const seg of segments) {
    if (seg.type !== "segment") continue;
    for (const circle of circles) {
      if (circle.type !== "circle") continue;
      const hits = circleLine(
        circle,
        { x: seg.x1, y: seg.y1 },
        { x: seg.x2, y: seg.y2 },
        Boolean(seg.infinite),
        eps,
      );
      for (const h of hits) {
        raw.push({ x: h.point.x, y: h.point.y, parents: [seg.id, circle.id], kind: h.kind });
      }
    }
  }

  let merged = dedupePoints(raw, eps);
  if (filter.mode === "tangent") merged = merged.filter((m) => m.kind === "tangent");
  if (filter.mode === "multiplicity") merged = merged.filter((m) => m.parents.length >= filter.minParents);
  if (filter.mode === "cross") {
    const layerOf = new Map(kept.map((e) => [e.id, e.layer]));
    merged = merged.filter((m) => {
      const layers = new Set(m.parents.map((id) => layerOf.get(id)));
      return layers.size >= 2;
    });
  }

  const points = kept.filter((e) => e.type === "point");
  const fresh: Entity[] = [];
  const step = Math.max(0, doc.steps.length - 1);

  for (const node of merged) {
    const existing = points.find((p) => p.type === "point" && Math.hypot(p.x - node.x, p.y - node.y) <= eps * 4);
    if (existing && existing.type === "point") {
      const parents = new Set([...existing.parents, ...node.parents]);
      existing.parents = [...parents];
      existing.multiplicity = parents.size;
      existing.isIntersection = true;
      continue;
    }
    fresh.push({
      id: `n${Math.round(node.x * 1000)}_${Math.round(node.y * 1000)}`,
      type: "point",
      x: node.x,
      y: node.y,
      layer: "neutral",
      parents: node.parents,
      generation: 2,
      visible: true,
      locked: false,
      step,
      source: "intersection",
      role: "intersection",
      multiplicity: node.parents.length,
      isIntersection: true,
      label: node.kind === "tangent" ? "tangent" : undefined,
    });
  }

  return { ...doc, entities: [...kept, ...fresh] };
}

export function cloneDoc(doc: MossDocument): MossDocument {
  return structuredClone(doc);
}

export function findStep(doc: MossDocument, id: string): number {
  return doc.steps.findIndex((s: Step) => s.id === id);
}
