import { Builder, emptyDoc } from "./document.ts";
import { edgesByMinDistance, PHI } from "./geometry.ts";
import { axialToWorld, collectRings, orderNodes, ringOf } from "./lattice.ts";
import { DIGITS } from "./strands.ts";
import { buildDecagon, buildHarmonicDocument, buildNested, buildPentagon, buildPentagram, buildTree, buildTriangular } from "./sacred.ts";
import type { IndexMode, MossDocument, StrandId } from "./types.ts";

export interface PresetInfo {
  id: string;
  name: string;
  blurb: string;
}

export const PRESETS: readonly PresetInfo[] = [
  { id: "moss", name: "MOSS60 lattice", blurb: "60 digits and a separate origin" },
  { id: "vesica", name: "Vesica Piscis", blurb: "Two equal circles, one radius apart" },
  { id: "seed", name: "Seed of Life", blurb: "Seven circles on the first ring" },
  { id: "egg", name: "Egg of Life", blurb: "Eight hex-packed spheres" },
  { id: "flower", name: "Flower of Life", blurb: "Nineteen equal circles" },
  { id: "fruit", name: "Fruit of Life", blurb: "Thirteen circles in tangent order" },
  { id: "metatron", name: "Metatron's Cube", blurb: "All 78 centre-to-centre segments" },
  { id: "extended", name: "Extended lattice", blurb: "Sixty-one circles, four rings" },
  { id: "hexagram", name: "Hexagram", blurb: "Two triangles on six centres" },
  { id: "merkaba", name: "Merkaba", blurb: "Intersecting tetrahedra" },
  { id: "yantra", name: "Sri Yantra", blurb: "Nine interlocking triangles" },
  { id: "spiral", name: "Golden spiral", blurb: "Fibonacci squares, quarter-turns" },
  { id: "torus", name: "Torus", blurb: "Circle revolved about an axis" },
  { id: "klein", name: "Klein bottle", blurb: "Figure-eight immersion" },
  { id: "tesseract", name: "Tesseract", blurb: "Perspective of a 4D hypercube" },
  { id: "platonics", name: "Platonic solids", blurb: "Five regular polyhedra" },
  { id: "harmonic", name: "Triple harmonic", blurb: "Fourier traces on sixty loci" },
  { id: "tree", name: "Tree of Life", blurb: "Ten circles, twenty-two paths" },
  { id: "triangle", name: "Triangular lattice", blurb: "Three equal directions" },
  { id: "pentagon", name: "Pentagon", blurb: "Regular five" },
  { id: "decagon", name: "Decagon", blurb: "Regular ten" },
  { id: "pentagram", name: "Pentagram", blurb: "Star polygon {5/2}" },
  { id: "nested", name: "Nested circles", blurb: "Six concentric guides" },
];

const INDEX: IndexMode = "opposite-pairs";

function base(id: string, name: string, unit = 72): Builder {
  const doc = emptyDoc(name, unit);
  doc.presetId = id;
  doc.indexMode = INDEX;
  return new Builder(doc);
}

function paintLatticeDigits(
  b: Builder,
  seats: { id: string; latticeIndex: number }[],
  strand: StrandId,
) {
  const digits = DIGITS[strand];
  for (const seat of seats) {
    const entity = b.doc.entities.find((e) => e.id === seat.id);
    if (!entity) continue;
    const strandIndex = seat.latticeIndex;
    entity.strand = strand;
    entity.strandIndex = strandIndex;
    entity.digitValue = digits[strandIndex] ?? 0;
    entity.latticeIndex = seat.latticeIndex;
  }
}

