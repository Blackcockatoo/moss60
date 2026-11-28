import { cabs, carg, cexp, cscale, type Complex } from "./complex.ts";
import { phasors, N, type StrandId } from "./sequences.ts";

/**
 * Signed frequency for an N-point DFT bin.
 * k = 0 … N/2−1 keeps frequency k.
 * k = N/2 … N−1 is stored as k−N, so the Nyquist bin k = 30 is frequency −30.
 *
 * At the original samples t = 2πn/N, exp(−30 i t) and exp(+30 i t) coincide,
 * because they differ by a whole turn per sample. Between samples they turn
 * opposite ways. The Nyquist coefficient of a complex phasor strand is not
 * required to be real.
 */
export function signedFrequency(k: number, n = N): number {
  if (k < n / 2) return k;
  return k - n;
}

export function dft(samples: readonly Complex[]): Complex[] {
  const n = samples.length;
  const out: Complex[] = new Array(n);
  for (let k = 0; k < n; k++) {
    let re = 0;
    let im = 0;
    for (let t = 0; t < n; t++) {
      const ang = (-2 * Math.PI * k * t) / n;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const z = samples[t];
      re += z.re * c - z.im * s;
      im += z.re * s + z.im * c;
    }
    out[k] = { re: re / n, im: im / n };
  }
  return out;
}

export function idft(coeffs: readonly Complex[], t: number): Complex {
  let re = 0;
  let im = 0;
  const n = coeffs.length;
  for (let k = 0; k < n; k++) {
    const ang = signedFrequency(k, n) * t;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const ck = coeffs[k];
    re += ck.re * c - ck.im * s;
    im += ck.re * s + ck.im * c;
  }
  return { re, im };
}

export interface HarmonicSlot {
  k: number;
  frequency: number;
  re: number;
  im: number;
  magnitude: number;
  phase: number;
  energy: number;
  parity: "even" | "odd" | "dc" | "nyquist";
}

export interface Spectrum {
  id: StrandId | "custom";
  slots: HarmonicSlot[];
  samples: Complex[];
  reconstructionError: number;
  nonzero: number;
  realOddEnergy: number;
  imagEvenEnergy: number;
  totalEnergy: number;
}

function parityOf(k: number): HarmonicSlot["parity"] {
  if (k === 0) return "dc";
  if (k === 30) return "nyquist";
  return k % 2 === 0 ? "even" : "odd";
}

const cache = new Map<string, Spectrum>();

export function analyzeSamples(samples: readonly Complex[], id: StrandId | "custom"): Spectrum {
  const coeffs = dft(samples);
  let reconstructionError = 0;
  for (let n = 0; n < samples.length; n++) {
    const back = idft(coeffs, (2 * Math.PI * n) / samples.length);
    reconstructionError = Math.max(
      reconstructionError,
      Math.hypot(back.re - samples[n].re, back.im - samples[n].im),
    );
  }
  const real = samples.map((z) => ({ re: z.re, im: 0 }));
  const imag = samples.map((z) => ({ re: z.im, im: 0 }));
  const realC = dft(real);
  const imagC = dft(imag);
  let realOddEnergy = 0;
  let imagEvenEnergy = 0;
  let totalEnergy = 0;
  const slots: HarmonicSlot[] = coeffs.map((ck, k) => {
    const magnitude = cabs(ck);
    const energy = magnitude * magnitude;
    totalEnergy += energy;
    if (k % 2 === 1) realOddEnergy += cabs(realC[k]) ** 2;
    if (k % 2 === 0) imagEvenEnergy += cabs(imagC[k]) ** 2;
    return {
      k,
      frequency: signedFrequency(k, samples.length),
      re: ck.re,
      im: ck.im,
      magnitude,
      phase: magnitude < 1e-15 ? 0 : carg(ck),
      energy,
      parity: parityOf(k),
    };
  });
  return {
    id,
    slots,
    samples: samples.map((z) => ({ re: z.re, im: z.im })),
    reconstructionError,
    nonzero: slots.filter((s) => s.magnitude > 1e-9).length,
    realOddEnergy,
    imagEvenEnergy,
    totalEnergy,
  };
}

export function spectrumOf(id: StrandId): Spectrum {
  const hit = cache.get(id);
  if (hit) return hit;
  const next = analyzeSamples(phasors(id), id);
  cache.set(id, next);
  return next;
}

export type Isolation = "all" | "odd" | "even" | "real" | "imag";

export function isolatedCoefficients(spec: Spectrum, mode: Isolation): Complex[] {
  return spec.slots.map((slot) => {
    if (mode === "odd" && slot.k % 2 === 0) return { re: 0, im: 0 };
    if (mode === "even" && slot.k % 2 === 1) return { re: 0, im: 0 };
    if (mode === "real") return { re: slot.re, im: 0 };
    if (mode === "imag") return { re: 0, im: slot.im };
    return { re: slot.re, im: slot.im };
  });
}

/** Positive odd bins k = 1,3,…,29. Magnitudes within 1e-9 share a rank, then k increases. */
export function positiveOddRanking(spec: Spectrum): number[] {
  const key = (m: number) => Math.round(m * 1e9);
  return spec.slots
    .filter((s) => s.k > 0 && s.k < 30 && s.k % 2 === 1)
    .sort((a, b) => key(b.magnitude) - key(a.magnitude) || a.k - b.k)
    .map((s) => s.k);
}

