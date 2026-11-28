import { cabs, csub } from "./complex.ts";
import { evaluateAt, type MixOp, type TimeMap, type Weights } from "./synthesis.ts";
import type { Isolation, SlotOverride } from "./fourier.ts";

/**
 * Thirteen derived coordinates. They are not thirteen independent dimensions:
 * radii are determined by the real and imaginary parts, and the three distances
 * are determined by the six planar coordinates.
 */
export const COORD_NAMES = [
  "RED real",
  "RED imag",
  "BLUE real",
  "BLUE imag",
  "BLACK real",
  "BLACK imag",
  "RED radius",
  "BLUE radius",
  "BLACK radius",
  "RED–BLUE distance",
  "BLUE–BLACK distance",
  "BLACK–RED distance",
  "time",
] as const;

export interface Sample13 {
  t: number;
  v: number[];
}

export function embed13(
  steps: number,
  op: MixOp,
  weights: Weights,
  time: TimeMap,
  isolation: Isolation,
  overrides: Readonly<Record<string, SlotOverride>>,
): Sample13[] {
  const out: Sample13[] = [];
  for (let i = 0; i < steps; i++) {
    const t = (2 * Math.PI * i) / steps;
    const ev = evaluateAt(t, op, weights, time, isolation, overrides);
    const v = [
      ev.red.re,
      ev.red.im,
      ev.blue.re,
      ev.blue.im,
      ev.black.re,
      ev.black.im,
      cabs(ev.red),
      cabs(ev.blue),
      cabs(ev.black),
      cabs(csub(ev.red, ev.blue)),
      cabs(csub(ev.blue, ev.black)),
      cabs(csub(ev.black, ev.red)),
      i / steps,
    ];
    out.push({ t, v });
  }
  return out;
}

export interface PcaResult {
  mean: number[];
  axes: number[][];
  variance: number[];
  explained: number[];
}

/** Jacobi eigenvalues of a symmetric matrix. Axes are row eigenvectors. */
export function jacobi(matrix: number[][], sweeps = 24): { values: number[]; vectors: number[][] } {
  const n = matrix.length;
  const a: number[][] = matrix.map((row) => row.slice());
  const v: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < sweeps; sweep++) {
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p][q];
        if (Math.abs(apq) < 1e-15) continue;
        const app = a[p][p];
        const aqq = a[q][q];
        const tau = (aqq - app) / (2 * apq);
        const t = Math.sign(tau) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        a[p][q] = 0;
        a[q][p] = 0;
        a[p][p] = app - t * apq;
        a[q][q] = aqq + t * apq;
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue;
          const aik = a[k][p];
          const akq = a[k][q];
          a[k][p] = a[p][k] = c * aik - s * akq;
          a[k][q] = a[q][k] = s * aik + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const vip = v[k][p];
          const viq = v[k][q];
          v[k][p] = c * vip - s * viq;
          v[k][q] = s * vip + c * viq;
        }
      }
    }
  }
  const values = a.map((row, i) => row[i]);
  return { values, vectors: v };
}

export function pca(samples: Sample13[]): PcaResult {
  const n = samples.length;
  const d = 13;
  const mean = new Array(d).fill(0);
  for (const sample of samples) for (let i = 0; i < d; i++) mean[i] += sample.v[i];
  for (let i = 0; i < d; i++) mean[i] /= n;
  const cov = Array.from({ length: d }, () => new Array(d).fill(0));
  for (const sample of samples) {
    for (let i = 0; i < d; i++) {
      const di = sample.v[i] - mean[i];
      for (let j = i; j < d; j++) cov[i][j] += di * (sample.v[j] - mean[j]);
    }
  }
  for (let i = 0; i < d; i++) for (let j = i; j < d; j++) {
    cov[i][j] /= n;
    cov[j][i] = cov[i][j];
  }
  const solved = jacobi(cov);
  const order = solved.values.map((value, index) => ({ value, index })).sort((a, b) => b.value - a.value);
  const axes = order.map((item) => solved.vectors.map((row) => row[item.index]));
  const variance = order.map((item) => Math.max(0, item.value));
  const total = variance.reduce((s, v) => s + v, 0) || 1;
  return { mean, axes, variance, explained: variance.map((v) => v / total) };
}

export function projectSample(sample: number[], mean: number[], axisA: number[], axisB: number[], axisC?: number[]): { x: number; y: number; z: number } {
  let x = 0;
  let y = 0;
  let z = 0;
  for (let i = 0; i < sample.length; i++) {
    const d = sample[i] - (mean[i] ?? 0);
    x += d * (axisA[i] ?? 0);
    y += d * (axisB[i] ?? 0);
    if (axisC) z += d * (axisC[i] ?? 0);
  }
  return { x, y, z };
}

export function orthographic(x: number, y: number, z: number, yaw: number): { x: number; y: number } {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { x: x * c - z * s, y };
}

export function perspective(x: number, y: number, z: number, yaw: number, distance = 4): { x: number; y: number } {
  const spun = orthographic(x, z, y, yaw);
  const depth = distance + spun.y;
  const scale = distance / Math.max(0.4, depth);
  return { x: spun.x * scale, y: y * scale };
}
