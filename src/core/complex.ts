/** Float64 complex arithmetic for geometric reconstruction. Exact identities live in cyclotomic.ts. */

export interface Complex {
  re: number;
  im: number;
}

export const C0: Complex = { re: 0, im: 0 };

export function c(re: number, im = 0): Complex {
  return { re, im };
}

export function cadd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function csub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

export function cscale(a: Complex, s: number): Complex {
  return { re: a.re * s, im: a.im * s };
}

export function cmul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}

/** Guarded division. Returns null when the denominator is numerically zero. */
export function cdiv(a: Complex, b: Complex, eps = 1e-12): Complex | null {
  const d = b.re * b.re + b.im * b.im;
  if (d <= eps * eps) return null;
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
}

export function cconj(a: Complex): Complex {
  return { re: a.re, im: -a.im };
}

export function cabs(a: Complex): number {
  return Math.hypot(a.re, a.im);
}

export function carg(a: Complex): number {
  return Math.atan2(a.im, a.re);
}

export function cexp(theta: number): Complex {
  return { re: Math.cos(theta), im: Math.sin(theta) };
}

export function cdist(a: Complex, b: Complex): number {
  return Math.hypot(a.re - b.re, a.im - b.im);
}
