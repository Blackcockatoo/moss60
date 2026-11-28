import type { Complex } from "@/core/complex";
import { chainPoint, spectrumOf, waveLinks, type ChainLink, type Isolation, type SlotOverride, type WaveKind } from "@/core/fourier";
import { buildGlyph } from "@/core/glyphs";
import { lucasSectors } from "@/core/lucas";
import { COORD_NAMES, embed13, orthographic, pca, perspective, projectSample } from "@/core/projection";
import type { StrandId } from "@/core/sequences";
import { evaluateAt, linksFor, type MixOp, type TimeMap, type Weights } from "@/core/synthesis";
import { paletteFor, type Ink, type InkTheme } from "@/moss/palette";
import type { StageMode } from "@/core/lab-store";

export interface DrawState {
  theme: InkTheme;
  stage: StageMode;
  show: Record<StrandId, boolean>;
  isolation: Isolation;
  mirror: boolean;
  op: MixOp;
  weights: Weights;
  time: TimeMap;
  overrides: Record<string, SlotOverride>;
  compare: boolean;
  wave: WaveKind;
  waveHarmonics: number;
  showCircles: boolean;
  nested: boolean;
  sectorTurn: number;
  projection: "pca" | "axes";
  axisA: number;
  axisB: number;
  selected: { strand: StrandId; k: number } | null;
}

export interface Prepared {
  key: string;
  ink: Ink;
  links: Record<StrandId, ChainLink[]>;
  traces: Record<StrandId, Complex[]>;
  mixed: (Complex | null)[];
  samples: Record<StrandId, Complex[]>;
  wave: ChainLink[];
  glyphPath: string;
  glyphId: string;
  projected: { x: number; y: number }[];
  explained: string;
  lost: string;
}

const STRANDS: StrandId[] = ["red", "blue", "black"];

export function prepKey(state: DrawState): string {
  return JSON.stringify({
    stage: state.stage,
    show: state.show,
    isolation: state.isolation,
    mirror: state.mirror,
    op: state.op,
    weights: state.weights,
    time: state.time,
    overrides: state.overrides,
    compare: state.compare,
    wave: state.wave,
    waveHarmonics: state.waveHarmonics,
    nested: state.nested,
    sectorTurn: state.sectorTurn,
    projection: state.projection,
    axisA: state.axisA,
    axisB: state.axisB,
    theme: state.theme,
  });
}

export function prepare(state: DrawState): Prepared {
  const links = { red: [] as ChainLink[], blue: [] as ChainLink[], black: [] as ChainLink[] };
  const traces = { red: [] as Complex[], blue: [] as Complex[], black: [] as Complex[] };
  const samples = {
    red: spectrumOf("red").samples,
    blue: spectrumOf("blue").samples,
    black: spectrumOf("black").samples,
  };
  const clocks = { red: state.time.a, blue: state.time.b, black: state.time.c };
  const phases = { red: state.time.alpha, blue: state.time.beta, black: state.time.gamma };
  for (const id of STRANDS) {
    if (!state.show[id]) continue;
    links[id] = linksFor(id, state.isolation, state.overrides);
    for (let i = 0; i < 240; i++) {
      const t = clocks[id] * ((2 * Math.PI * i) / 240) + phases[id];
      traces[id].push(chainPoint(links[id], t).tip);
    }
  }
  const mixed: (Complex | null)[] = [];
  for (let i = 0; i < 240; i++) {
    mixed.push(
      evaluateAt((2 * Math.PI * i) / 240, state.op, state.weights, state.time, state.isolation, state.overrides, state.show).mixed,
    );
  }
  let projected: { x: number; y: number }[] = [];
  let explained = "";
  let lost = "";
  if (state.stage === "projection") {
    const rows = embed13(90, state.op, state.weights, state.time, state.isolation, state.overrides);
    const basis = pca(rows);
    const yaw = 0.6;
    if (state.projection === "pca") {
      projected = rows.map((row) => {
        const p = projectSample(row.v, basis.mean, basis.axes[0] ?? [], basis.axes[1] ?? [], basis.axes[2] ?? []);
        return perspective(p.x, p.y, p.z, yaw);
      });
      explained = `PC1 ${(100 * (basis.explained[0] ?? 0)).toFixed(1)}% · PC2 ${(100 * (basis.explained[1] ?? 0)).toFixed(1)}% · PC3 ${(100 * (basis.explained[2] ?? 0)).toFixed(1)}%`;
      lost = `Discarded variance ${(100 * basis.explained.slice(3).reduce((s, v) => s + v, 0)).toFixed(1)}%. Radii and distances repeat the six planar coordinates.`;
    } else {
      const axis = (index: number) => Array.from({ length: 13 }, (_, i) => (i === index ? 1 : 0));
      projected = rows.map((row) => {
        const p = projectSample(row.v, basis.mean, axis(state.axisA), axis(state.axisB), axis(12));
        return orthographic(p.x, p.y, p.z, 0);
      });
      explained = `${COORD_NAMES[state.axisA] ?? "x"} × ${COORD_NAMES[state.axisB] ?? "y"}`;
      lost = "A two-axis slice. The other eleven coordinates are not on this drawing.";
    }
    let span = 1e-6;
    for (const point of projected) span = Math.max(span, Math.abs(point.x), Math.abs(point.y));
    projected = projected.map((point) => ({ x: point.x / span, y: point.y / span }));
  }
  const glyph = buildGlyph({
    op: state.op,
    isolation: state.isolation,
    weights: state.weights,
    time: state.time,
    overrides: state.overrides,
    samples: 180,
  });
  return {
    key: prepKey(state),
    ink: paletteFor(state.theme),
    links,
    traces,
    mixed,
    samples,
    wave: state.compare ? waveLinks(state.wave, state.waveHarmonics) : [],
    glyphPath: glyph.path,
    glyphId: glyph.id,
    projected,
    explained,
    lost,
  };
}

