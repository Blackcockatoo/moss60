import type { Complex } from "./complex.ts";
import type { Isolation, SlotOverride } from "./fourier.ts";
import { LUCAS12, MOSS60 } from "./sequences.ts";
import { evaluateAt, type MixOp, type TimeMap, type Weights } from "./synthesis.ts";

export const SOFTWARE = "moss60-harmonic-1";

export interface GlyphRecipe {
  id: string;
  software: string;
  strands: typeof MOSS60;
  lucas: string;
  op: MixOp;
  isolation: Isolation;
  weights: Weights;
  time: TimeMap;
  slots: string[];
  samples: number;
  path: string;
}

function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function pathOf(samples: Complex[]): string {
  if (samples.length === 0) return "";
  const cmds = samples.map((p, i) => `${i === 0 ? "M" : "L"}${p.re.toFixed(6)} ${p.im.toFixed(6)}`);
  cmds.push("Z");
  return cmds.join(" ");
}

/** Deterministic glyph. The identifier is a function of the strands and the construction parameters only. */
export function buildGlyph(input: {
  op: MixOp;
  isolation: Isolation;
  weights: Weights;
  time: TimeMap;
  overrides: Readonly<Record<string, SlotOverride>>;
  samples?: number;
}): GlyphRecipe {
  const steps = input.samples ?? 180;
  const pts: Complex[] = [];
  for (let i = 0; i < steps; i++) {
    const ev = evaluateAt((2 * Math.PI * i) / steps, input.op, input.weights, input.time, input.isolation, input.overrides);
    if (ev.mixed) pts.push(ev.mixed);
  }
  const slots = Object.keys(input.overrides).sort();
  const body = JSON.stringify({
    software: SOFTWARE,
    red: MOSS60.red,
    blue: MOSS60.blue,
    black: MOSS60.black,
    lucas: LUCAS12,
    op: input.op,
    isolation: input.isolation,
    weights: input.weights,
    time: input.time,
    slots,
    overrides: slots.map((key) => [key, input.overrides[key]]),
    samples: steps,
  });
  return {
    id: `BS-${fnv(body)}`,
    software: SOFTWARE,
    strands: MOSS60,
    lucas: LUCAS12,
    op: input.op,
    isolation: input.isolation,
    weights: input.weights,
    time: input.time,
    slots,
    samples: steps,
    path: pathOf(pts),
  };
}

export function glyphSvg(recipe: GlyphRecipe, ink = "#d71932"): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2.2 -2.2 4.4 4.4">
  <path d="${recipe.path}" fill="none" stroke="${ink}" stroke-width="0.02"/>
  <desc>${recipe.id} ${recipe.software}</desc>
</svg>`;
}
