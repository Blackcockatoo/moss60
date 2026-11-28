import { cexp, type Complex } from "./complex.ts";
import { DIGITS, MOSS60, type StrandId } from "../moss/strands.ts";

/** Twelve Lucas residues. Digit sum is 60, so they partition the sixty loci. */
export const LUCAS12 = "213471897639";
export const LUCAS_DIGITS: readonly number[] = Object.freeze([...LUCAS12].map((ch) => Number(ch)));

export const N = 60;
export const LOCUS_STEP = (2 * Math.PI) / N;
export const DIGIT_STEP = (2 * Math.PI) / 10;

export type { StrandId };
export { DIGITS, MOSS60 };

/** Digit as a 10th-root phasor. This is not the same object as the locus angle. */
export function digitPhasor(digit: number): Complex {
  return cexp(DIGIT_STEP * digit);
}

export function phasors(id: StrandId): Complex[] {
  return DIGITS[id].map((digit) => digitPhasor(digit));
}

/** Locus angle of seat n. Independent of the digit. */
export function locusAngle(n: number): number {
  return LOCUS_STEP * n;
}

/**
 * Distinct readings of one digit. They are not interchangeable.
 * angular: phase on the 10th-root circle
 * radius: length in units of the construction
 * frequency: turns per cycle
 * amplitude: harmonic weight
 * phase: offset in turns of a tenth
 * selector: discrete index
 * subdivisions: recursive count, zero means "do not subdivide"
 * residue: the digit itself in Z/10Z
 * connectivity: polygon step
 * elevation: height in a 3-space extrusion
 */
export interface DigitReading {
  index: number;
  digit: number;
  angular: number;
  radius: number;
  frequency: number;
  amplitude: number;
  phase: number;
  selector: number;
  subdivisions: number;
  residue: number;
  connectivity: number;
  elevation: number;
}

export function readDigit(digit: number, index: number): DigitReading {
  return {
    index,
    digit,
    angular: DIGIT_STEP * digit,
    radius: digit / 10,
    frequency: digit,
    amplitude: digit / 10,
    phase: DIGIT_STEP * digit,
    selector: digit,
    subdivisions: digit,
    residue: ((digit % 10) + 10) % 10,
    connectivity: digit,
    elevation: digit / 10,
  };
}