export function buildMoss(unit = 72): MossDocument {
  const b = base("moss", "MOSS60 Genesis", unit);
  b.step("origin", "Origin guide", "The central circle is a construction reference, not one of the sixty.");
  b.point(0, 0, { layer: "guide", role: "origin", label: "O", source: "preset" });
  b.circle(0, 0, unit, { layer: "guide", role: "guide", dashed: true, source: "preset" });

  b.step("rings", "Four hexagonal rings", "6 + 12 + 18 + 24 centres. Sixfold symmetry stays intact.");
  const nodes = orderNodes(collectRings(1, 4, unit), INDEX);
  nodes.forEach((n, latticeIndex) => {
    b.point(n.x, n.y, {
      layer: "red",
      role: "center",
      source: "preset",
      axialQ: n.q,
      axialR: n.r,
      latticeIndex,
    });
  });

  b.step("circles", "Sixty red circles", "Each digit occupies one centre. Radius equals the lattice spacing.");
  const seats: { id: string; latticeIndex: number }[] = [];
  nodes.forEach((n, latticeIndex) => {
    const circle = b.circle(n.x, n.y, unit, {
      layer: "red",
      role: "lattice",
      source: "preset",
      axialQ: n.q,
      axialR: n.r,
      latticeIndex,
    });
    seats.push({ id: circle.id, latticeIndex });
  });

  b.step("digits", "RED60 seated on opposite pairs", "Index i and i+30 are diametrically opposite centres.");
  paintLatticeDigits(b, seats, "red");

  b.step("map-blue", "BLUE60 chords", "Each blue digit chooses a destination on the same sixty seats.");
  b.step("map-black", "BLACK60 radii", "Digit 0 is a minimum-radius marker. Nothing is deleted from the strand.");
  return b.doc;
}

export function buildVesica(unit = 72): MossDocument {
  const b = base("vesica", "Vesica Piscis", unit);
  b.step("centers", "Two centres, one radius apart");
  b.point(0, 0, { layer: "red", role: "center" });
  b.point(unit, 0, { layer: "blue", role: "center" });
  b.step("circles", "Equal circles");
  const c1 = b.circle(0, 0, unit, { layer: "red", role: "vesica" });
  const c2 = b.circle(unit, 0, unit, { layer: "blue", role: "vesica" });
  b.step("axis", "Line of centres");
  b.segment(0, 0, unit, 0, { layer: "neutral", role: "axis", parents: [c1.id, c2.id] });
  b.step("nodes", "Intersection nodes");
  const y = (unit * Math.sqrt(3)) / 2;
  b.point(unit / 2, y, { layer: "neutral", role: "intersection", isIntersection: true, parents: [c1.id, c2.id], multiplicity: 2 });
  b.point(unit / 2, -y, { layer: "neutral", role: "intersection", isIntersection: true, parents: [c1.id, c2.id], multiplicity: 2 });
  b.segment(unit / 2, y, unit / 2, -y, { layer: "guide", role: "vesica-width" });
  return b.doc;
}

export function buildSeed(unit = 72): MossDocument {
  const b = base("seed", "Seed of Life", unit);
  b.step("origin", "Place the origin");
  b.point(0, 0, { layer: "guide", role: "center", axialQ: 0, axialR: 0 });
  b.step("center", "Central circle");
  b.circle(0, 0, unit, { layer: "red", role: "seed" });
  b.step("directions", "Six directions at sixty degrees");
  const ring = collectRings(1, 1, unit);
  for (const n of ring) {
    b.point(n.x, n.y, { layer: "blue", role: "center", axialQ: n.q, axialR: n.r });
  }
  b.step("petals", "Six neighbouring circles, each through the origin");
  for (const n of ring) {
    b.circle(n.x, n.y, unit, { layer: "blue", role: "seed", axialQ: n.q, axialR: n.r });
  }
  return b.doc;
}

export function buildEgg(unit = 72): MossDocument {
  const b = base("egg", "Egg of Life", unit);
  b.step("pack", "Eight circles in hexagonal packing", "The flat figure of the eight-cell cluster.");
  const h = Math.sqrt(3) / 2;
  const raw: [number, number][] = [
    [0, 0],
    [1, 0],
    [2, 0],
    [0.5, h],
    [1.5, h],
    [0.5, -h],
    [1.5, -h],
    [1, 2 * h],
  ];
  const cx = 1;
  const cy = h / 4;
  raw.forEach(([x, y], i) => {
    const px = (x - cx) * unit;
    const py = (y - cy) * unit;
    b.point(px, py, { layer: "red", role: "center", label: String(i + 1) });
    b.circle(px, py, unit, { layer: i < 3 ? "red" : i < 5 ? "blue" : "black", role: "egg" });
  });
  return b.doc;
}