function strokeOf(ink: Ink, strand: StrandId): string {
  if (strand === "red") return ink.red;
  if (strand === "blue") return ink.blue;
  return ink.ivory;
}

export function paint(
  ctx: CanvasRenderingContext2D,
  prepared: Prepared,
  state: DrawState,
  t: number,
  width: number,
  height: number,
  dpr: number,
) {
  const { ink } = prepared;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (state.theme !== "vector") {
    ctx.fillStyle = ink.canvas;
    ctx.fillRect(0, 0, width, height);
  }
  const fit = state.stage === "sectors" || state.stage === "projection" ? 1.55 : extentOf(prepared);
  const scale = (Math.min(width, height) * 0.42) / Math.max(0.5, fit);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, -scale);
  ctx.lineWidth = 1 / scale;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (state.stage === "projection") {
    drawPolyline(ctx, prepared.projected, ink.select, 1.4 / scale);
    ctx.restore();
    label(ctx, width, prepared.explained, prepared.lost, ink);
    return;
  }

  if (state.stage === "glyph") {
    drawSvgPath(ctx, prepared.glyphPath, ink.red, 1.6 / scale);
    ctx.restore();
    label(ctx, width, prepared.glyphId, "Same parameters rebuild this path.", ink);
    return;
  }

  if (state.stage === "sectors") {
    drawSectors(ctx, prepared, state, scale);
  } else {
    drawLoci(ctx, ink, scale);
    if (state.mirror) {
      for (const id of STRANDS) drawPolyline(ctx, prepared.traces[id].map((p) => ({ x: p.re, y: -p.im })), strokeOf(ink, id), 1 / scale, true);
    }
    for (const id of STRANDS) {
      drawPolyline(ctx, prepared.traces[id].map((p) => ({ x: p.re, y: p.im })), strokeOf(ink, id), 1.35 / scale);
      if (state.show[id]) {
        for (const sample of prepared.samples[id]) {
          dot(ctx, sample.re, sample.im, 0.025, strokeOf(ink, id));
        }
      }
    }
    drawPolyline(
      ctx,
      prepared.mixed.filter((p): p is Complex => !!p).map((p) => ({ x: p.re, y: p.im })),
      ink.select,
      1.1 / scale,
      true,
    );
    if (prepared.wave.length) {
      const pts = Array.from({ length: 180 }, (_, i) => {
        const tip = chainPoint(prepared.wave, (2 * Math.PI * i) / 180).tip;
        return { x: tip.re, y: tip.im };
      });
      drawPolyline(ctx, pts, ink.guide, 1 / scale, true);
    }
    if (state.showCircles) drawEpicycles(ctx, prepared, state, t, scale);
  }

  ctx.restore();
  const caption =
    state.stage === "sectors"
      ? "Lucas widths 12° 6° 18° 24° 42° 6° 48° 54° 42° 36° 18° 54°"
      : "Loci every 6°. Digit phasors sit on the tenth roots.";
  label(ctx, width, state.op, caption, ink);
}

function extentOf(prepared: Prepared): number {
  let maxR = 1.45;
  for (const id of ["red", "blue", "black"] as const) {
    for (const point of prepared.traces[id]) maxR = Math.max(maxR, Math.hypot(point.re, point.im));
  }
  for (const point of prepared.mixed) {
    if (point) maxR = Math.max(maxR, Math.hypot(point.re, point.im));
  }
  return maxR * 1.12 + 0.15;
}

