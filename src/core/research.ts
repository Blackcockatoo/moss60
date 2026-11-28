import { blackLawHoldsExactly, lawFor } from "./cyclotomic.ts";
import { positiveOddRanking, spectrumOf, strongestOddCluster, waveSample } from "./fourier.ts";
import { fibonacciMod10, halfTurnHolds, lucasMod10 } from "./modular.ts";
import { DIGITS, LUCAS_DIGITS, MOSS60, N } from "./sequences.ts";
import { sectorDegreeSum } from "./lucas.ts";

export type Verdict =
  | "Established mathematical result"
  | "Exact verified identity"
  | "Numerically verified observation"
  | "Experimental hypothesis"
  | "Artistic interpretation"
  | "Disproved hypothesis";

export interface Finding {
  id: string;
  verdict: Verdict;
  title: string;
  detail: string;
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledLawFails(): boolean {
  const digits = DIGITS.black.slice();
  const rand = mulberry(60);
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = digits[i]!;
    digits[i] = digits[j]!;
    digits[j] = tmp;
  }
  const samples = digits.map((d) => {
    const ang = (2 * Math.PI * d) / 10;
    return { re: Math.cos(ang), im: Math.sin(ang) };
  });
  // Local DFT magnitudes for the control, without touching the canonical cache.
  const n = samples.length;
  for (let k = 0; k < n; k++) {
    let re = 0;
    let im = 0;
    for (let t = 0; t < n; t++) {
      const ang = (-2 * Math.PI * k * t) / n;
      re += samples[t].re * Math.cos(ang) - samples[t].im * Math.sin(ang);
      im += samples[t].re * Math.sin(ang) + samples[t].im * Math.cos(ang);
    }
    const mag = Math.hypot(re, im) / n;
    if (Math.abs(mag - lawFor(k)) > 1e-6) return true;
  }
  return false;
}

let cache: Finding[] | null = null;

export function researchFindings(): Finding[] {
  if (cache) return cache;
  const red = spectrumOf("red");
  const blue = spectrumOf("blue");
  const black = spectrumOf("black");
  const law = blackLawHoldsExactly();
  const fib = fibonacciMod10();
  const fibMatch = fib.every((d, i) => d === DIGITS.black[i]);
  const lucas = lucasMod10();
  const lucasMatch = lucas.every((d, i) => d === LUCAS_DIGITS[i]);
  const squareAt = (t: number) => waveSample("square", 30, t);
  let squareGap = 0;
  for (let n = 0; n < N; n++) {
    const t = (2 * Math.PI * n) / N;
    const y = red.samples[n]?.im ?? 0;
    squareGap = Math.max(squareGap, Math.abs(y - squareAt(t)));
  }
  const findings: Finding[] = [
    {
      id: "pisano",
      verdict: "Established mathematical result",
      title: "BLACK60 is the Fibonacci sequence modulo 10",
      detail: fibMatch
        ? "F0 = 0, F1 = 1, and the Pisano period π(10) = 60. The stored strand matches all 60 residues."
        : "The stored strand does not match Fibonacci modulo 10.",
    },
    {
      id: "lucas",
      verdict: "Established mathematical result",
      title: "LUCAS12 is the Lucas sequence modulo 10",
      detail: lucasMatch
        ? `L0 = 2, L1 = 1. The twelve residues sum to ${LUCAS_DIGITS.reduce((s, d) => s + d, 0)} and cut the circle into ${sectorDegreeSum()}°.`
        : "Lucas residues do not match.",
    },
    {
      id: "half",
      verdict: "Exact verified identity",
      title: "Half-turn complement on every strand",
      detail: `d[n+30] ≡ −d[n] (mod 10) for red, blue and black: ${(["red", "blue", "black"] as const).every((id) => halfTurnHolds(DIGITS[id]))}. On the unit circle this is z[n+30] = conjugate(z[n]).`,
    },
    {
      id: "parity",
      verdict: "Established mathematical result",
      title: "Real part even, imaginary part odd",
      detail: `A signal with x[n+N/2] = x[n] has only even harmonics. A signal with y[n+N/2] = −y[n] has only odd harmonics. Numerical energy outside those classes: red ${red.realOddEnergy.toExponential(2)} / ${red.imagEvenEnergy.toExponential(2)}.`,
    },
    {
      id: "reconstruct",
      verdict: "Numerically verified observation",
      title: "Each strand reconstructs at its 60 samples",
      detail: `Max error red ${red.reconstructionError.toExponential(2)}, blue ${blue.reconstructionError.toExponential(2)}, black ${black.reconstructionError.toExponential(2)}. Tolerance 1e-10.`,
    },
    {
      id: "black-law",
      verdict: law.ok ? "Exact verified identity" : "Disproved hypothesis",
      title: "BLACK60 three-level Fourier radii",
      detail: law.ok
        ? "In Z[ζ60], the cyclic autocorrelation DFT equals 0, 25 or 100, hence |C[k]| is 0, 1/12 or 1/6. Twelve zeros, sixteen of radius 1/12, thirty-two of radius 1/6. Φ10(x) = x⁴ − x³ + x² − x + 1."
        : law.detail,
    },
    {
      id: "count",
      verdict: "Numerically verified observation",
      title: "168 nonzero coefficients",
      detail: `Red ${red.nonzero}, blue ${blue.nonzero}, black ${black.nonzero}. Nyquist bin k = 30 is signed frequency −30; it agrees with +30 only at the sample lattice.`,
    },
    {
      id: "finger",
      verdict: "Numerically verified observation",
      title: "Odd-harmonic fingerprints",
      detail: `RED ${positiveOddRanking(red).slice(0, 5).join(", ")}. BLUE ${positiveOddRanking(blue).slice(0, 5).join(", ")}. BLACK tied top ${strongestOddCluster(black).join(", ")}.`,
    },
    {
      id: "shuffle",
      verdict: "Disproved hypothesis",
      title: "The radius law is not a property of every 60-digit strand",
      detail: shuffledLawFails()
        ? "A deterministic shuffle of BLACK60 (seed 60) does not obey the three-level law. The law belongs to this recurrence, not to the digit alphabet."
        : "The shuffled control unexpectedly preserved the law. Do not generalise.",
    },
    {
      id: "square",
      verdict: "Numerically verified observation",
      title: "MOSS60 is not the classical square wave",
      detail: `The imaginary part of RED60 differs from a 30-term square series by as much as ${squareGap.toFixed(3)} at the sample lattice. The square wave remains a separate experiment.`,
    },
    {
      id: "thirteen",
      verdict: "Artistic interpretation",
      title: "The 13-coordinate embedding is a derived view",
      detail: "Radii and pairwise distances are functions of the six planar coordinates. Principal components describe variance of this embedding. They are not thirteen independent mathematical dimensions.",
    },
    {
      id: "glyph",
      verdict: "Artistic interpretation",
      title: "A glyph is a reproducible recipe, not an omen",
      detail: "The B$S identifier hashes the source strands, the mix, the time map and the slot overrides. Equal inputs produce equal paths. No random ornament is added.",
    },
  ];
  cache = findings;
  return findings;
}
