export const MOSS60 = Object.freeze({
  red: "113031491493585389543778774590997079619617525721567332336510",
  blue: "012776329785893036118967145479098334781325217074992143965631",
  black: "011235831459437077415617853819099875279651673033695493257291",
});

export type StrandId = "red" | "blue" | "black";
export const STRAND_IDS: readonly StrandId[] = ["red", "blue", "black"];

function freezeDigits(value: string): readonly number[] {
  return Object.freeze([...value].map((ch) => Number(ch)));
}

export const DIGITS: Readonly<Record<StrandId, readonly number[]>> = Object.freeze({
  red: freezeDigits(MOSS60.red),
  blue: freezeDigits(MOSS60.blue),
  black: freezeDigits(MOSS60.black),
});

Object.freeze(MOSS60);

export interface PairInfo {
  index: number;
  opposite: number;
  a: number;
  b: number;
  sum: number;
  kind: "ten" | "zero" | "other";
}

export function oppositePairs(digits: readonly number[]): PairInfo[] {
  const out: PairInfo[] = [];
  for (let i = 0; i < 30; i++) {
    const a = digits[i] ?? 0;
    const b = digits[i + 30] ?? 0;
    const sum = a + b;
    const kind = a === 0 && b === 0 ? "zero" : sum === 10 ? "ten" : "other";
    out.push({ index: i, opposite: i + 30, a, b, sum, kind });
  }
  return out;
}

export function digitSum(digits: readonly number[]): number {
  return digits.reduce((a, b) => a + b, 0);
}

export function digitalRoot(digits: readonly number[]): number {
  const sum = digitSum(digits);
  if (sum === 0) return 0;
  return 1 + ((sum - 1) % 9);
}

export function frequency(digits: readonly number[]): number[] {
  const bins = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const d of digits) {
    if (d >= 0 && d <= 9) bins[d] += 1;
  }
  return bins;
}

export function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function strandBig(id: StrandId): bigint {
  return BigInt(MOSS60[id]);
}

export interface FactorResult {
  factors: number[];
  cofactor: string;
  complete: boolean;
}

let cachedPrimes: number[] | null = null;

export function primesTo(limit: number): number[] {
  if (limit === 100_000 && cachedPrimes) return cachedPrimes;
  const mark = new Uint8Array(limit + 1);
  const primes: number[] = [];
  for (let i = 2; i <= limit; i++) {
    if (mark[i]) continue;
    primes.push(i);
    if (i <= limit / i) {
      for (let j = i * i; j <= limit; j += i) mark[j] = 1;
    }
  }
  if (limit === 100_000) cachedPrimes = primes;
  return primes;
}

/** Trial division. Stops at `limit`. A remaining cofactor larger than limit² is not claimed prime. */
export function trialFactor(value: string, limit = 100_000): FactorResult {
  let n = BigInt(value);
  const factors: number[] = [];
  if (n < 2n) return { factors, cofactor: n.toString(), complete: true };
  const primes = primesTo(limit);
  let stoppedEarly = false;
  for (const p of primes) {
    const bp = BigInt(p);
    if (bp * bp > n) {
      stoppedEarly = true;
      break;
    }
    while (n % bp === 0n) {
      factors.push(p);
      n /= bp;
    }
  }
  const complete = n === 1n || stoppedEarly;
  return { factors, cofactor: n === 1n ? "1" : n.toString(), complete };
}

export function bestShiftMatch(a: string, b: string): { shift: number; matches: number } {
  let best = { shift: 0, matches: -1 };
  for (let shift = 0; shift < a.length; shift++) {
    let matches = 0;
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[(i + shift) % b.length]) matches += 1;
    }
    if (matches > best.matches) best = { shift, matches };
  }
  return best;
}

export function findPalindromes(value: string, minLen = 4, cap = 16): { start: number; text: string }[] {
  const found: { start: number; text: string }[] = [];
  const seen = new Set<string>();
  const n = value.length;
  for (let len = minLen; len <= 8; len++) {
    for (let i = 0; i + len <= n; i++) {
      const text = value.slice(i, i + len);
      if (text !== [...text].reverse().join("")) continue;
      const key = `${i}:${text}`;
      if (seen.has(key)) continue;
      seen.add(key);
      found.push({ start: i, text });
      if (found.length >= cap) return found;
    }
  }
  return found;
}

export function repeatedRuns(value: string, len = 2): { text: string; count: number }[] {
  const counts = new Map<string, number>();
  for (let i = 0; i + len <= value.length; i++) {
    const text = value.slice(i, i + len);
    counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([text, count]) => ({ text, count }))
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
    .slice(0, 12);
}

const PRIME_DIGITS = new Set([2, 3, 5, 7]);

export function isPrimeDigit(d: number): boolean {
  return PRIME_DIGITS.has(d);
}
