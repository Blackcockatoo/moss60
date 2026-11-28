import { cabs, cadd, cdiv, cmul, cscale, csub, type Complex } from "./complex.ts";
import { chainLinks, chainPoint, type ChainLink, type Isolation, type SlotOverride, spectrumOf } from "./fourier.ts";
import type { StrandId } from "./sequences.ts";

export type MixOp =
  | "R"
  | "B"
  | "K"
  | "R+B"
  | "R+K"
  | "B+K"
  | "R+B+K"
  | "R-B"
  | "R-K"
  | "B-K"
  | "R*B"
  | "R*K"
  | "B*K"
  | "R*B*K"
  | "R/B"
  | "R/K"
  | "B/K";

export const MIX_OPS: MixOp[] = [
  "R",
  "B",
  "K",
  "R+B",
  "R+K",
  "B+K",
  "R+B+K",
  "R-B",
  "R-K",
  "B-K",
  "R*B",
  "R*K",
  "B*K",
  "R*B*K",
  "R/B",
  "R/K",
  "B/K",
];

export interface TimeMap {
  a: number;
  b: number;
  c: number;
  alpha: number;
  beta: number;
  gamma: number;
}

export interface Weights {
  red: number;
  blue: number;
  black: number;
}

export const IDENTITY_TIME: TimeMap = { a: 1, b: 1, c: 1, alpha: 0, beta: 0, gamma: 0 };
export const UNIT_WEIGHTS: Weights = { red: 1, blue: 1, black: 1 };

export interface StrandEval {
  red: Complex;
  blue: Complex;
  black: Complex;
  mixed: Complex | null;
}

function overridesFor(all: Readonly<Record<string, SlotOverride>>, strand: StrandId): Record<number, SlotOverride> {
  const out: Record<number, SlotOverride> = {};
  const prefix = `${strand}:`;
  for (const [key, value] of Object.entries(all)) {
    if (!key.startsWith(prefix)) continue;
    out[Number(key.slice(prefix.length))] = value;
  }
  return out;
}

let linkCache = new Map<string, ChainLink[]>();

export function linksFor(
  strand: StrandId,
  isolation: Isolation,
  overrides: Readonly<Record<string, SlotOverride>>,
): ChainLink[] {
  const key = `${strand}|${isolation}|${JSON.stringify(overridesFor(overrides, strand))}`;
  const hit = linkCache.get(key);
  if (hit) return hit;
  const links = chainLinks(spectrumOf(strand), isolation, overridesFor(overrides, strand));
  linkCache.set(key, links);
  if (linkCache.size > 24) linkCache = new Map([[key, links]]);
  return links;
}

export function clearLinkCache() {
  linkCache = new Map();
}

export function evaluateAt(
  t: number,
  op: MixOp,
  weights: Weights,
  time: TimeMap,
  isolation: Isolation,
  overrides: Readonly<Record<string, SlotOverride>>,
  active: { red: boolean; blue: boolean; black: boolean } = { red: true, blue: true, black: true },
): StrandEval {
  const red = active.red
    ? cscale(chainPoint(linksFor("red", isolation, overrides), time.a * t + time.alpha).tip, weights.red)
    : { re: 0, im: 0 };
  const blue = active.blue
    ? cscale(chainPoint(linksFor("blue", isolation, overrides), time.b * t + time.beta).tip, weights.blue)
    : { re: 0, im: 0 };
  const black = active.black
    ? cscale(chainPoint(linksFor("black", isolation, overrides), time.c * t + time.gamma).tip, weights.black)
    : { re: 0, im: 0 };
  return { red, blue, black, mixed: combine(op, red, blue, black) };
}

export function combine(op: MixOp, red: Complex, blue: Complex, black: Complex): Complex | null {
  switch (op) {
    case "R":
      return red;
    case "B":
      return blue;
    case "K":
      return black;
    case "R+B":
      return cadd(red, blue);
    case "R+K":
      return cadd(red, black);
    case "B+K":
      return cadd(blue, black);
    case "R+B+K":
      return cadd(cadd(red, blue), black);
    case "R-B":
      return csub(red, blue);
    case "R-K":
      return csub(red, black);
    case "B-K":
      return csub(blue, black);
    case "R*B":
      return cmul(red, blue);
    case "R*K":
      return cmul(red, black);
    case "B*K":
      return cmul(blue, black);
    case "R*B*K":
      return cmul(cmul(red, blue), black);
    case "R/B":
      return cdiv(red, blue);
    case "R/K":
      return cdiv(red, black);
    case "B/K":
      return cdiv(blue, black);
  }
}

export interface Alignment {
  t: number;
  kind: "R~B" | "R~K" | "B~K" | "triple";
  distance: number;
}

/** Recurring near-coincidences of the three reconstructed points, under an explicit tolerance. */
export function searchAlignments(
  steps: number,
  tolerance: number,
  op: MixOp,
  weights: Weights,
  time: TimeMap,
  isolation: Isolation,
  overrides: Readonly<Record<string, SlotOverride>>,
): Alignment[] {
  const found: Alignment[] = [];
  const n = Math.max(60, Math.min(1440, steps));
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n;
    const ev = evaluateAt(t, op, weights, time, isolation, overrides);
    const rb = cabs(csub(ev.red, ev.blue));
    const rk = cabs(csub(ev.red, ev.black));
    const bk = cabs(csub(ev.blue, ev.black));
    if (rb <= tolerance && rk <= tolerance && bk <= tolerance) found.push({ t, kind: "triple", distance: Math.max(rb, rk, bk) });
    else if (rb <= tolerance) found.push({ t, kind: "R~B", distance: rb });
    else if (rk <= tolerance) found.push({ t, kind: "R~K", distance: rk });
    else if (bk <= tolerance) found.push({ t, kind: "B~K", distance: bk });
  }
  return found.slice(0, 80);
}
