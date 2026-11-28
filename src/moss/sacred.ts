import { Builder, emptyDoc } from "./document.ts";
import { DIGITS } from "./strands.ts";
import type { LayerId, MossDocument } from "./types.ts";
import { chainLinks, chainPoint, spectrumOf, type Isolation, type SlotOverride } from "../core/fourier.ts";
import { lucasSectors } from "../core/lucas.ts";
import { locusAngle } from "../core/sequences.ts";
import { linksFor } from "../core/synthesis.ts";
import type { StrandId } from "./strands.ts";

function base(id: string, name: string, unit = 72): Builder {
  const doc = emptyDoc(name, unit);
  doc.presetId = id;
  doc.indexMode = "opposite-pairs";
  return new Builder(doc);
}

/** Canonical diagram of ten equal circles and the twenty-two paths. Not a compass theorem. */
export function buildTree(unit = 72): MossDocument {
  const b = base("tree", "Tree of Life", unit);
  b.step("tree", "Tree of Life", "Ten equal circles. Twenty-two paths. A standard diagram, drawn to measure.");
  const r = unit * 0.42;
  const seats = [
    [0, 6.4],
    [2.15, 5],
    [-2.15, 5],
    [2.15, 3.2],
    [-2.15, 3.2],
    [0, 3.2],
    [2.15, 1.4],
    [-2.15, 1.4],
    [0, 0.2],
    [0, -1.5],
  ];
  const names = ["Kether", "Chokmah", "Binah", "Chesed", "Geburah", "Tiphareth", "Netzach", "Hod", "Yesod", "Malkuth"];
  const ids: string[] = [];
  seats.forEach((seat, index) => {
    const x = seat[0]! * unit;
    const y = seat[1]! * unit;
    const point = b.point(x, y, { layer: "neutral", role: "center", label: names[index], source: "preset" });
    ids.push(point.id);
    b.circle(x, y, r, { layer: index % 2 === 0 ? "blue" : "red", role: "tree", source: "preset", label: names[index] });
  });
  const paths: [number, number][] = [
    [0, 1], [0, 2], [0, 5],
    [1, 2], [1, 3], [1, 5],
    [2, 4], [2, 5],
    [3, 4], [3, 5], [3, 6],
    [4, 5], [4, 7],
    [5, 6], [5, 7], [5, 8],
    [6, 7], [6, 8], [6, 9],
    [7, 8], [7, 9],
    [8, 9],
  ];
  b.step("paths", "Twenty-two paths", `${paths.length} centre-to-centre segments.`);
  for (const [i, j] of paths) {
    const a = seats[i]!;
    const c = seats[j]!;
    b.segment(a[0]! * unit, a[1]! * unit, c[0]! * unit, c[1]! * unit, {
      layer: "black",
      role: "tree-path",
      source: "preset",
      parents: [ids[i]!, ids[j]!],
    });
  }
  return b.doc;
}

export function buildTriangular(unit = 56): MossDocument {
  const b = base("triangle", "Triangular lattice", unit);
  b.step("tri", "Triangular lattice", "Points with three equal directions. Edges, not a claim about the strands.");
  const nodes: { q: number; r: number; x: number; y: number }[] = [];
  for (let q = -3; q <= 3; q++) {
    for (let r = -3; r <= 3; r++) {
      if (Math.abs(q + r) > 3) continue;
      const x = unit * (q + r / 2);
      const y = unit * ((r * Math.sqrt(3)) / 2);
      nodes.push({ q, r, x, y });
      b.point(x, y, { layer: "neutral", role: "lattice", source: "preset", axialQ: q, axialR: r });
    }
  }
  const at = (q: number, r: number) => nodes.find((n) => n.q === q && n.r === r);
  for (const node of nodes) {
    for (const step of [
      [1, 0],
      [0, 1],
      [1, -1],
    ] as const) {
      const other = at(node.q + step[0], node.r + step[1]);
      if (!other) continue;
      if (other.q < node.q || (other.q === node.q && other.r < node.r)) continue;
      b.segment(node.x, node.y, other.x, other.y, { layer: "blue", role: "lattice-edge", source: "preset" });
    }
  }
  return b.doc;
}