function flowerCircles(b: Builder, rings: number, role: string, unit: number) {
  const nodes = collectRings(0, rings, unit);
  b.step("centers", `${nodes.length} lattice centres`);
  for (const n of nodes) {
    b.point(n.x, n.y, { layer: "guide", role: "center", axialQ: n.q, axialR: n.r });
  }
  b.step("circles", `${nodes.length} equal circles`);
  for (const n of nodes) {
    const layer = n.ring === 0 ? "guide" : n.ring === 1 ? "red" : n.ring === 2 ? "blue" : "black";
    b.circle(n.x, n.y, unit, { layer, role, axialQ: n.q, axialR: n.r });
  }
}

export function buildFlower(unit = 72): MossDocument {
  const b = base("flower", "Flower of Life", unit);
  b.step("open", "Expand the triangular lattice through ring 2", "1 + 6 + 12 = 19.");
  flowerCircles(b, 2, "flower", unit);
  return b.doc;
}

export function buildExtended(unit = 64): MossDocument {
  const b = base("extended", "Extended lattice", unit);
  b.step("open", "Four rings around the origin", "1 + 3·4·5 = 61.");
  flowerCircles(b, 4, "extended", unit);
  return b.doc;
}

function fruitCenters(unit: number) {
  const inner = collectRings(0, 1, unit);
  const outer = collectRings(2, 2, unit).filter((n) => {
    const p = axialToWorld(n.q, n.r, 1);
    const d = Math.hypot(p.x, p.y);
    return Math.abs(d - 2) < 1e-6;
  });
  return [...inner, ...outer];
}

export function buildFruit(unit = 72): MossDocument {
  const b = base("fruit", "Fruit of Life", unit);
  b.step("pick", "Thirteen circles", "Centre, first ring, and the six vertices of ring 2.");
  const nodes = fruitCenters(unit);
  b.step("circles", "Tangent configuration");
  for (const n of nodes) {
    b.point(n.x, n.y, { layer: "red", role: "fruit-center", axialQ: n.q, axialR: n.r });
    b.circle(n.x, n.y, unit, {
      layer: ringOf(n.q, n.r) === 2 ? "blue" : "red",
      role: "fruit",
      axialQ: n.q,
      axialR: n.r,
    });
  }
  return b.doc;
}

export function buildMetatron(unit = 72): MossDocument {
  const b = base("metatron", "Metatron's Cube", unit);
  b.step("fruit", "Fruit of Life centres");
  const nodes = fruitCenters(unit);
  const ids: string[] = [];
  for (const n of nodes) {
    const p = b.point(n.x, n.y, { layer: "red", role: "fruit-center", axialQ: n.q, axialR: n.r });
    ids.push(p.id);
    b.circle(n.x, n.y, unit, {
      layer: "guide",
      role: "fruit",
      dashed: true,
      axialQ: n.q,
      axialR: n.r,
    });
  }
  b.step("links", "Connect every pair of centres", "C(13, 2) = 78 segments.");
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]!;
      const bpt = nodes[j]!;
      b.segment(a.x, a.y, bpt.x, bpt.y, {
        layer: "blue",
        role: "metatron",
        parents: [ids[i]!, ids[j]!],
        source: "preset",
      });
    }
  }
  return b.doc;
}

export function buildHexagram(unit = 72): MossDocument {
  const b = base("hexagram", "Hexagram", unit);
  b.step("hex", "Six centres of the first ring");
  const ring = [...collectRings(1, 1, unit)].sort((a, c) => Math.atan2(a.y, a.x) - Math.atan2(c.y, c.x));
  const ids: string[] = [];
  for (const n of ring) {
    const p = b.point(n.x, n.y, { layer: "neutral", role: "vertex" });
    ids.push(p.id);
  }
  b.circle(0, 0, unit, { layer: "guide", role: "guide", dashed: true });
  b.step("up", "First triangle — even vertices");
  const tri = (offset: number, layer: "red" | "blue", role: string) => {
    const poly = [0, 1, 2].map((k) => ring[(offset + k * 2) % 6]!);
    for (let k = 0; k < 3; k++) {
      const a = poly[k]!;
      const c = poly[(k + 1) % 3]!;
      b.segment(a.x, a.y, c.x, c.y, { layer, role, parents: [ids[(offset + k * 2) % 6]!] });
    }
  };
  tri(0, "red", "hexagram");
  b.step("down", "Second triangle — odd vertices");
  tri(1, "blue", "hexagram");
  return b.doc;
}

function tetraWire(sign: 1 | -1): number[][] {
  const s = sign;
  return [
    [s, s, s],
    [s, -s, -s],
    [-s, s, -s],
    [-s, -s, s],
  ];
}

