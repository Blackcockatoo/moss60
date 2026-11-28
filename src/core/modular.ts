import { cabs, cconj, cdist, type Complex } from "./complex.ts";
import { DIGITS, type StrandId } from "../moss/strands.ts";
import { digitPhasor, phasors } from "./sequences.ts";

export function mod10(n: number): number {
  return ((n % 10) + 10) % 10;
}

/** d[n+30] ≡ −d[n] (mod 10), including the zero-zero pairs. */
export function halfTurnHolds(digits: readonly number[]): boolean {
  if (digits.length !== 60) return false;
  for (let n = 0; n < 30; n++) {
    if (mod10(digits[n + 30] + digits[n]) !== 0) return false;
  }
  return true;
}

export function conjugateResidual(z: readonly Complex[]): number {
  let worst = 0;
  for (let n = 0; n < 30; n++) {
    worst = Math.max(worst, cdist(z[n + 30], cconj(z[n])));
  }
  return worst;
}

export function fibonacciMod10(count = 60): number[] {
  const out = [0, 1];
  for (let i = 2; i < count; i++) out.push((out[i - 1] + out[i - 2]) % 10);
  return out;
}

export function lucasMod10(count = 12): number[] {
  const out = [2, 1];
  for (let i = 2; i < count; i++) out.push((out[i - 1] + out[i - 2]) % 10);
  return out;
}

export function strandSymmetry(id: StrandId): { pairs: boolean; residual: number } {
  const digits = DIGITS[id];
  const z = digits.map((d) => digitPhasor(d));
  return { pairs: halfTurnHolds(digits), residual: conjugateResidual(z) };
}

export function phasorEnergy(id: StrandId): number {
  return phasors(id).reduce((sum, z) => sum + cabs(z) ** 2, 0);
}