export function regularVertices(sides: number, radius: number, rotation = -Math.PI / 2): { x: number; y: number }[] {
  return Array.from({ length: sides }, (_, i) => {
    const a = rotation + (2 * Math.PI * i) / sides;
    return { x: radius * Math.cos(a), y: radius * Math.sin(a) };
  });
}

export function buildRegular(sides: number, step = 1, unit = 160, layer: LayerId = "blue"): MossDocument {
  const name = step === 1 ? `Regular ${sides}` : `Star {${sides}/${step}}`;
  const b = base(step === 1 ? `gon-${sides}` : `star-${sides}-${step}`, name, unit);
  b.step("gon", name, "Vertices are equally spaced on a circle. Chord length is constant for a regular polygon.");
  const verts = regularVertices(sides, unit);
  const ids: string[] = [];
  verts.forEach((v, i) => {
    ids.push(b.point(v.x, v.y, { layer, role: "vertex", source: "preset", strandIndex: i }).id);
  });
  b.polygon(verts, { layer, role: "polygon", source: "preset" });
  for (let i = 0; i < sides; i++) {
    const j = (i + step) % sides;
    b.segment(verts[i]!.x, verts[i]!.y, verts[j]!.x, verts[j]!.y, {
      layer,
      role: "edge",
      source: "preset",
      parents: [ids[i]!, ids[j]!],
    });
  }
  b.circle(0, 0, unit, { layer: "guide", role: "guide", dashed: true, source: "preset" });
  return b.doc;
}

export function buildPentagon(unit = 160): MossDocument {
  return buildRegular(5, 1, unit, "red");
}

export function buildDecagon(unit = 160): MossDocument {
  return buildRegular(10, 1, unit, "blue");
}

export function buildPentagram(unit = 160): MossDocument {
  return buildRegular(5, 2, unit, "black");
}

export function buildNested(unit = 48): MossDocument {
  const b = base("nested", "Nested circles", unit);
  b.step("nest", "Concentric circles", "Six unmodified guides. Harmonic displacement is a separate operation.");
  b.point(0, 0, { layer: "guide", role: "origin", source: "preset" });
  for (let i = 1; i <= 6; i++) {
    b.circle(0, 0, unit * i, { layer: i % 2 ? "red" : "blue", role: "nested", dashed: true, source: "preset", label: String(i) });
  }
  return b.doc;
}

function localOverrides(overrides: Readonly<Record<string, SlotOverride>>, strand: StrandId): Record<number, SlotOverride> {
  const out: Record<number, SlotOverride> = {};
  const prefix = `${strand}:`;
  for (const [key, value] of Object.entries(overrides)) {
    if (key.startsWith(prefix)) out[Number(key.slice(prefix.length))] = value;
  }
  return out;
}

export function buildHarmonicDocument(
  unit = 168,
  isolation: Isolation = "all",
  overrides: Readonly<Record<string, SlotOverride>> = {},
): MossDocument {
  const b = base("harmonic", "Triple harmonic", unit);
  b.step("loci", "Sixty loci", "Each seat is 6°. The digit is not this angle.");
  for (let n = 0; n < 60; n++) {
    const a = locusAngle(n);
    const x = Math.cos(a) * unit * 1.35;
    const y = Math.sin(a) * unit * 1.35;
    b.point(x, y, {
      layer: "guide",
      role: "locus",
      source: "preset",
      strandIndex: n,
      digitValue: DIGITS.red[n],
      label: String(n),
    });
  }
  b.circle(0, 0, unit * 1.35, { layer: "guide", role: "guide", dashed: true, source: "preset" });
  b.step("traces", "Three reconstructions", "Closed Fourier traces of the phasor strands. Samples sit on tenth roots of unity.");
  for (const strand of ["red", "blue", "black"] as const) {
    const links = linksFor(strand, isolation, overrides);
    const pts = Array.from({ length: 360 }, (_, i) => {
      const tip = chainPoint(links, (2 * Math.PI * i) / 360).tip;
      return { x: tip.re * unit, y: tip.im * unit };
    });
    b.polygon(pts, { layer: strand, role: "harmonic-trace", source: "op", strand });
  }
  b.step("lucas", "Twelve Lucas sectors", "Widths are six degrees times the Lucas digits. They sum to 360°.");
  for (const sector of lucasSectors()) {
    const x = Math.cos(sector.start) * unit * 1.55;
    const y = Math.sin(sector.start) * unit * 1.55;
    b.segment(0, 0, x, y, { layer: "guide", role: "lucas", source: "preset", label: String(sector.digit) });
  }
  return b.doc;
}