function drawLoci(ctx: CanvasRenderingContext2D, ink: Ink, scale: number) {
  ctx.beginPath();
  ctx.arc(0, 0, 1.35, 0, Math.PI * 2);
  ctx.strokeStyle = ink.guide;
  ctx.globalAlpha = 0.45;
  ctx.stroke();
  ctx.globalAlpha = 1;
  for (let n = 0; n < 60; n++) {
    const a = (2 * Math.PI * n) / 60;
    ctx.beginPath();
    ctx.moveTo(1.3 * Math.cos(a), 1.3 * Math.sin(a));
    ctx.lineTo(1.4 * Math.cos(a), 1.4 * Math.sin(a));
    ctx.strokeStyle = n % 5 === 0 ? ink.ivory : ink.guide;
    ctx.lineWidth = (n % 5 === 0 ? 1.4 : 1) / scale;
    ctx.stroke();
  }
  ctx.lineWidth = 1 / scale;
}

function drawEpicycles(ctx: CanvasRenderingContext2D, prepared: Prepared, state: DrawState, t: number, scale: number) {
  const clocks = { red: state.time.a, blue: state.time.b, black: state.time.c };
  const phases = { red: state.time.alpha, blue: state.time.beta, black: state.time.gamma };
  for (const id of STRANDS) {
    if (!state.show[id]) continue;
    const when = clocks[id] * t + phases[id];
    const { joints } = chainPoint(prepared.links[id], when);
    prepared.links[id].forEach((link, index) => {
      const center = joints[index] ?? { re: 0, im: 0 };
      const chosen = state.selected?.strand === id && state.selected.k === link.k;
      if (link.radius < 0.04 && !chosen) return;
      ctx.beginPath();
      ctx.arc(center.re, center.im, link.radius, 0, Math.PI * 2);
      ctx.strokeStyle = strokeOf(prepared.ink, id);
      ctx.globalAlpha = chosen ? 1 : 0.55;
      ctx.lineWidth = (chosen ? 1.8 : 1) / scale;
      ctx.stroke();
    });
    const tip = joints[joints.length - 1] ?? { re: 0, im: 0 };
    dot(ctx, tip.re, tip.im, 0.03, strokeOf(prepared.ink, id));
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1 / scale;
}

function drawSectors(ctx: CanvasRenderingContext2D, prepared: Prepared, state: DrawState, scale: number) {
  const turn = state.sectorTurn;
  for (const sector of lucasSectors()) {
    const a0 = sector.start + turn;
    const a1 = sector.end + turn;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 1.45, a0, a1);
    ctx.closePath();
    ctx.strokeStyle = prepared.ink.guide;
    ctx.stroke();
    const mid = (a0 + a1) / 2;
    const strand = STRANDS[sector.index % 3]!;
    const trace = prepared.traces[strand];
    if (state.nested && trace.length) {
      const reach = 0.22 + sector.digit * 0.03;
      ctx.save();
      ctx.translate(Math.cos(mid) * 0.85, Math.sin(mid) * 0.85);
      ctx.rotate(mid);
      ctx.scale(reach, reach);
      drawPolyline(ctx, trace.map((p) => ({ x: p.re, y: p.im })), strokeOf(prepared.ink, strand), 1.2 / (scale * reach));
      ctx.restore();
    } else if (trace.length) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 1.45, a0, a1);
      ctx.clip();
      drawPolyline(ctx, trace.map((p) => ({ x: p.re, y: p.im })), strokeOf(prepared.ink, strand), 1.4 / scale);
      ctx.restore();
    }
  }
}

function drawPolyline(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[],
  color: string,
  width: number,
  dashed = false,
) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i]!.x, pts[i]!.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dashed ? [0.04, 0.03] : []);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawSvgPath(ctx: CanvasRenderingContext2D, path: string, color: string, width: number) {
  const nums = path.match(/-?\d+\.\d+/g)?.map(Number) ?? [];
  if (nums.length < 4) return;
  ctx.beginPath();
  ctx.moveTo(nums[0]!, nums[1]!);
  for (let i = 2; i < nums.length; i += 2) ctx.lineTo(nums[i]!, nums[i + 1]!);
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function label(ctx: CanvasRenderingContext2D, width: number, title: string, detail: string, ink: Ink) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = "12px IBM Plex Mono, monospace";
  ctx.fillStyle = ink.ivory;
  ctx.fillText(title, 16, 22);
  ctx.fillStyle = ink.guide;
  ctx.fillText(detail, 16, 40);
  ctx.restore();
  void width;
}