/** The strongest odd cluster, in ascending frequency. Ties stay ties. */
export function strongestOddCluster(spec: Spectrum): number[] {
  const ranked = positiveOddRanking(spec);
  if (ranked.length === 0) return [];
  const top = spec.slots[ranked[0]]!.magnitude;
  return ranked.filter((k) => Math.abs(spec.slots[k]!.magnitude - top) <= 1e-8).sort((a, b) => a - b);
}

export interface SlotOverride {
  visible: boolean;
  radiusScale: number;
  phase: number;
  direction: 1 | -1;
  speed: number;
}

export const DEFAULT_SLOT: SlotOverride = {
  visible: true,
  radiusScale: 1,
  phase: 0,
  direction: 1,
  speed: 1,
};

export interface ChainLink {
  k: number;
  frequency: number;
  radius: number;
  phase: number;
  direction: 1 | -1;
  speed: number;
}

export function chainLinks(spec: Spectrum, mode: Isolation, overrides: Readonly<Record<number, SlotOverride>>): ChainLink[] {
  const coeffs = isolatedCoefficients(spec, mode);
  const links: ChainLink[] = [];
  for (let k = 0; k < coeffs.length; k++) {
    const over = overrides[k] ?? DEFAULT_SLOT;
    if (!over.visible) continue;
    const base = coeffs[k];
    const radius = cabs(base) * over.radiusScale;
    if (radius < 1e-12) continue;
    links.push({
      k,
      frequency: signedFrequency(k, coeffs.length),
      radius,
      phase: carg(base) + over.phase,
      direction: over.direction,
      speed: over.speed,
    });
  }
  links.sort((a, b) => Math.abs(a.frequency) - Math.abs(b.frequency) || a.k - b.k);
  return links;
}

export function chainPoint(links: readonly ChainLink[], t: number): { tip: Complex; joints: Complex[] } {
  let tip: Complex = { re: 0, im: 0 };
  const joints: Complex[] = [{ re: 0, im: 0 }];
  for (const link of links) {
    const ang = link.phase + link.direction * link.frequency * link.speed * t;
    const step = cscale(cexp(ang), link.radius);
    tip = { re: tip.re + step.re, im: tip.im + step.im };
    joints.push(tip);
  }
  return { tip, joints };
}

export function tracePath(links: readonly ChainLink[], steps = 360): Complex[] {
  const out: Complex[] = [];
  for (let i = 0; i < steps; i++) out.push(chainPoint(links, (2 * Math.PI * i) / steps).tip);
  return out;
}

export type WaveKind = "square" | "triangle" | "sawtooth" | "sine";

export interface WaveTerm {
  frequency: number;
  amplitude: number;
  phase: number;
}

/**
 * Classical sine series, truncated at `harmonics` terms (1…60).
 * Square: (4/π) Σ sin((2n−1)t)/(2n−1)
 * These are not the MOSS60 spectra.
 */
export function classicalTerms(kind: WaveKind, harmonics: number): WaveTerm[] {
  const count = Math.max(1, Math.min(60, Math.round(harmonics)));
  const terms: WaveTerm[] = [];
  if (kind === "sine") {
    terms.push({ frequency: 1, amplitude: 1, phase: 0 });
    return terms;
  }
  for (let n = 1; n <= count; n++) {
    if (kind === "square") {
      const k = 2 * n - 1;
      terms.push({ frequency: k, amplitude: 4 / (Math.PI * k), phase: 0 });
    } else if (kind === "triangle") {
      const k = 2 * n - 1;
      const sign = n % 2 === 1 ? 1 : -1;
      terms.push({ frequency: k, amplitude: (sign * 8) / (Math.PI * Math.PI * k * k), phase: 0 });
    } else {
      const sign = n % 2 === 1 ? 1 : -1;
      terms.push({ frequency: n, amplitude: (sign * 2) / (Math.PI * n), phase: 0 });
    }
  }
  return terms;
}

/** Sine series as a pair of counter-rotating DFT bins, for the comparison epicycle. */
export function waveLinks(kind: WaveKind, harmonics: number): ChainLink[] {
  const links: ChainLink[] = [];
  let i = 0;
  for (const term of classicalTerms(kind, harmonics)) {
    const half = Math.abs(term.amplitude) / 2;
    const sign = term.amplitude >= 0 ? 1 : -1;
    links.push({
      k: i++,
      frequency: term.frequency,
      radius: half,
      phase: -Math.PI / 2 + (sign < 0 ? Math.PI : 0),
      direction: 1,
      speed: 1,
    });
    links.push({
      k: i++,
      frequency: term.frequency,
      radius: half,
      phase: Math.PI / 2 + (sign < 0 ? Math.PI : 0),
      direction: -1,
      speed: 1,
    });
  }
  return links;
}

export function waveSample(kind: WaveKind, harmonics: number, t: number): number {
  let y = 0;
  for (const term of classicalTerms(kind, harmonics)) y += term.amplitude * Math.sin(term.frequency * t);
  return y;
}

export function coefficientVector(spec: Spectrum, mode: Isolation = "all"): Complex[] {
  return isolatedCoefficients(spec, mode);
}