export function addHarmonicCircles(
  doc: MossDocument,
  t: number,
  perStrand: number,
  isolation: Isolation,
  overrides: Readonly<Record<string, SlotOverride>>,
): MossDocument {
  const b = new Builder(doc);
  b.step("epicycles", "Harmonic circles", `Placed at phase t = ${t.toFixed(4)}. Radii are |C[k]| times the unit.`);
  const unit = doc.unit || 168;
  for (const strand of ["red", "blue", "black"] as const) {
    const links = chainLinks(spectrumOf(strand), isolation, localOverrides(overrides, strand))
      .slice()
      .sort((a, c) => c.radius - a.radius)
      .slice(0, perStrand);
    const ordered = chainLinks(spectrumOf(strand), isolation, localOverrides(overrides, strand)).filter((link) =>
      links.some((keep) => keep.k === link.k),
    );
    const joints = chainPoint(ordered, t).joints;
    ordered.forEach((link, index) => {
      const center = joints[index] ?? { re: 0, im: 0 };
      b.circle(center.re * unit, center.im * unit, Math.max(link.radius * unit, unit * 0.01), {
        layer: strand,
        role: "harmonic",
        source: "op",
        strand,
        strandIndex: link.k,
        label: `${strand} f${link.frequency}`,
        generation: 1,
      });
    });
  }
  return b.doc;
}

export function addPolygonTo(doc: MossDocument, sides: number, step: number, layer: LayerId): MossDocument {
  const b = new Builder(doc);
  const unit = doc.unit || 120;
  b.step("user-gon", step === 1 ? `${sides}-gon` : `{${sides}/${step}}`);
  const verts = regularVertices(sides, unit);
  b.polygon(verts, { layer, role: "polygon", source: "user" });
  return b.doc;
}

export function appendHarmonicTraces(
  doc: MossDocument,
  isolation: Isolation,
  overrides: Readonly<Record<string, SlotOverride>>,
): MossDocument {
  const built = buildHarmonicDocument(doc.unit || 168, isolation, overrides);
  const b = new Builder(doc);
  b.step("traces", "Harmonic traces", "Added without removing the current construction.");
  for (const entity of built.entities) {
    if (entity.role !== "harmonic-trace" && entity.role !== "lucas" && entity.role !== "locus") continue;
    b.add({ ...entity, id: b.nid("h"), step: b.stepIndex });
  }
  return b.doc;
}

export function tagCrossings(doc: MossDocument): MossDocument {
  const byId = new Map(doc.entities.map((entity) => [entity.id, entity]));
  for (const entity of doc.entities) {
    if (entity.type !== "point" || !entity.isIntersection) continue;
    const layers = [
      ...new Set(
        entity.parents
          .map((id) => byId.get(id)?.layer)
          .filter((layer): layer is NonNullable<typeof layer> => !!layer),
      ),
    ];
    if (layers.length === 0) continue;
    entity.label = layers
      .map((layer) => (layer === "black" ? "BLACK" : layer.toUpperCase()))
      .sort()
      .join("–");
  }
  return doc;
}