export function buildMerkaba(unit = 72): MossDocument {
  const b = base("merkaba", "Merkaba", unit);
  b.step("up", "First tetrahedron");
  const up = tetraWire(1);
  b.wire({
    dim: 3,
    vertices: up,
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ],
    scale: unit * 0.95,
    layer: "red",
    role: "merkaba",
    label: "Upper",
  });
  b.step("down", "Opposite tetrahedron");
  b.wire({
    dim: 3,
    vertices: tetraWire(-1),
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ],
    scale: unit * 0.95,
    layer: "blue",
    role: "merkaba",
    label: "Lower",
  });
  b.step("note", "Star tetrahedron", "Drag Turn to rotate the compound. Coordinates stay in the solid, not the picture.");
  return b.doc;
}

export function buildYantra(unit = 72): MossDocument {
  const b = base("yantra", "Sri Yantra", unit);
  const u = unit * 1.15;
  b.step("circle", "Binding circle and bindu");
  b.circle(0, 0, u * 1.72, { layer: "guide", role: "guide", dashed: true });
  b.point(0, 0, { layer: "neutral", role: "bindu", label: "bindu" });

  const down = [
    { apex: -1.62, base: 1.28, half: 1.5 },
    { apex: -1.12, base: 0.78, half: 1.02 },
    { apex: -0.62, base: 0.36, half: 0.58 },
    { apex: -0.22, base: 0.08, half: 0.22 },
    { apex: 0.18, base: 1.05, half: 0.78 },
  ];
  const up = [
    { apex: 1.62, base: -1.28, half: 1.5 },
    { apex: 1.05, base: -0.7, half: 0.98 },
    { apex: 0.52, base: -0.28, half: 0.5 },
    { apex: -0.05, base: -0.98, half: 0.72 },
  ];

  const tri = (
    apex: number,
    baseY: number,
    half: number,
  ): [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }] => [
    { x: 0, y: apex * u },
    { x: -half * u, y: baseY * u },
    { x: half * u, y: baseY * u },
  ];

  b.step("shakti", "Five downward triangles");
  down.forEach((t, i) => {
    const pts = tri(t.apex, t.base, t.half);
    for (let k = 0; k < 3; k++) {
      const a = pts[k]!;
      const c = pts[(k + 1) % 3]!;
      b.segment(a.x, a.y, c.x, c.y, { layer: "blue", role: "yantra-edge", label: `D${i + 1}` });
    }
  });
  b.step("shiva", "Four upward triangles");
  up.forEach((t, i) => {
    const pts = tri(t.apex, t.base, t.half);
    for (let k = 0; k < 3; k++) {
      const a = pts[k]!;
      const c = pts[(k + 1) % 3]!;
      b.segment(a.x, a.y, c.x, c.y, { layer: "red", role: "yantra-edge", label: `U${i + 1}` });
    }
  });
  return b.doc;
}

interface Sq {
  x: number;
  y: number;
  s: number;
  side: "seed" | "N" | "E" | "S" | "W";
}

export function fibonacciSquares(count: number, scale: number): Sq[] {
  const fib = [1, 1];
  for (let i = 2; i < count; i++) fib.push((fib[i - 1] ?? 0) + (fib[i - 2] ?? 0));
  const sides: Sq["side"][] = ["N", "E", "S", "W"];
  const squares: Sq[] = [{ x: 0, y: 0, s: (fib[0] ?? 1) * scale, side: "seed" }];
  let minX = 0;
  let minY = 0;
  let maxX = squares[0]!.s;
  let maxY = squares[0]!.s;
  for (let i = 1; i < count; i++) {
    const s = (fib[i] ?? 1) * scale;
    const side = sides[(i - 1) % 4]!;
    let x = 0;
    let y = 0;
    if (side === "N") {
      x = minX;
      y = maxY;
      maxY += s;
    } else if (side === "E") {
      x = maxX;
      y = minY;
      maxX += s;
    } else if (side === "S") {
      x = minX;
      y = minY - s;
      minY -= s;
    } else {
      x = minX - s;
      y = minY;
      minX -= s;
    }
    squares.push({ x, y, s, side });
  }
  return squares;
}

