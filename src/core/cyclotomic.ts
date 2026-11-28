import { DIGITS } from "../moss/strands.ts";
import { spectrumOf } from "./fourier.ts";

/** Integer polynomial, index = degree. */
type Poly = number[];

function trim(p: Poly): Poly {
  let n = p.length;
  while (n > 1 && p[n - 1] === 0) n -= 1;
  return p.slice(0, n);
}

function polyMul(a: Poly, b: Poly): Poly {
  const out = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    if (a[i] === 0) continue;
    for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
  }
  return trim(out);
}

function polySub(a: Poly, b: Poly): Poly {
  const n = Math.max(a.length, b.length);
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i++) out[i] = (a[i] ?? 0) - (b[i] ?? 0);
  return trim(out);
}

function polyDiv(num: Poly, den: Poly): Poly {
  const n = num.slice();
  const d = den.length - 1;
  const lead = den[d];
  if (lead === 0) throw new Error("zero divisor");
  const quot = new Array(Math.max(1, n.length - d)).fill(0);
  for (let i = n.length - 1; i >= d; i--) {
    const q = n[i] / lead;
    if (!Number.isInteger(q)) throw new Error(`inexact cyclotomic division at degree ${i}`);
    quot[i - d] = q;
    for (let j = 0; j <= d; j++) n[i - d + j] -= q * den[j];
  }
  for (let i = 0; i < d; i++) {
    if (Math.abs(n[i] ?? 0) > 0) throw new Error("cyclotomic remainder");
  }
  return trim(quot);
}

function divisors(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
  return out;
}

const phiCache = new Map<number, Poly>();

/** Φ_n via (x^n − 1) = Π_{d|n} Φ_d. */
export function cyclotomicPolynomial(n: number): Poly {
  const hit = phiCache.get(n);
  if (hit) return hit;
  let num: Poly = new Array(n + 1).fill(0);
  num[0] = -1;
  num[n] = 1;
  for (const d of divisors(n)) {
    if (d === n) continue;
    num = polyDiv(num, cyclotomicPolynomial(d));
  }
  const phi = trim(num);
  phiCache.set(n, phi);
  return phi;
}

function mulMod(a: Poly, b: Poly, mod: Poly): Poly {
  const deg = mod.length - 1;
  const prod = polyMul(a, b);
  for (let i = prod.length - 1; i >= deg; i--) {
    const c = prod[i];
    if (!c) continue;
    for (let j = 0; j < deg; j++) prod[i - deg + j] -= c * mod[j];
    prod[i] = 0;
  }
  const out = new Array(deg).fill(0);
  for (let i = 0; i < deg; i++) out[i] = prod[i] ?? 0;
  return out;
}

function addMod(a: Poly, b: Poly): Poly {
  const n = Math.max(a.length, b.length);
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i++) out[i] = (a[i] ?? 0) + (b[i] ?? 0);
  return out;
}

function mono(exp: number, mod: Poly): Poly {
  const deg = mod.length - 1;
  let e = ((exp % (deg * 4)) + deg * 4) % (deg * 4);
  // Reduce x^e by repeated multiplication so the modulus order is respected.
  let acc = new Array(deg).fill(0);
  acc[0] = 1;
  let base = new Array(deg).fill(0);
  base[1] = 1;
  while (e > 0) {
    if (e & 1) acc = mulMod(acc, base, mod);
    base = mulMod(base, base, mod);
    e >>= 1;
  }
  return acc;
}

export interface PowerCheck {
  k: number;
  exact: number;
  numerical: number;
  polynomial: number[];
  /** 0, 1/12 or 1/6 */
  law: number;
}

/**
 * Exact verification of the BLACK60 radius law.
 *
 * Autocorrelation A[m] = Σ_n ζ^{d[n] − d[n+m]} lives in Z[ζ_60],
 * because the phasors are 10th roots and ζ_10 = ζ_60^6.
 * The DFT of A is |Σ z[n] e^{−2πikn/60}|^2, which the law predicts
 * is the rational integer 0, 25 or 100.
 */
export function blackExactSpectrum(): PowerCheck[] {
  const mod = cyclotomicPolynomial(60);
  const digits = DIGITS.black;
  const zero = new Array(mod.length - 1).fill(0);
  const auto: Poly[] = [];
  for (let m = 0; m < 60; m++) {
    let sum = zero.slice();
    for (let n = 0; n < 60; n++) {
      const delta = digits[n] - digits[(n + m) % 60];
      const exp10 = ((delta % 10) + 10) % 10;
      sum = addMod(sum, mono(6 * exp10, mod));
    }
    auto.push(sum);
  }
  const numerical = spectrumOf("black");
  const checks: PowerCheck[] = [];
  for (let k = 0; k < 60; k++) {
    let sum = zero.slice();
    for (let m = 0; m < 60; m++) {
      const exp = ((-k * m) % 60 + 60) % 60;
      sum = addMod(sum, mulMod(auto[m], mono(exp, mod), mod));
    }
    const rest = sum.slice(1).some((v) => v !== 0);
    if (rest) {
      checks.push({
        k,
        exact: Number.NaN,
        numerical: numerical.slots[k].magnitude,
        polynomial: sum,
        law: lawFor(k),
      });
      continue;
    }
    checks.push({
      k,
      exact: sum[0],
      numerical: numerical.slots[k].magnitude,
      polynomial: sum,
      law: lawFor(k),
    });
  }
  return checks;
}

export function lawFor(k: number): number {
  if (k % 5 === 0) return 0;
  if (k % 3 === 0) return 1 / 12;
  return 1 / 6;
}

export function blackLawHoldsExactly(): { ok: boolean; detail: string } {
  const rows = blackExactSpectrum();
  for (const row of rows) {
    const target = row.law === 0 ? 0 : row.law === 1 / 12 ? 25 : 100;
    if (row.exact !== target) {
      return { ok: false, detail: `k=${row.k} exact ${row.exact} expected ${target}` };
    }
  }
  const phi10 = cyclotomicPolynomial(10);
  const phi10ok =
    phi10.length === 5 && phi10[0] === 1 && phi10[1] === -1 && phi10[2] === 1 && phi10[3] === -1 && phi10[4] === 1;
  if (!phi10ok) return { ok: false, detail: `Φ10 = ${phi10.join(",")}` };
  return { ok: true, detail: "Φ10 = x⁴ − x³ + x² − x + 1; |U[k]|² ∈ {0, 25, 100}" };
}

export function polyToString(p: Poly): string {
  return trim(polySub(p, [0])).join(" + ");
}
