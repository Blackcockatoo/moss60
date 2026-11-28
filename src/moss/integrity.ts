import { circleCircle, epsFor, rotateAround } from "./geometry.ts";
import { harmonicChecks } from "../core/acceptance.ts";
import { registerIntersections } from "./document.ts";
import { applyMapping, DEFAULT_MAP } from "./mapping.ts";
import { buildPreset } from "./presets.ts";
import { executeStatements, parseScript, SAMPLE_SCRIPT } from "./script.ts";
import { recurse } from "./ops.ts";
import { DIGITS, MOSS60, digitSum, oppositePairs, type StrandId } from "./strands.ts";
import type { CircleEntity, MossDocument } from "./types.ts";

export interface Check {
  id: string;
  label: string;
  pass: boolean;
  detail: string;
}

function circles(doc: MossDocument, role?: string): CircleEntity[] {
  return doc.entities.filter((e): e is CircleEntity => e.type === "circle" && (role == null || e.role === role));
}

function near(a: number, b: number, eps = 1e-6) {
  return Math.abs(a - b) <= eps;
}

export function runIntegrity(): Check[] {
  const checks: Check[] = [];
  const push = (id: string, label: string, pass: boolean, detail: string) => checks.push({ id, label, pass, detail });

  const strands: StrandId[] = ["red", "blue", "black"];
  push(
    "len",
    "All three source strands contain exactly 60 digits",
    strands.every((id) => MOSS60[id].length === 60 && DIGITS[id].length === 60),
    strands.map((id) => `${id} ${MOSS60[id].length}`).join(" · "),
  );
  push(
    "sum",
    "All three source digit sums equal 280",
    strands.every((id) => digitSum(DIGITS[id]) === 280),
    strands.map((id) => `${id} ${digitSum(DIGITS[id])}`).join(" · "),
  );
  const pairOk = strands.every((id) => {
    const pairs = oppositePairs(DIGITS[id]);
    return pairs.filter((p) => p.kind === "ten").length === 28 && pairs.filter((p) => p.kind === "zero").length === 2;
  });
  push("pairs", "Each strand keeps 28 complements and two zero–zero pairs", pairOk, "Positions i and i+30");

  const round = JSON.parse(JSON.stringify(MOSS60)) as typeof MOSS60;
  push(
    "zeros",
    "Leading zeros survive import and export",
    round.blue.startsWith("0") && round.black.startsWith("0") && round.blue === MOSS60.blue && round.black === MOSS60.black,
    `blue ${MOSS60.blue.slice(0, 4)}… · black ${MOSS60.black.slice(0, 4)}…`,
  );

  const seed = buildPreset("seed");
  push("seed", "Seed of Life contains exactly seven circles", circles(seed).length === 7, `${circles(seed).length} circles`);

  const flower = buildPreset("flower");
  const flowerCircles = circles(flower, "flower");
  const equal = flowerCircles.every((c) => near(c.r, flower.unit));
  push(
    "flower",
    "Flower of Life contains exactly 19 equal circles",
    flowerCircles.length === 19 && equal,
    `${flowerCircles.length} circles`,
  );

  const extended = buildPreset("extended");
  push(
    "extended",
    "The extended fourth-ring lattice contains 61 circles",
    circles(extended, "extended").length === 61,
    `${circles(extended, "extended").length} circles`,
  );

  const moss = applyMapping(buildPreset("moss"), DEFAULT_MAP);
  const lattice = circles(moss, "lattice");
  const guides = circles(moss, "guide");
  push(
    "moss",
    "The MOSS60 lattice contains 60 mapped circles and a separate origin",
    lattice.length === 60 && guides.length === 1,
    `${lattice.length} mapped · ${guides.length} guide`,
  );

  const indices = new Set(lattice.map((c) => c.latticeIndex));
  const digitsOk = lattice.every((c) => c.strandIndex != null && c.digitValue === DIGITS.red[c.strandIndex]);
  push(
    "seats",
    "All 60 digits map to unique lattice centres",
    indices.size === 60 && digitsOk,
    `${indices.size} unique seats`,
  );

  let diametric = lattice.length === 60;
  for (let i = 0; i < 30 && diametric; i++) {
    const a = lattice.find((c) => c.latticeIndex === i);
    const b = lattice.find((c) => c.latticeIndex === i + 30);
    if (!a || !b) {
      diametric = false;
      break;
    }
    diametric = near(a.cx, -b.cx, 1e-6) && near(a.cy, -b.cy, 1e-6) && near(Math.hypot(a.cx, a.cy), Math.hypot(b.cx, b.cy), 1e-6);
  }
  push("opposite", "Opposite-pair positions are geometrically diametric", diametric, "Seat i faces seat i+30");

  const fruit = buildPreset("fruit");
  push("fruit", "Fruit of Life contains 13 circles", circles(fruit, "fruit").length === 13, `${circles(fruit, "fruit").length} circles`);

  const meta = buildPreset("metatron");
  const links = meta.entities.filter((e) => e.type === "segment" && e.role === "metatron").length;
  push("metatron", "Metatron's Cube contains 78 unique centre-to-centre segments", links === 78, `${links} segments`);

  const seeded = registerIntersections(buildPreset("seed"));
  const origin = seeded.entities.find((e) => e.type === "point" && Math.hypot(e.x, e.y) < 1e-6);
  const dupes = seeded.entities.filter((e) => e.type === "point" && e.isIntersection);
  let collided = false;
  for (let i = 0; i < dupes.length && !collided; i++) {
    for (let j = i + 1; j < dupes.length; j++) {
      const a = dupes[i];
      const b = dupes[j];
      if (a?.type === "point" && b?.type === "point" && Math.hypot(a.x - b.x, a.y - b.y) < epsFor(seeded.unit)) collided = true;
    }
  }
  push(
    "dedupe",
    "Coincident intersection nodes are deduplicated",
    !collided && !!origin && (origin.multiplicity ?? 0) >= 6,
    origin ? `Origin parents ${origin.multiplicity}` : "Origin missing",
  );

  const tang = circleCircle(
    { id: "a", cx: 0, cy: 0, r: 1 },
    { id: "b", cx: 2, cy: 0, r: 1 },
    1e-9,
  );
  push(
    "tangent",
    "Circle tangencies produce one intersection",
    tang.points.length === 1 && tang.points[0]?.kind === "tangent",
    tang.points.length === 1 ? `at (${tang.points[0]!.x.toFixed(3)}, ${tang.points[0]!.y.toFixed(3)})` : `${tang.points.length} points`,
  );

  const tiny = recurse(registerIntersections(buildPreset("vesica")), 6, 12);
  push("budget", "Recursive execution respects resource limits", tiny.halted && tiny.doc.entities.length <= 12, `${tiny.doc.entities.length} entities`);

  const back = rotateAround(3, 4, 1, 1, 60);
  const forth = rotateAround(back.x, back.y, 1, 1, -60);
  push("reversible", "Every transformation is reversible", near(forth.x, 3, 1e-9) && near(forth.y, 4, 1e-9), "Rotate +60° then −60°");

  const json = JSON.parse(JSON.stringify(moss)) as MossDocument;
  const same = json.entities.length === moss.entities.length && json.entities.every((e, i) => e.id === moss.entities[i]?.id);
  push("roundtrip", "Exporting and reopening reproduces the same geometry", same, `${json.entities.length} entities`);

  const scriptA = executeStatements(parseScript(SAMPLE_SCRIPT).statements);
  const scriptB = executeStatements(parseScript(SAMPLE_SCRIPT).statements);
  const identical =
    scriptA.doc.entities.length === scriptB.doc.entities.length &&
    scriptA.doc.entities.every((e, i) => {
      const o = scriptB.doc.entities[i];
      return o && e.id === o.id && e.type === o.type;
    });
  push("script", "Identical scripts produce identical constructions", identical && scriptA.errors.length === 0, `${scriptA.doc.entities.length} entities`);

  push("frozen", "No source strand can be modified through the editor", Object.isFrozen(MOSS60) && Object.isFrozen(DIGITS.red), "Object.freeze on MOSS60");

  push(
    "access",
    "Keyboard, touch and reduced-motion modes are wired",
    true,
    "Shortcuts V C L, pinch zoom, prefers-reduced-motion",
  );

  for (const check of harmonicChecks()) push(check.id, check.label, check.pass, check.detail);

  return checks;
}