export function spiralArc(sq: Sq): { cx: number; cy: number; a0: number; sweep: number } {
  const { x, y, s, side } = sq;
  if (side === "seed" || side === "W") return { cx: x, cy: y, a0: 0, sweep: Math.PI / 2 };
  if (side === "N") return { cx: x, cy: y + s, a0: -Math.PI / 2, sweep: Math.PI / 2 };
  if (side === "E") return { cx: x + s, cy: y + s, a0: Math.PI, sweep: Math.PI / 2 };
  return { cx: x + s, cy: y, a0: Math.PI / 2, sweep: Math.PI / 2 };
}

export function buildSpiral(unit = 72): MossDocument {
  const b = base("spiral", "Golden spiral", unit);
  b.step("squares", "Fibonacci squares", "Sides 1, 1, 2, 3, 5, 8, 13, 21 in lattice units.");
  const scale = unit * 0.18;
  const squares = fibonacciSquares(8, scale);
  const cx = squares.reduce((s, q) => s + q.x + q.s / 2, 0) / squares.length;
  const cy = squares.reduce((s, q) => s + q.y + q.s / 2, 0) / squares.length;
  const shift = (x: number, y: number) => ({ x: x - cx, y: y - cy });
  for (const sq of squares) {
    const a = shift(sq.x, sq.y);
    const c = shift(sq.x + sq.s, sq.y + sq.s);
    b.polygon(
      [
        a,
        { x: c.x, y: a.y },
        c,
        { x: a.x, y: c.y },
      ],
      { layer: "guide", role: "fibonacci" },
    );
  }
  b.step("arcs", "Quarter-circle spiral", "Each arc is centred on a square corner and turns ninety degrees. Radius follows the Fibonacci side.");
  for (const sq of squares) {
    const arc = spiralArc(sq);
    const o = shift(arc.cx, arc.cy);
    b.arc(o.x, o.y, sq.s, arc.a0, arc.sweep, { layer: "red", role: "golden-arc" });
  }
  b.step("phi", "Ratio φ", "Side lengths are Fibonacci numbers, so successive squares grow by φ in the limit.");
  return b.doc;
}

function gridWire(
  dim: 3 | 4,
  nu: number,
  nv: number,
  sample: (u: number, v: number) => number[],
): { vertices: number[][]; edges: [number, number][] } {
  const vertices: number[][] = [];
  const edges: [number, number][] = [];
  const id = (i: number, j: number) => i * nv + j;
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const u = (i / (nu - 1)) * Math.PI * 2;
      const v = (j / (nv - 1)) * Math.PI * 2;
      vertices.push(sample(u, v));
    }
  }
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      if (i + 1 < nu) edges.push([id(i, j), id(i + 1, j)]);
      if (j + 1 < nv) edges.push([id(i, j), id(i, j + 1)]);
    }
  }
  return { vertices, edges };
}

export function buildTorus(unit = 72): MossDocument {
  const b = base("torus", "Torus", unit);
  b.step("revolve", "Revolve a circle about an external axis", "Major radius 2.4, minor radius 0.72.");
  const mesh = gridWire(3, 36, 18, (u, v) => {
    const R = 2.4;
    const r = 0.72;
    return [(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)];
  });
  b.wire({ ...mesh, dim: 3, scale: unit * 0.7, layer: "blue", role: "torus", label: "Torus" });
  return b.doc;
}

export function buildKlein(unit = 72): MossDocument {
  const b = base("klein", "Klein bottle", unit);
  b.step("immerse", "Figure-eight immersion", "A surface with no boundary that does not embed in three-space.");
  const mesh = gridWire(3, 42, 16, (u, v) => {
    const cu = Math.cos(u);
    const su = Math.sin(u);
    const r = 4 * (1 - cu / 2);
    let x: number;
    let y: number;
    if (u < Math.PI) {
      x = 6 * cu * (1 + su) + r * cu * Math.cos(v);
      y = 16 * su + r * su * Math.cos(v);
    } else {
      x = 6 * cu * (1 + su) + r * Math.cos(v + Math.PI);
      y = 16 * su;
    }
    const z = r * Math.sin(v);
    return [x / 10, z / 10, y / 10];
  });
  b.wire({ ...mesh, dim: 3, scale: unit * 0.42, layer: "black", role: "klein", label: "Klein" });
  return b.doc;
}

