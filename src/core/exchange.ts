import { documentToJson, documentToSvg } from "../moss/export.ts";
import { MOSS60 } from "../moss/strands.ts";
import type { MossDocument } from "../moss/types.ts";
import { spectrumOf } from "./fourier.ts";
import { buildGlyph, glyphSvg, SOFTWARE } from "./glyphs.ts";
import { LUCAS12 } from "./sequences.ts";
import { encodeWav, mixVoices, stereoFrames, voicesFor } from "./sonification.ts";
import type { Isolation, SlotOverride } from "./fourier.ts";
import type { MixOp, TimeMap, Weights } from "./synthesis.ts";
import { researchFindings } from "./research.ts";

export interface Provenance {
  format: "moss60-harmonic";
  version: 1;
  software: string;
  strands: typeof MOSS60;
  lucas: string;
  tolerance: number;
  op: MixOp;
  isolation: Isolation;
  weights: Weights;
  time: TimeMap;
  overrides: Record<string, SlotOverride>;
  document?: MossDocument;
}

export function provenanceOf(input: Omit<Provenance, "format" | "version" | "software" | "strands" | "lucas" | "tolerance">): Provenance {
  return {
    format: "moss60-harmonic",
    version: 1,
    software: SOFTWARE,
    strands: MOSS60,
    lucas: LUCAS12,
    tolerance: 1e-10,
    ...input,
  };
}

export function coefficientsCsv(): string {
  const rows = ["strand,k,frequency,re,im,magnitude,phase,energy,parity"];
  for (const id of ["red", "blue", "black"] as const) {
    for (const slot of spectrumOf(id).slots) {
      rows.push(
        [id, slot.k, slot.frequency, slot.re, slot.im, slot.magnitude, slot.phase, slot.energy, slot.parity].join(","),
      );
    }
  }
  return rows.join("\n");
}

export function intersectionsCsv(doc: MossDocument): string {
  const rows = ["id,x,y,layer,role,generation,parents,strand,k,digit"];
  for (const e of doc.entities) {
    if (e.type !== "point") continue;
    rows.push(
      [e.id, e.x, e.y, e.layer, e.role ?? "", e.generation, e.parents.join("|"), e.strand ?? "", e.strandIndex ?? "", e.digitValue ?? ""].join(","),
    );
  }
  return rows.join("\n");
}

export function researchReport(): string {
  const lines = [
    "MOSS60 harmonic research notes",
    `software ${SOFTWARE}`,
    `RED60 ${MOSS60.red}`,
    `BLUE60 ${MOSS60.blue}`,
    `BLACK60 ${MOSS60.black}`,
    `LUCAS12 ${LUCAS12}`,
    "",
  ];
  for (const finding of researchFindings()) {
    lines.push(`[${finding.verdict}] ${finding.title}`);
    lines.push(finding.detail);
    lines.push("");
  }
  return lines.join("\n");
}

export function harmonicWav(isolation: Isolation, overrides: Record<string, SlotOverride>, baseHz: number): Uint8Array {
  const rate = 22050;
  const red = mixVoices([voicesFor("red", isolation, overrides, baseHz)], 2, rate);
  const blue = mixVoices([voicesFor("blue", isolation, overrides, baseHz)], 2, rate);
  const black = mixVoices([voicesFor("black", isolation, overrides, baseHz)], 2, rate);
  const left = red.map((sample, i) => sample * 0.7 + (black[i] ?? 0) * 0.35);
  const right = blue.map((sample, i) => sample * 0.7 + (black[i] ?? 0) * 0.35);
  return stereoFrames(left, right, rate);
}

export function monoWav(isolation: Isolation, overrides: Record<string, SlotOverride>, baseHz: number): Uint8Array {
  const voices = (["red", "blue", "black"] as const).map((id) => voicesFor(id, isolation, overrides, baseHz));
  return encodeWav(mixVoices(voices, 2, 22050), 22050);
}

export function trajectoryObj(points: { x: number; y: number; z: number }[]): string {
  const lines = ["# MOSS60 harmonic trajectory", `o moss60`];
  for (const p of points) lines.push(`v ${p.x} ${p.y} ${p.z}`);
  for (let i = 1; i < points.length; i++) lines.push(`l ${i} ${i + 1}`);
  if (points.length > 2) lines.push(`l ${points.length} 1`);
  return lines.join("\n");
}

export function sheetSvg(doc: MossDocument, turn: number): string {
  const svg = documentToSvg(doc, turn);
  return svg.replace(
    "</svg>",
    `<text x="-780" y="760" fill="#5c564c" font-size="18" font-family="IBM Plex Mono, monospace" transform="scale(1,-1)">MOSS60 ${SOFTWARE} RED ${MOSS60.red.slice(0, 12)}…</text></svg>`,
  );
}

export { documentToJson, documentToSvg, glyphSvg, buildGlyph };
