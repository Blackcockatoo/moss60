import { circleCircle } from "../moss/geometry.ts";
import { DIGITS, MOSS60 } from "../moss/strands.ts";
import { blackLawHoldsExactly } from "./cyclotomic.ts";
import { positiveOddRanking, spectrumOf, strongestOddCluster } from "./fourier.ts";
import { buildGlyph } from "./glyphs.ts";
import { fibonacciMod10, halfTurnHolds } from "./modular.ts";
import { LUCAS12, LUCAS_DIGITS } from "./sequences.ts";
import { sectorDegreeSum } from "./lucas.ts";
import { IDENTITY_TIME, UNIT_WEIGHTS } from "./synthesis.ts";
import { buildRegular, buildTree } from "../moss/sacred.ts";

export interface Check {
  id: string;
  label: string;
  pass: boolean;
  detail: string;
}

export function harmonicChecks(): Check[] {
  const checks: Check[] = [];
  const push = (id: string, label: string, pass: boolean, detail: string) => checks.push({ id, label, pass, detail });
  const strands = ["red", "blue", "black"] as const;
  push(
    "h-len",
    "All three source sequences contain exactly 60 digits",
    strands.every((id) => MOSS60[id].length === 60 && DIGITS[id].length === 60),
    strands.map((id) => `${id} ${MOSS60[id].length}`).join(" · "),
  );
  push(
    "h-zero",
    "Leading zeroes remain preserved",
    MOSS60.blue.startsWith("0127") && MOSS60.black.startsWith("0112") && MOSS60.red.startsWith("1130"),
    `${MOSS60.blue.slice(0, 4)} · ${MOSS60.black.slice(0, 4)}`,
  );
  push(
    "h-half",
    "All three sequences satisfy half-period conjugate symmetry",
    strands.every((id) => halfTurnHolds(DIGITS[id])),
    "d[n+30] ≡ −d[n] (mod 10)",
  );
  const spectra = strands.map((id) => spectrumOf(id));
  push(
    "h-recon",
    "Each strand reconstructs at its 60 samples",
    spectra.every((spec) => spec.reconstructionError < 1e-10),
    spectra.map((spec) => spec.reconstructionError.toExponential(2)).join(" · "),
  );
  push(
    "h-even",
    "Real components contain no significant odd harmonics",
    spectra.every((spec) => spec.realOddEnergy < 1e-10),
    spectra.map((spec) => spec.realOddEnergy.toExponential(2)).join(" · "),
  );
  push(
    "h-odd",
    "Imaginary components contain no significant even harmonics",
    spectra.every((spec) => spec.imagEvenEnergy < 1e-10),
    spectra.map((spec) => spec.imagEvenEnergy.toExponential(2)).join(" · "),
  );
  const law = blackLawHoldsExactly();
  push("h-law", "BLACK60 satisfies the three-level Fourier magnitude law", law.ok, law.detail);
  push("h-48", "BLACK60 contains exactly 48 nonzero Fourier coefficients", spectra[2]!.nonzero === 48, `${spectra[2]!.nonzero}`);
  push(
    "h-168",
    "The three strands carry 168 nonzero coefficients",
    spectra.reduce((sum, spec) => sum + spec.nonzero, 0) === 168,
    spectra.map((spec) => spec.nonzero).join("+"),
  );
  push("h-lucas", "Lucas sector widths total exactly 360 degrees", sectorDegreeSum() === 360 && LUCAS12 === LUCAS_DIGITS.join(""), `${sectorDegreeSum()}°`);
  push(
    "h-red",
    "RED60 strongest odd harmonics are 1, 17, 7, 21, 27",
    positiveOddRanking(spectra[0]!).slice(0, 5).join(",") === "1,17,7,21,27",
    positiveOddRanking(spectra[0]!).slice(0, 5).join(", "),
  );
  push(
    "h-blue",
    "BLUE60 strongest odd harmonics are 7, 15, 13, 9, 21",
    positiveOddRanking(spectra[1]!).slice(0, 5).join(",") === "7,15,13,9,21",
    positiveOddRanking(spectra[1]!).slice(0, 5).join(", "),
  );
  push(
    "h-black-tie",
    "BLACK60 strongest tied odd harmonics are the radius-1/6 class",
    strongestOddCluster(spectra[2]!).join(",") === "1,7,11,13,17,19,23,29",
    strongestOddCluster(spectra[2]!).join(", "),
  );
  const disjoint = circleCircle({ id: "a", cx: 0, cy: 0, r: 1 }, { id: "b", cx: 3, cy: 0, r: 1 }, 1e-9);
  const contained = circleCircle({ id: "a", cx: 0, cy: 0, r: 2 }, { id: "b", cx: 0.2, cy: 0, r: 0.5 }, 1e-9);
  const coincident = circleCircle({ id: "a", cx: 0, cy: 0, r: 1 }, { id: "b", cx: 0, cy: 0, r: 1 }, 1e-9);
  push(
    "h-degen",
    "Circle intersections handle disjoint, contained and coincident cases",
    disjoint.status === "disjoint" && contained.status === "contained" && coincident.status === "coincident",
    `${disjoint.status}, ${contained.status}, ${coincident.status}`,
  );
  const fib = fibonacciMod10();
  push(
    "h-fib",
    "BLACK60 matches Fibonacci modulo 10",
    fib.every((d, i) => d === DIGITS.black[i]),
    "Pisano period 60",
  );
  const pent = buildRegular(5, 1, 100);
  const verts = pent.entities.filter((e) => e.type === "point");
  let equal = verts.length === 5;
  for (let i = 0; i < verts.length && equal; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    const c = verts[(i + 2) % verts.length];
    if (a?.type !== "point" || b?.type !== "point" || c?.type !== "point") {
      equal = false;
      break;
    }
    equal = Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(b.x - c.x, b.y - c.y)) < 1e-9;
  }
  const treePaths = buildTree().entities.filter((e) => e.role === "tree-path").length;
  const treeCircles = buildTree().entities.filter((e) => e.type === "circle").length;
  push(
    "h-sacred",
    "Pentagon sides match and the Tree diagram has 10 circles and 22 paths",
    equal && treePaths === 22 && treeCircles === 10,
    `${treeCircles} circles · ${treePaths} paths`,
  );
  const glyphA = buildGlyph({ op: "R+B+K", isolation: "all", weights: UNIT_WEIGHTS, time: IDENTITY_TIME, overrides: {} });
  const glyphB = buildGlyph({ op: "R+B+K", isolation: "all", weights: UNIT_WEIGHTS, time: IDENTITY_TIME, overrides: {} });
  push("h-glyph", "Identical inputs produce identical glyphs", glyphA.id === glyphB.id && glyphA.path === glyphB.path, glyphA.id);
  return checks;
}