export function buildTesseract(unit = 72): MossDocument {
  const b = base("tesseract", "Tesseract", unit);
  b.step("cube4", "Sixteen vertices of the hypercube", "Edges join vertices that differ in one coordinate.");
  const vertices: number[][] = [];
  for (let i = 0; i < 16; i++) {
    vertices.push([(i & 1 ? 1 : -1), (i & 2 ? 1 : -1), (i & 4 ? 1 : -1), (i & 8 ? 1 : -1)]);
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i | (1 << bit);
      if (j !== i && i < j) edges.push([i, j]);
    }
  }
  b.wire({ dim: 4, vertices, edges, scale: unit * 0.85, layer: "red", role: "tesseract", label: "Tesseract" });
  b.step("turn", "Rotate in two orthogonal planes", "XW and YZ turn together. The flat drawing is only a view.");
  return b.doc;
}

function platonic(name: string, vertices: number[][]): { vertices: number[][]; edges: [number, number][] } {
  return { vertices, edges: edgesByMinDistance(vertices) };
}

export function buildPlatonics(unit = 72): MossDocument {
  const b = base("platonics", "Platonic solids", unit);
  const solids: { name: string; layer: "red" | "blue" | "black" | "neutral" | "guide"; vertices: number[][] }[] = [
    {
      name: "Tetrahedron",
      layer: "red",
      vertices: [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
      ],
    },
    {
      name: "Cube",
      layer: "blue",
      vertices: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z]))),
    },
    {
      name: "Octahedron",
      layer: "black",
      vertices: [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1],
      ],
    },
    {
      name: "Dodecahedron",
      layer: "guide",
      vertices: dodeca(),
    },
    {
      name: "Icosahedron",
      layer: "neutral",
      vertices: icosa(),
    },
  ];
  solids.forEach((solid, i) => {
    b.step(`solid-${i}`, solid.name, `${solid.vertices.length} vertices.`);
    const mesh = platonic(solid.name, solid.vertices);
    b.wire({
      ...mesh,
      dim: 3,
      scale: unit * 0.72,
      offsetX: (i - 2) * unit * 3.1,
      layer: solid.layer,
      role: "platonic",
      label: solid.name,
    });
  });
  return b.doc;
}

function dodeca(): number[][] {
  const p = PHI;
  const inv = 1 / p;
  const verts: number[][] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) verts.push([x, y, z]);
  for (const y of [-inv, inv]) for (const z of [-p, p]) verts.push([0, y, z]);
  for (const x of [-inv, inv]) for (const y of [-p, p]) verts.push([x, y, 0]);
  for (const x of [-p, p]) for (const z of [-inv, inv]) verts.push([x, 0, z]);
  return verts;
}

function icosa(): number[][] {
  const p = PHI;
  const verts: number[][] = [];
  for (const y of [-1, 1]) for (const z of [-p, p]) verts.push([0, y, z]);
  for (const z of [-1, 1]) for (const x of [-p, p]) verts.push([x, 0, z]);
  for (const x of [-1, 1]) for (const y of [-p, p]) verts.push([x, y, 0]);
  return verts;
}

export function buildPreset(id: string, unit?: number): MossDocument {
  switch (id) {
    case "vesica":
      return buildVesica(unit);
    case "seed":
      return buildSeed(unit);
    case "egg":
      return buildEgg(unit);
    case "flower":
      return buildFlower(unit);
    case "fruit":
      return buildFruit(unit);
    case "metatron":
      return buildMetatron(unit);
    case "extended":
      return buildExtended(unit);
    case "hexagram":
      return buildHexagram(unit);
    case "merkaba":
      return buildMerkaba(unit);
    case "yantra":
      return buildYantra(unit);
    case "spiral":
      return buildSpiral(unit);
    case "torus":
      return buildTorus(unit);
    case "klein":
      return buildKlein(unit);
    case "tesseract":
      return buildTesseract(unit);
    case "platonics":
      return buildPlatonics(unit);
    case "harmonic":
      return buildHarmonicDocument(unit ?? 168);
    case "tree":
      return buildTree(unit);
    case "triangle":
      return buildTriangular(unit);
    case "pentagon":
      return buildPentagon(unit);
    case "decagon":
      return buildDecagon(unit);
    case "pentagram":
      return buildPentagram(unit);
    case "nested":
      return buildNested(unit);
    default:
      return buildMoss(unit);
  }
}
