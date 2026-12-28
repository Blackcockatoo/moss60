import { locusAngle } from "@/core/sequences";

export const wrap = (n: number, base: number) => ((n % base) + base) % base;

export function windowAt(digits: string, start: number, direction: number, width: number) {
  return Array.from(
    { length: width },
    (_, j) => digits[wrap(start + direction * j, digits.length)],
  ).join("");
}

export function point(index: number, radius: number) {
  const angle = locusAngle(index) - Math.PI / 2;
  return {
    x: (180 + radius * Math.cos(angle)).toFixed(4),
    y: (180 + radius * Math.sin(angle)).toFixed(4),
  };
}

type Pair = [number, number];
export type Matrix = [Pair, Pair];

export function recurrence(
  base: number,
  seed: Pair,
  multipliers: number[],
  phase: number,
  steps: number,
) {
  let [a, b] = seed.map((v) => wrap(v, base));
  let matrix: Matrix = [
    [1, 0],
    [0, 1],
  ];
  const digits: number[] = [];
  const seen = new Map<string, number>();
  let period: number | null = null;
  for (let i = 0; i <= steps; i++) {
    const index = wrap(phase + i, multipliers.length);
    const key = [index, a, b].join("/");
    const previous = seen.get(key);
    if (previous !== undefined && period === null) period = i - previous;
    if (previous === undefined) seen.set(key, i);
    if (i === steps) break;
    digits.push(a);
    const p = wrap(multipliers[index], base);
    [a, b] = [b, (a + p * b) % base];
    const [[r, s], [t, u]] = matrix;
    matrix = [
      [t, u],
      [(r + p * t) % base, (s + p * u) % base],
    ];
  }
  return { digits, period, end: [a, b], matrix };
}
