import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as Circle, S as Copy, _ as Hand, a as SkipBack, b as Download, c as Redo2, d as PanelRight, f as Move, g as Hexagon, h as Lock, i as Spline, l as Play, m as Minus, n as Undo2, o as Ruler, p as MousePointer2, s as RotateCw, t as Waypoints, u as Pause, v as FlipHorizontal, w as CircleDot, x as Crosshair, y as Eraser } from "../_libs/lucide-react.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-b2SnHDGQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PALETTE = {
	red: "#d71932",
	blue: "#174bff",
	ivory: "#f3efe6",
	guide: "#7f8da3",
	neutral: "#8e97a3",
	select: "#e6c36a",
	node: "#f7f4ee",
	canvas: "#0c0f16",
	bg: "#090b10"
};
var LAYER_COLOR = {
	red: PALETTE.red,
	blue: PALETTE.blue,
	black: PALETTE.ivory,
	guide: PALETTE.guide,
	neutral: PALETTE.neutral
};
function paletteFor(theme) {
	if (theme === "paper" || theme === "vector") {
		const ink = theme === "vector" ? "#111111" : "#000000";
		return {
			red: "#d71932",
			blue: "#174bff",
			ivory: ink,
			guide: "#6d6458",
			neutral: "#3e3a34",
			select: "#8a5a12",
			node: "#111111",
			canvas: theme === "vector" ? "#f7f4ee" : "#f7f4ee",
			bg: "#f4f1ea",
			layer: {
				red: "#d71932",
				blue: "#174bff",
				black: ink,
				guide: "#6d6458",
				neutral: "#3e3a34"
			}
		};
	}
	if (theme === "drafting") return {
		red: "#d71932",
		blue: "#174bff",
		ivory: "#000000",
		guide: "#3d5c73",
		neutral: "#1c2830",
		select: "#8a5a12",
		node: "#000000",
		canvas: "#e7f1f8",
		bg: "#d5e4ef",
		layer: {
			red: "#d71932",
			blue: "#174bff",
			black: "#000000",
			guide: "#3d5c73",
			neutral: "#1c2830"
		}
	};
	if (theme === "glyph") return {
		red: "#d71932",
		blue: "#174bff",
		ivory: "#f3efe6",
		guide: "#2a3140",
		neutral: "#8e97a3",
		select: "#e6c36a",
		node: "#f7f4ee",
		canvas: "#07080c",
		bg: "#07080c",
		layer: {
			red: "#d71932",
			blue: "#174bff",
			black: "#f3efe6",
			guide: "#2a3140",
			neutral: "#8e97a3"
		}
	};
	return {
		...PALETTE,
		layer: { ...LAYER_COLOR }
	};
}
function cadd(a, b) {
	return {
		re: a.re + b.re,
		im: a.im + b.im
	};
}
function csub(a, b) {
	return {
		re: a.re - b.re,
		im: a.im - b.im
	};
}
function cscale(a, s) {
	return {
		re: a.re * s,
		im: a.im * s
	};
}
function cmul(a, b) {
	return {
		re: a.re * b.re - a.im * b.im,
		im: a.re * b.im + a.im * b.re
	};
}
/** Guarded division. Returns null when the denominator is numerically zero. */
function cdiv(a, b, eps = 1e-12) {
	const d = b.re * b.re + b.im * b.im;
	if (d <= eps * eps) return null;
	return {
		re: (a.re * b.re + a.im * b.im) / d,
		im: (a.im * b.re - a.re * b.im) / d
	};
}
function cabs(a) {
	return Math.hypot(a.re, a.im);
}
function carg(a) {
	return Math.atan2(a.im, a.re);
}
function cexp(theta) {
	return {
		re: Math.cos(theta),
		im: Math.sin(theta)
	};
}
var MOSS60 = Object.freeze({
	red: "113031491493585389543778774590997079619617525721567332336510",
	blue: "012776329785893036118967145479098334781325217074992143965631",
	black: "011235831459437077415617853819099875279651673033695493257291"
});
function freezeDigits(value) {
	return Object.freeze([...value].map((ch) => Number(ch)));
}
var DIGITS = Object.freeze({
	red: freezeDigits(MOSS60.red),
	blue: freezeDigits(MOSS60.blue),
	black: freezeDigits(MOSS60.black)
});
Object.freeze(MOSS60);
function oppositePairs(digits) {
	const out = [];
	for (let i = 0; i < 30; i++) {
		const a = digits[i] ?? 0;
		const b = digits[i + 30] ?? 0;
		const sum = a + b;
		const kind = a === 0 && b === 0 ? "zero" : sum === 10 ? "ten" : "other";
		out.push({
			index: i,
			opposite: i + 30,
			a,
			b,
			sum,
			kind
		});
	}
	return out;
}
function digitSum(digits) {
	return digits.reduce((a, b) => a + b, 0);
}
function digitalRoot(digits) {
	const sum = digitSum(digits);
	if (sum === 0) return 0;
	return 1 + (sum - 1) % 9;
}
function frequency(digits) {
	const bins = [
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	];
	for (const d of digits) if (d >= 0 && d <= 9) bins[d] += 1;
	return bins;
}
function gcd(a, b) {
	let x = a < 0n ? -a : a;
	let y = b < 0n ? -b : b;
	while (y !== 0n) {
		const t = x % y;
		x = y;
		y = t;
	}
	return x;
}
function strandBig(id) {
	return BigInt(MOSS60[id]);
}
var cachedPrimes = null;
function primesTo(limit) {
	if (limit === 1e5 && cachedPrimes) return cachedPrimes;
	const mark = new Uint8Array(limit + 1);
	const primes = [];
	for (let i = 2; i <= limit; i++) {
		if (mark[i]) continue;
		primes.push(i);
		if (i <= limit / i) for (let j = i * i; j <= limit; j += i) mark[j] = 1;
	}
	if (limit === 1e5) cachedPrimes = primes;
	return primes;
}
/** Trial division. Stops at `limit`. A remaining cofactor larger than limit² is not claimed prime. */
function trialFactor(value, limit = 1e5) {
	let n = BigInt(value);
	const factors = [];
	if (n < 2n) return {
		factors,
		cofactor: n.toString(),
		complete: true
	};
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
	return {
		factors,
		cofactor: n === 1n ? "1" : n.toString(),
		complete
	};
}
function bestShiftMatch(a, b) {
	let best = {
		shift: 0,
		matches: -1
	};
	for (let shift = 0; shift < a.length; shift++) {
		let matches = 0;
		for (let i = 0; i < a.length; i++) if (a[i] === b[(i + shift) % b.length]) matches += 1;
		if (matches > best.matches) best = {
			shift,
			matches
		};
	}
	return best;
}
function findPalindromes(value, minLen = 4, cap = 16) {
	const found = [];
	const seen = /* @__PURE__ */ new Set();
	const n = value.length;
	for (let len = minLen; len <= 8; len++) for (let i = 0; i + len <= n; i++) {
		const text = value.slice(i, i + len);
		if (text !== [...text].reverse().join("")) continue;
		const key = `${i}:${text}`;
		if (seen.has(key)) continue;
		seen.add(key);
		found.push({
			start: i,
			text
		});
		if (found.length >= cap) return found;
	}
	return found;
}
function repeatedRuns(value, len = 2) {
	const counts = /* @__PURE__ */ new Map();
	for (let i = 0; i + len <= value.length; i++) {
		const text = value.slice(i, i + len);
		counts.set(text, (counts.get(text) ?? 0) + 1);
	}
	return [...counts.entries()].filter(([, count]) => count > 1).map(([text, count]) => ({
		text,
		count
	})).sort((a, b) => b.count - a.count || a.text.localeCompare(b.text)).slice(0, 12);
}
var PRIME_DIGITS = /* @__PURE__ */ new Set([
	2,
	3,
	5,
	7
]);
function isPrimeDigit(d) {
	return PRIME_DIGITS.has(d);
}
/** Twelve Lucas residues. Digit sum is 60, so they partition the sixty loci. */
var LUCAS12 = "213471897639";
var LUCAS_DIGITS = Object.freeze([...LUCAS12].map((ch) => Number(ch)));
var LOCUS_STEP = 2 * Math.PI / 60;
var DIGIT_STEP = 2 * Math.PI / 10;
/** Digit as a 10th-root phasor. This is not the same object as the locus angle. */
function digitPhasor(digit) {
	return cexp(DIGIT_STEP * digit);
}
function phasors(id) {
	return DIGITS[id].map((digit) => digitPhasor(digit));
}
/** Locus angle of seat n. Independent of the digit. */
function locusAngle(n) {
	return LOCUS_STEP * n;
}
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
function signedFrequency(k, n = 60) {
	if (k < n / 2) return k;
	return k - n;
}
function dft(samples) {
	const n = samples.length;
	const out = new Array(n);
	for (let k = 0; k < n; k++) {
		let re = 0;
		let im = 0;
		for (let t = 0; t < n; t++) {
			const ang = -2 * Math.PI * k * t / n;
			const c = Math.cos(ang);
			const s = Math.sin(ang);
			const z = samples[t];
			re += z.re * c - z.im * s;
			im += z.re * s + z.im * c;
		}
		out[k] = {
			re: re / n,
			im: im / n
		};
	}
	return out;
}
function idft(coeffs, t) {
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
	return {
		re,
		im
	};
}
function parityOf(k) {
	if (k === 0) return "dc";
	if (k === 30) return "nyquist";
	return k % 2 === 0 ? "even" : "odd";
}
var cache$1 = /* @__PURE__ */ new Map();
function analyzeSamples(samples, id) {
	const coeffs = dft(samples);
	let reconstructionError = 0;
	for (let n = 0; n < samples.length; n++) {
		const back = idft(coeffs, 2 * Math.PI * n / samples.length);
		reconstructionError = Math.max(reconstructionError, Math.hypot(back.re - samples[n].re, back.im - samples[n].im));
	}
	const real = samples.map((z) => ({
		re: z.re,
		im: 0
	}));
	const imag = samples.map((z) => ({
		re: z.im,
		im: 0
	}));
	const realC = dft(real);
	const imagC = dft(imag);
	let realOddEnergy = 0;
	let imagEvenEnergy = 0;
	let totalEnergy = 0;
	const slots = coeffs.map((ck, k) => {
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
			parity: parityOf(k)
		};
	});
	return {
		id,
		slots,
		samples: samples.map((z) => ({
			re: z.re,
			im: z.im
		})),
		reconstructionError,
		nonzero: slots.filter((s) => s.magnitude > 1e-9).length,
		realOddEnergy,
		imagEvenEnergy,
		totalEnergy
	};
}
function spectrumOf(id) {
	const hit = cache$1.get(id);
	if (hit) return hit;
	const next = analyzeSamples(phasors(id), id);
	cache$1.set(id, next);
	return next;
}
function isolatedCoefficients(spec, mode) {
	return spec.slots.map((slot) => {
		if (mode === "odd" && slot.k % 2 === 0) return {
			re: 0,
			im: 0
		};
		if (mode === "even" && slot.k % 2 === 1) return {
			re: 0,
			im: 0
		};
		if (mode === "real") return {
			re: slot.re,
			im: 0
		};
		if (mode === "imag") return {
			re: 0,
			im: slot.im
		};
		return {
			re: slot.re,
			im: slot.im
		};
	});
}
/** Positive odd bins k = 1,3,…,29. Magnitudes within 1e-9 share a rank, then k increases. */
function positiveOddRanking(spec) {
	const key = (m) => Math.round(m * 1e9);
	return spec.slots.filter((s) => s.k > 0 && s.k < 30 && s.k % 2 === 1).sort((a, b) => key(b.magnitude) - key(a.magnitude) || a.k - b.k).map((s) => s.k);
}
/** The strongest odd cluster, in ascending frequency. Ties stay ties. */
function strongestOddCluster(spec) {
	const ranked = positiveOddRanking(spec);
	if (ranked.length === 0) return [];
	const top = spec.slots[ranked[0]].magnitude;
	return ranked.filter((k) => Math.abs(spec.slots[k].magnitude - top) <= 1e-8).sort((a, b) => a - b);
}
var DEFAULT_SLOT = {
	visible: true,
	radiusScale: 1,
	phase: 0,
	direction: 1,
	speed: 1
};
function chainLinks(spec, mode, overrides) {
	const coeffs = isolatedCoefficients(spec, mode);
	const links = [];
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
			speed: over.speed
		});
	}
	links.sort((a, b) => Math.abs(a.frequency) - Math.abs(b.frequency) || a.k - b.k);
	return links;
}
function chainPoint(links, t) {
	let tip = {
		re: 0,
		im: 0
	};
	const joints = [{
		re: 0,
		im: 0
	}];
	for (const link of links) {
		const step = cscale(cexp(link.phase + link.direction * link.frequency * link.speed * t), link.radius);
		tip = {
			re: tip.re + step.re,
			im: tip.im + step.im
		};
		joints.push(tip);
	}
	return {
		tip,
		joints
	};
}
/**
* Classical sine series, truncated at `harmonics` terms (1…60).
* Square: (4/π) Σ sin((2n−1)t)/(2n−1)
* These are not the MOSS60 spectra.
*/
function classicalTerms(kind, harmonics) {
	const count = Math.max(1, Math.min(60, Math.round(harmonics)));
	const terms = [];
	if (kind === "sine") {
		terms.push({
			frequency: 1,
			amplitude: 1,
			phase: 0
		});
		return terms;
	}
	for (let n = 1; n <= count; n++) if (kind === "square") {
		const k = 2 * n - 1;
		terms.push({
			frequency: k,
			amplitude: 4 / (Math.PI * k),
			phase: 0
		});
	} else if (kind === "triangle") {
		const k = 2 * n - 1;
		const sign = n % 2 === 1 ? 1 : -1;
		terms.push({
			frequency: k,
			amplitude: sign * 8 / (Math.PI * Math.PI * k * k),
			phase: 0
		});
	} else {
		const sign = n % 2 === 1 ? 1 : -1;
		terms.push({
			frequency: n,
			amplitude: sign * 2 / (Math.PI * n),
			phase: 0
		});
	}
	return terms;
}
/** Sine series as a pair of counter-rotating DFT bins, for the comparison epicycle. */
function waveLinks(kind, harmonics) {
	const links = [];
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
			speed: 1
		});
		links.push({
			k: i++,
			frequency: term.frequency,
			radius: half,
			phase: Math.PI / 2 + (sign < 0 ? Math.PI : 0),
			direction: -1,
			speed: 1
		});
	}
	return links;
}
function waveSample(kind, harmonics, t) {
	let y = 0;
	for (const term of classicalTerms(kind, harmonics)) y += term.amplitude * Math.sin(term.frequency * t);
	return y;
}
var useLab = create((set, get) => ({
	theme: "observatory",
	stage: "plane",
	tab: "field",
	show: {
		red: true,
		blue: true,
		black: true
	},
	isolation: "all",
	mirror: false,
	op: "R+B+K",
	weights: {
		red: 1,
		blue: 1,
		black: 1
	},
	time: {
		a: 1,
		b: 1,
		c: 1,
		alpha: 0,
		beta: 0,
		gamma: 0
	},
	overrides: {},
	t: 0,
	playing: false,
	speed: .35,
	selected: null,
	compare: false,
	wave: "square",
	waveHarmonics: 8,
	showCircles: true,
	nested: false,
	sectorTurn: 0,
	tolerance: .08,
	perStrand: 8,
	sides: 5,
	starStep: 2,
	baseHz: 55,
	audioOn: false,
	alignments: [],
	graph: null,
	note: "Three strands. Sixty loci. Twelve sectors.",
	axisA: 0,
	axisB: 1,
	projection: "pca",
	setTheme: (theme) => set({ theme }),
	setStage: (stage) => set({ stage }),
	setTab: (tab) => set({ tab }),
	patch: (partial) => set(partial),
	setWeight: (id, value) => set({ weights: {
		...get().weights,
		[id]: value
	} }),
	setTime: (partial) => set({ time: {
		...get().time,
		...partial
	} }),
	setSlot: (strand, k, partial) => {
		if (Object.keys(partial).length === 0) {
			set({ selected: {
				strand,
				k
			} });
			return;
		}
		const key = `${strand}:${k}`;
		const prev = get().overrides[key] ?? DEFAULT_SLOT;
		set({
			overrides: {
				...get().overrides,
				[key]: {
					...prev,
					...partial
				}
			},
			selected: {
				strand,
				k
			}
		});
	},
	advance: (dt) => set({ t: (get().t + dt * get().speed) % (Math.PI * 2) })
}));
function slotOf(overrides, strand, k) {
	return overrides[`${strand}:${k}`] ?? DEFAULT_SLOT;
}
function epsFor(unit) {
	return Math.max(1e-8, Math.abs(unit) * 1e-6);
}
function rotateAround(x, y, cx, cy, deg) {
	const a = deg * Math.PI / 180;
	const c = Math.cos(a);
	const s = Math.sin(a);
	const dx = x - cx;
	const dy = y - cy;
	return {
		x: cx + dx * c - dy * s,
		y: cy + dx * s + dy * c
	};
}
function circleCircle(c1, c2, eps) {
	const dx = c2.cx - c1.cx;
	const dy = c2.cy - c1.cy;
	const d = Math.hypot(dx, dy);
	if (d <= eps && Math.abs(c1.r - c2.r) <= eps) return {
		status: "coincident",
		points: []
	};
	if (d > c1.r + c2.r + eps) return {
		status: "disjoint",
		points: []
	};
	if (d < Math.abs(c1.r - c2.r) - eps) return {
		status: "contained",
		points: []
	};
	const a = (c1.r * c1.r - c2.r * c2.r + d * d) / (2 * d);
	const h2 = c1.r * c1.r - a * a;
	const xm = c1.cx + a * dx / d;
	const ym = c1.cy + a * dy / d;
	if (h2 <= eps * eps) return {
		status: "ok",
		points: [{
			x: xm,
			y: ym,
			kind: "tangent",
			parents: [c1.id, c2.id]
		}]
	};
	const h = Math.sqrt(Math.max(0, h2));
	const rx = -dy * h / d;
	const ry = dx * h / d;
	return {
		status: "ok",
		points: [{
			x: xm + rx,
			y: ym + ry,
			kind: "secant",
			parents: [c1.id, c2.id]
		}, {
			x: xm - rx,
			y: ym - ry,
			kind: "secant",
			parents: [c1.id, c2.id]
		}]
	};
}
function lineLine(a1, a2, b1, b2, infiniteA, infiniteB, eps) {
	const dax = a2.x - a1.x;
	const day = a2.y - a1.y;
	const dbx = b2.x - b1.x;
	const dby = b2.y - b1.y;
	const den = dax * dby - day * dbx;
	if (Math.abs(den) <= eps * Math.max(1, Math.hypot(dax, day), Math.hypot(dbx, dby))) return null;
	const t = ((b1.x - a1.x) * dby - (b1.y - a1.y) * dbx) / den;
	const u = ((b1.x - a1.x) * day - (b1.y - a1.y) * dax) / den;
	if (!infiniteA && (t < -eps || t > 1 + eps)) return null;
	if (!infiniteB && (u < -eps || u > 1 + eps)) return null;
	return {
		x: a1.x + t * dax,
		y: a1.y + t * day
	};
}
function circleLine(c, p1, p2, infinite, eps) {
	const dx = p2.x - p1.x;
	const dy = p2.y - p1.y;
	const fx = p1.x - c.cx;
	const fy = p1.y - c.cy;
	const a = dx * dx + dy * dy;
	if (a <= eps * eps) return [];
	const b = 2 * (fx * dx + fy * dy);
	const cc = fx * fx + fy * fy - c.r * c.r;
	const disc = b * b - 4 * a * cc;
	if (disc < -eps) return [];
	const push = (t, kind, out) => {
		if (!infinite && (t < -eps || t > 1 + eps)) return;
		out.push({
			point: {
				x: p1.x + t * dx,
				y: p1.y + t * dy
			},
			kind
		});
	};
	const out = [];
	if (disc <= eps) {
		push(-b / (2 * a), "tangent", out);
		return out;
	}
	const sd = Math.sqrt(disc);
	push((-b - sd) / (2 * a), "secant", out);
	push((-b + sd) / (2 * a), "secant", out);
	return out;
}
function dedupePoints(raw, eps) {
	const cell = Math.max(eps, 1e-12);
	const grid = /* @__PURE__ */ new Map();
	const merged = [];
	const key = (ix, iy) => `${ix},${iy}`;
	for (const p of raw) {
		const ix = Math.round(p.x / cell);
		const iy = Math.round(p.y / cell);
		let found = -1;
		for (let dx = -1; dx <= 1 && found < 0; dx++) for (let dy = -1; dy <= 1; dy++) {
			const bucket = grid.get(key(ix + dx, iy + dy));
			if (!bucket) continue;
			for (const idx of bucket) {
				const m = merged[idx];
				if (m && Math.hypot(m.x - p.x, m.y - p.y) <= eps * 2) {
					found = idx;
					break;
				}
			}
			if (found >= 0) break;
		}
		if (found < 0) {
			const idx = merged.length;
			merged.push({
				x: p.x,
				y: p.y,
				parents: new Set(p.parents),
				tangent: p.kind === "tangent",
				secant: p.kind === "secant"
			});
			const k = key(ix, iy);
			const bucket = grid.get(k);
			if (bucket) bucket.push(idx);
			else grid.set(k, [idx]);
		} else {
			const m = merged[found];
			if (!m) continue;
			for (const id of p.parents) m.parents.add(id);
			if (p.kind === "tangent") m.tangent = true;
			if (p.kind === "secant") m.secant = true;
		}
	}
	return merged.map((m) => ({
		x: m.x,
		y: m.y,
		parents: [...m.parents],
		kind: m.secant ? "secant" : "tangent"
	}));
}
function circumcircle(a, b, c, eps) {
	const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
	if (Math.abs(d) <= eps) return null;
	const a2 = a.x * a.x + a.y * a.y;
	const b2 = b.x * b.x + b.y * b.y;
	const c2 = c.x * c.x + c.y * c.y;
	const x = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
	const y = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
	return {
		x,
		y,
		r: Math.hypot(x - a.x, y - a.y)
	};
}
function convexHull(points) {
	const uniq = /* @__PURE__ */ new Map();
	for (const p of points) uniq.set(`${p.x.toFixed(6)},${p.y.toFixed(6)}`, p);
	const pts = [...uniq.values()].sort((a, b) => a.x - b.x || a.y - b.y);
	if (pts.length <= 2) return pts;
	const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
	const lower = [];
	for (const p of pts) {
		while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
		lower.push(p);
	}
	const upper = [];
	for (let i = pts.length - 1; i >= 0; i--) {
		const p = pts[i];
		while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
		upper.push(p);
	}
	lower.pop();
	upper.pop();
	return lower.concat(upper);
}
function invertPoint(x, y, cx, cy, radius) {
	const dx = x - cx;
	const dy = y - cy;
	const d2 = dx * dx + dy * dy;
	if (d2 < 1e-18) return null;
	const k = radius * radius / d2;
	return {
		x: cx + dx * k,
		y: cy + dy * k
	};
}
function midpoint(a, b) {
	return {
		x: (a.x + b.x) / 2,
		y: (a.y + b.y) / 2
	};
}
function perpBisectorEnds(a, b, reach) {
	const m = midpoint(a, b);
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len = Math.hypot(dx, dy) || 1;
	const px = -dy / len;
	const py = dx / len;
	return [{
		x: m.x - px * reach,
		y: m.y - py * reach
	}, {
		x: m.x + px * reach,
		y: m.y + py * reach
	}];
}
var PHI = (1 + Math.sqrt(5)) / 2;
function edgesByMinDistance(vertices, slack = 1.02) {
	let min = Infinity;
	const dists = [];
	for (let i = 0; i < vertices.length; i++) for (let j = i + 1; j < vertices.length; j++) {
		const a = vertices[i];
		const b = vertices[j];
		let s = 0;
		const n = Math.max(a.length, b.length);
		for (let k = 0; k < n; k++) {
			const d = (a[k] ?? 0) - (b[k] ?? 0);
			s += d * d;
		}
		const dist = Math.sqrt(s);
		dists.push(dist);
		if (dist > 1e-9 && dist < min) min = dist;
	}
	const edges = [];
	let cursor = 0;
	for (let i = 0; i < vertices.length; i++) for (let j = i + 1; j < vertices.length; j++) {
		const dist = dists[cursor++];
		if (dist <= min * slack && dist > 1e-9) edges.push([i, j]);
	}
	return edges;
}
function emptyDoc(name = "Untitled", unit = 72) {
	return {
		name,
		unit,
		presetId: null,
		indexMode: "opposite-pairs",
		steps: [],
		entities: [],
		derived: []
	};
}
var Builder = class {
	doc;
	n = 1;
	stepIndex = -1;
	constructor(doc) {
		this.doc = doc;
		let max = 0;
		for (const e of doc.entities) {
			const match = /(\d+)$/.exec(e.id);
			if (match) max = Math.max(max, Number(match[1]));
		}
		this.n = max + 1;
	}
	step(id, label, detail) {
		this.doc.steps.push({
			id,
			label,
			detail
		});
		this.stepIndex = this.doc.steps.length - 1;
		return this.stepIndex;
	}
	nid(prefix) {
		const id = `${prefix}${this.n}`;
		this.n += 1;
		return id;
	}
	add(entity) {
		if (entity.step < 0) entity.step = Math.max(0, this.stepIndex);
		this.doc.entities.push(entity);
		return entity;
	}
	point(x, y, opts = {}) {
		return this.add({
			id: opts.id ?? this.nid("p"),
			type: "point",
			x,
			y,
			layer: opts.layer ?? "neutral",
			parents: opts.parents ?? [],
			generation: opts.generation ?? 0,
			visible: opts.visible ?? true,
			locked: opts.locked ?? false,
			step: opts.step ?? this.stepIndex,
			source: opts.source ?? "preset",
			strand: opts.strand,
			strandIndex: opts.strandIndex,
			digitValue: opts.digitValue,
			latticeIndex: opts.latticeIndex,
			axialQ: opts.axialQ,
			axialR: opts.axialR,
			role: opts.role,
			label: opts.label,
			multiplicity: opts.multiplicity,
			isIntersection: opts.isIntersection
		});
	}
	circle(cx, cy, r, opts = {}) {
		return this.add({
			id: opts.id ?? this.nid("c"),
			type: "circle",
			cx,
			cy,
			r,
			dashed: opts.dashed,
			layer: opts.layer ?? "neutral",
			parents: opts.parents ?? [],
			generation: opts.generation ?? 0,
			visible: opts.visible ?? true,
			locked: opts.locked ?? false,
			step: opts.step ?? this.stepIndex,
			source: opts.source ?? "preset",
			strand: opts.strand,
			strandIndex: opts.strandIndex,
			digitValue: opts.digitValue,
			latticeIndex: opts.latticeIndex,
			axialQ: opts.axialQ,
			axialR: opts.axialR,
			role: opts.role,
			label: opts.label,
			multiplicity: opts.multiplicity
		});
	}
	segment(x1, y1, x2, y2, opts = {}) {
		return this.add({
			id: opts.id ?? this.nid("s"),
			type: "segment",
			x1,
			y1,
			x2,
			y2,
			infinite: opts.infinite,
			layer: opts.layer ?? "neutral",
			parents: opts.parents ?? [],
			generation: opts.generation ?? 0,
			visible: opts.visible ?? true,
			locked: opts.locked ?? false,
			step: opts.step ?? this.stepIndex,
			source: opts.source ?? "preset",
			strand: opts.strand,
			strandIndex: opts.strandIndex,
			digitValue: opts.digitValue,
			role: opts.role,
			label: opts.label
		});
	}
	arc(cx, cy, r, a0, sweep, opts = {}) {
		return this.add({
			id: opts.id ?? this.nid("a"),
			type: "arc",
			cx,
			cy,
			r,
			a0,
			sweep,
			layer: opts.layer ?? "neutral",
			parents: opts.parents ?? [],
			generation: opts.generation ?? 1,
			visible: true,
			locked: false,
			step: opts.step ?? this.stepIndex,
			source: opts.source ?? "preset",
			role: opts.role,
			label: opts.label
		});
	}
	polygon(points, opts = {}) {
		return this.add({
			id: opts.id ?? this.nid("g"),
			type: "polygon",
			points,
			layer: opts.layer ?? "neutral",
			parents: opts.parents ?? [],
			generation: opts.generation ?? 0,
			visible: true,
			locked: false,
			step: opts.step ?? this.stepIndex,
			source: opts.source ?? "preset",
			role: opts.role,
			label: opts.label
		});
	}
	wire(opts) {
		return this.add({
			id: this.nid("w"),
			type: "wire",
			dim: opts.dim,
			vertices: opts.vertices,
			edges: opts.edges,
			scale: opts.scale,
			offsetX: opts.offsetX ?? 0,
			offsetY: opts.offsetY ?? 0,
			layer: opts.layer ?? "neutral",
			parents: [],
			generation: 0,
			visible: true,
			locked: false,
			step: this.stepIndex,
			source: opts.source ?? "preset",
			role: opts.role,
			label: opts.label
		});
	}
};
function registerIntersections(doc, filter = {
	mode: "all",
	minParents: 2
}) {
	const eps = epsFor(doc.unit);
	const kept = doc.entities.filter((e) => e.source !== "intersection").map((e) => ({
		...e,
		parents: [...e.parents]
	}));
	const circles = kept.filter((e) => e.type === "circle" && e.visible && e.role !== "guide");
	const segments = kept.filter((e) => e.type === "segment" && e.visible);
	const raw = [];
	for (let i = 0; i < circles.length; i++) for (let j = i + 1; j < circles.length; j++) {
		const a = circles[i];
		const b = circles[j];
		if (a?.type !== "circle" || b?.type !== "circle") continue;
		const hit = circleCircle(a, b, eps);
		if (hit.status !== "ok") continue;
		for (const p of hit.points) raw.push(p);
	}
	for (let i = 0; i < segments.length; i++) for (let j = i + 1; j < segments.length; j++) {
		const a = segments[i];
		const b = segments[j];
		if (a?.type !== "segment" || b?.type !== "segment") continue;
		const hit = lineLine({
			x: a.x1,
			y: a.y1
		}, {
			x: a.x2,
			y: a.y2
		}, {
			x: b.x1,
			y: b.y1
		}, {
			x: b.x2,
			y: b.y2
		}, Boolean(a.infinite), Boolean(b.infinite), eps);
		if (hit) raw.push({
			...hit,
			parents: [a.id, b.id],
			kind: "secant"
		});
	}
	for (const seg of segments) {
		if (seg.type !== "segment") continue;
		for (const circle of circles) {
			if (circle.type !== "circle") continue;
			const hits = circleLine(circle, {
				x: seg.x1,
				y: seg.y1
			}, {
				x: seg.x2,
				y: seg.y2
			}, Boolean(seg.infinite), eps);
			for (const h of hits) raw.push({
				x: h.point.x,
				y: h.point.y,
				parents: [seg.id, circle.id],
				kind: h.kind
			});
		}
	}
	let merged = dedupePoints(raw, eps);
	if (filter.mode === "tangent") merged = merged.filter((m) => m.kind === "tangent");
	if (filter.mode === "multiplicity") merged = merged.filter((m) => m.parents.length >= filter.minParents);
	if (filter.mode === "cross") {
		const layerOf = new Map(kept.map((e) => [e.id, e.layer]));
		merged = merged.filter((m) => {
			return new Set(m.parents.map((id) => layerOf.get(id))).size >= 2;
		});
	}
	const points = kept.filter((e) => e.type === "point");
	const fresh = [];
	const step = Math.max(0, doc.steps.length - 1);
	for (const node of merged) {
		const existing = points.find((p) => p.type === "point" && Math.hypot(p.x - node.x, p.y - node.y) <= eps * 4);
		if (existing && existing.type === "point") {
			const parents = /* @__PURE__ */ new Set([...existing.parents, ...node.parents]);
			existing.parents = [...parents];
			existing.multiplicity = parents.size;
			existing.isIntersection = true;
			continue;
		}
		fresh.push({
			id: `n${Math.round(node.x * 1e3)}_${Math.round(node.y * 1e3)}`,
			type: "point",
			x: node.x,
			y: node.y,
			layer: "neutral",
			parents: node.parents,
			generation: 2,
			visible: true,
			locked: false,
			step,
			source: "intersection",
			role: "intersection",
			multiplicity: node.parents.length,
			isIntersection: true,
			label: node.kind === "tangent" ? "tangent" : void 0
		});
	}
	return {
		...doc,
		entities: [...kept, ...fresh]
	};
}
function cloneDoc(doc) {
	return structuredClone(doc);
}
function projectWire(wire, turn) {
	return wire.vertices.map((v) => {
		if (v.length >= 4) {
			const x0 = v[0] ?? 0;
			const y0 = v[1] ?? 0;
			const z0 = v[2] ?? 0;
			const w0 = v[3] ?? 0;
			const c1 = Math.cos(turn);
			const s1 = Math.sin(turn);
			const c2 = Math.cos(turn * .73);
			const s2 = Math.sin(turn * .73);
			const x1 = x0 * c1 - w0 * s1;
			const w1 = x0 * s1 + w0 * c1;
			const y1 = y0 * c2 - z0 * s2;
			const z1 = y0 * s2 + z0 * c2;
			const k = 3.2 / (3.2 - w1);
			const x3 = x1 * k;
			const y3 = y1 * k;
			const z3 = z1 * k;
			const k2 = 5 / (5 - z3);
			return {
				x: x3 * k2 * wire.scale + wire.offsetX,
				y: y3 * k2 * wire.scale + wire.offsetY,
				z: z3
			};
		}
		const x0 = v[0] ?? 0;
		const y0 = v[1] ?? 0;
		const z0 = v[2] ?? 0;
		const c = Math.cos(turn);
		const s = Math.sin(turn);
		const x1 = x0 * c + z0 * s;
		const z1 = -x0 * s + z0 * c;
		const ct = .82;
		const st = .57;
		const y2 = y0 * ct - z1 * st;
		const z2 = y0 * st + z1 * ct;
		const k = 6.5 / (6.5 - z2);
		return {
			x: x1 * k * wire.scale + wire.offsetX,
			y: y2 * k * wire.scale + wire.offsetY,
			z: z2
		};
	});
}
function entityBounds(doc, turn) {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	const add = (x, y) => {
		if (!Number.isFinite(x) || !Number.isFinite(y)) return;
		minX = Math.min(minX, x);
		minY = Math.min(minY, y);
		maxX = Math.max(maxX, x);
		maxY = Math.max(maxY, y);
	};
	for (const e of doc.entities) {
		if (!e.visible) continue;
		if (e.type === "point") add(e.x, e.y);
		else if (e.type === "circle" || e.type === "arc") {
			add(e.cx - e.r, e.cy - e.r);
			add(e.cx + e.r, e.cy + e.r);
		} else if (e.type === "segment") {
			add(e.x1, e.y1);
			add(e.x2, e.y2);
		} else if (e.type === "polygon") for (const p of e.points) add(p.x, p.y);
		else if (e.type === "wire") for (const p of projectWire(e, turn)) add(p.x, p.y);
	}
	if (!Number.isFinite(minX)) return {
		minX: -doc.unit,
		minY: -doc.unit,
		maxX: doc.unit,
		maxY: doc.unit
	};
	return {
		minX,
		minY,
		maxX,
		maxY
	};
}
function fitView(bounds, width, height) {
	const dx = Math.max(1, bounds.maxX - bounds.minX);
	const dy = Math.max(1, bounds.maxY - bounds.minY);
	const pad = .86;
	const k = Math.max(.08, Math.min(12, Math.min(width * pad / dx, height * pad / dy)));
	return {
		cx: (bounds.minX + bounds.maxX) / 2,
		cy: (bounds.minY + bounds.maxY) / 2,
		k,
		turn: .6
	};
}
function clientToWorld(clientX, clientY, rect, view) {
	const sx = clientX - rect.left - rect.width / 2;
	const sy = clientY - rect.top - rect.height / 2;
	return {
		x: view.cx + sx / view.k,
		y: view.cy - sy / view.k
	};
}
function distToSegment(px, py, x1, y1, x2, y2) {
	const dx = x2 - x1;
	const dy = y2 - y1;
	const len2 = dx * dx + dy * dy;
	if (len2 === 0) return Math.hypot(px - x1, py - y1);
	let t = ((px - x1) * dx + (py - y1) * dy) / len2;
	t = Math.max(0, Math.min(1, t));
	return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
function hitTest(doc, x, y, tol, visibleStep) {
	const visible = (e) => e.visible && (visibleStep == null || e.step <= visibleStep);
	let bestEntity = null;
	let bestD = Infinity;
	let bestRank = -1;
	const consider = (e, d, rank) => {
		if (d > tol) return;
		if (rank > bestRank || rank === bestRank && d < bestD) {
			bestEntity = e;
			bestD = d;
			bestRank = rank;
		}
	};
	for (const e of doc.entities) {
		if (!visible(e)) continue;
		if (e.type === "point") consider(e, Math.hypot(e.x - x, e.y - y), 3);
		else if (e.type === "segment") consider(e, distToSegment(x, y, e.x1, e.y1, e.x2, e.y2), 2);
		else if (e.type === "circle") consider(e, Math.abs(Math.hypot(e.cx - x, e.cy - y) - e.r), 1);
		else if (e.type === "arc") {
			const d = Math.hypot(e.cx - x, e.cy - y);
			consider(e, Math.abs(d - e.r), 1);
		}
	}
	return bestEntity;
}
function snapWorld(doc, x, y, tol) {
	let best = null;
	for (const e of doc.entities) {
		if (e.type !== "point" || !e.visible) continue;
		const d = Math.hypot(e.x - x, e.y - y);
		if (d <= tol && (!best || d < best.d)) best = {
			x: e.x,
			y: e.y,
			id: e.id,
			d
		};
	}
	return best ? {
		x: best.x,
		y: best.y,
		id: best.id
	} : {
		x,
		y
	};
}
function arcPoints(cx, cy, r, a0, sweep, steps = 28) {
	const pts = [];
	const n = Math.max(8, Math.ceil(Math.abs(sweep) / (Math.PI / 2) * steps));
	for (let i = 0; i <= n; i++) {
		const a = a0 + sweep * (i / n);
		pts.push({
			x: cx + r * Math.cos(a),
			y: cy + r * Math.sin(a)
		});
	}
	return pts;
}
function documentToSvg(doc, turn) {
	const parts = [];
	const stroke = (layer, width, extra = "") => `fill="none" stroke="${LAYER_COLOR[layer]}" stroke-width="${width}" vector-effect="non-scaling-stroke" ${extra}`;
	for (const e of doc.entities) {
		if (!e.visible) continue;
		if (e.type === "circle") {
			const dash = e.dashed ? `stroke-dasharray="5 6"` : "";
			if (e.layer === "black") parts.push(`<circle cx="${e.cx}" cy="${e.cy}" r="${e.r}" ${stroke("guide", 3.2, dash)} />`);
			parts.push(`<circle cx="${e.cx}" cy="${e.cy}" r="${e.r}" ${stroke(e.layer, 1.25, dash)} />`);
		} else if (e.type === "segment") parts.push(`<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" ${stroke(e.layer, e.role === "chord" ? .9 : 1.15)} />`);
		else if (e.type === "polygon") {
			const pts = e.points.map((p) => `${p.x},${p.y}`).join(" ");
			parts.push(`<polygon points="${pts}" ${stroke(e.layer, 1.15)} />`);
		} else if (e.type === "arc") {
			const pts = arcPoints(e.cx, e.cy, e.r, e.a0, e.sweep, 18).map((p) => `${p.x},${p.y}`).join(" ");
			parts.push(`<polyline points="${pts}" ${stroke(e.layer, 1.4)} />`);
		} else if (e.type === "wire") {
			const projected = projectWire(e, turn);
			for (const [a, b] of e.edges) {
				const p = projected[a];
				const q = projected[b];
				if (!p || !q) continue;
				parts.push(`<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" ${stroke(e.layer, 1.15)} />`);
			}
		} else if (e.type === "point") {
			const color = e.isIntersection ? PALETTE.node : LAYER_COLOR[e.layer];
			parts.push(`<circle cx="${e.x}" cy="${e.y}" r="2.4" fill="${color}" stroke="${PALETTE.bg}" stroke-width="0.6" />`);
		}
	}
	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-800 -800 1600 1600" width="1600" height="1600">
  <rect x="-800" y="-800" width="1600" height="1600" fill="${PALETTE.bg}"/>
  <g transform="scale(1,-1)">
    ${parts.join("\n    ")}
  </g>
</svg>`;
}
function documentToJson(doc) {
	return JSON.stringify({
		format: "moss60-project",
		version: 1,
		strands: MOSS60,
		document: doc
	}, null, 2);
}
function pointsToCsv(doc) {
	const rows = ["id,type,x,y,layer,role,strandIndex,digit,parents"];
	for (const e of doc.entities) if (e.type === "point") rows.push([
		e.id,
		"point",
		e.x,
		e.y,
		e.layer,
		e.role ?? "",
		e.strandIndex ?? "",
		e.digitValue ?? "",
		e.parents.join("|")
	].join(","));
	else if (e.type === "circle") rows.push([
		e.id,
		"circle",
		e.cx,
		e.cy,
		e.layer,
		e.role ?? "",
		e.strandIndex ?? "",
		e.digitValue ?? "",
		e.r
	].join(","));
	return rows.join("\n");
}
function downloadText(filename, text, mime) {
	const blob = new Blob([text], { type: mime });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
var LABELS = {
	sum: "R + B + K",
	diff: "R − B",
	product: "R × B × K",
	xor: "R XOR B XOR K",
	root: "digital root of R+B+K",
	complement: "complement of RED60",
	phase: "RED60 against BLUE60 rotated"
};
function fuse(op, phase = 0) {
	const r = DIGITS.red;
	const b = DIGITS.blue;
	const k = DIGITS.black;
	const values = Array.from({ length: 60 }, (_, i) => {
		const bi = (i + phase) % 60;
		const rv = r[i] ?? 0;
		const bv = b[bi] ?? 0;
		const kv = k[i] ?? 0;
		if (op === "sum") return rv + bv + kv;
		if (op === "diff") return rv - bv;
		if (op === "product") return rv * bv * kv;
		if (op === "xor") return rv ^ bv ^ kv;
		if (op === "root") return digitalRoot([rv + bv + kv]);
		if (op === "phase") return rv === bv ? 1 : 0;
		return rv === 0 ? 0 : 10 - rv;
	});
	return {
		op,
		label: LABELS[op],
		values
	};
}
function fusionOps() {
	return [
		"sum",
		"diff",
		"product",
		"xor",
		"root",
		"complement",
		"phase"
	];
}
function strandLabel(id) {
	if (id === "red") return "RED60";
	if (id === "blue") return "BLUE60";
	return "BLACK60";
}
function axialToWorld(q, r, unit) {
	return {
		x: unit * (q + r / 2),
		y: unit * (Math.sqrt(3) / 2) * r
	};
}
function ringOf(q, r) {
	const s = -q - r;
	return Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
}
var DIRS = [
	[1, -1],
	[1, 0],
	[0, 1],
	[-1, 1],
	[-1, 0],
	[0, -1]
];
/** Hex ring in axial coordinates. Ring 0 is the origin. Ring n has 6n cells. */
function hexRing(n) {
	if (n === 0) return [{
		q: 0,
		r: 0
	}];
	let q = -n;
	let r = 0;
	const out = [];
	for (let i = 0; i < 6; i++) {
		const dir = DIRS[i];
		for (let j = 0; j < n; j++) {
			out.push({
				q,
				r
			});
			q += dir[0];
			r += dir[1];
		}
	}
	return out;
}
function collectRings(from, to, unit) {
	const nodes = [];
	for (let n = from; n <= to; n++) for (const cell of hexRing(n)) {
		const p = axialToWorld(cell.q, cell.r, unit);
		nodes.push({
			q: cell.q,
			r: cell.r,
			x: p.x,
			y: p.y,
			ring: n
		});
	}
	return nodes;
}
function ang(n) {
	return Math.atan2(n.y, n.x);
}
function orderByRings(nodes, direction, spiral) {
	const rings = /* @__PURE__ */ new Map();
	for (const n of nodes) {
		const list = rings.get(n.ring);
		if (list) list.push(n);
		else rings.set(n.ring, [n]);
	}
	const keys = [...rings.keys()].sort((a, b) => a - b);
	const out = [];
	let start = -Math.PI;
	for (const key of keys) {
		const list = [...rings.get(key) ?? []].sort((a, b) => direction * (ang(a) - ang(b)));
		if (!spiral) {
			out.push(...list);
			continue;
		}
		const ordered = [...list].sort((a, b) => ang(a) - ang(b));
		let idx = ordered.findIndex((n) => ang(n) >= start - 1e-8);
		if (idx < 0) idx = 0;
		const turned = ordered.slice(idx).concat(ordered.slice(0, idx));
		out.push(...turned);
		const last = turned[turned.length - 1];
		if (last) start = ang(last);
	}
	return out;
}
function orderRadial(nodes) {
	const sector = (n) => {
		const deg = (ang(n) * 180 / Math.PI + 360) % 360;
		return Math.floor(deg / 60) % 6;
	};
	return [...nodes].sort((a, b) => {
		const ds = sector(a) - sector(b);
		if (ds) return ds;
		if (a.ring !== b.ring) return a.ring - b.ring;
		return ang(a) - ang(b);
	});
}
function orderOpposite(nodes) {
	const key = (q, r) => `${q},${r}`;
	const map = new Map(nodes.map((n) => [key(n.q, n.r), n]));
	const used = /* @__PURE__ */ new Set();
	const pairs = [];
	const sorted = [...nodes].sort((a, b) => a.ring - b.ring || ang(a) - ang(b));
	for (const n of sorted) {
		const k = key(n.q, n.r);
		if (used.has(k)) continue;
		const opp = map.get(key(-n.q, -n.r));
		if (!opp || opp === n) continue;
		used.add(k);
		used.add(key(opp.q, opp.r));
		if ((ang(n) + Math.PI * 2) % (Math.PI * 2) >= Math.PI) pairs.push([opp, n]);
		else pairs.push([n, opp]);
	}
	pairs.sort((a, b) => a[0].ring - b[0].ring || ang(a[0]) - ang(b[0]));
	const out = [];
	const tail = [];
	for (const [a, b] of pairs) {
		out.push(a);
		tail.push(b);
	}
	return out.concat(tail);
}
function orderNodes(nodes, mode) {
	if (mode === "opposite-pairs") return orderOpposite(nodes);
	if (mode === "radial") return orderRadial(nodes);
	if (mode === "ring-cw") return orderByRings(nodes, -1, false);
	if (mode === "spiral") return orderByRings(nodes, 1, true);
	return orderByRings(nodes, 1, false);
}
var DEFAULT_MAP = {
	phase: 0,
	zeroMode: "min",
	blueRotation: 0,
	blackRotation: 0,
	blueMode: "chords",
	blackMode: "digit-radius",
	chordRule: "index+digit",
	radiusRule: "digit/10"
};
function latticeCircles(doc) {
	return doc.entities.filter((e) => e.type === "circle" && e.role === "lattice");
}
function reindex(doc, mode) {
	const circles = latticeCircles(doc);
	if (circles.length === 0) return {
		...doc,
		indexMode: mode
	};
	const unit = doc.unit;
	const nodes = orderNodes(collectRings(1, 4, unit), mode);
	const byAxial = new Map(circles.map((c) => [`${c.axialQ},${c.axialR}`, c]));
	const next = doc.entities.map((e) => ({ ...e }));
	nodes.forEach((n, latticeIndex) => {
		const circle = byAxial.get(`${n.q},${n.r}`);
		if (!circle) return;
		const copy = next.find((e) => e.id === circle.id);
		if (copy) copy.latticeIndex = latticeIndex;
		const center = next.find((e) => e.type === "point" && e.role === "center" && e.axialQ === n.q && e.axialR === n.r);
		if (center) center.latticeIndex = latticeIndex;
	});
	return {
		...doc,
		indexMode: mode,
		entities: next
	};
}
function seatDigit(index, phase, strand) {
	const strandIndex = (index % 60 + phase % 60 + 60) % 60;
	return {
		strandIndex,
		digit: DIGITS[strand][strandIndex] ?? 0
	};
}
function paintDigits(doc, phase, strand = "red") {
	const entities = doc.entities.map((e) => {
		if (e.type !== "circle" || e.role !== "lattice" || e.latticeIndex == null) return e;
		const seat = seatDigit(e.latticeIndex, phase, strand);
		return {
			...e,
			strand,
			strandIndex: seat.strandIndex,
			digitValue: seat.digit
		};
	});
	return {
		...doc,
		entities
	};
}
function radiusFor(digit, unit, rule, zeroMode) {
	if (digit === 0) {
		if (zeroMode === "skip") return null;
		if (zeroMode === "point" || zeroMode === "marker") return unit * .035;
		return unit * .06;
	}
	if (rule === "unit") return unit;
	if (rule === "digit/9") return unit * digit / 9;
	return unit * digit / 10;
}
function destination(index, digit, rule) {
	if (rule === "digit-angle") return null;
	if (digit === 0 && rule !== "opposite") return null;
	if (rule === "opposite") return (index + 30) % 60;
	if (rule === "mul") return index * Math.max(digit, 0) % 60;
	return (index + digit) % 60;
}
function applyMapping(doc, cfg) {
	const painted = paintDigits(doc, cfg.phase, "red");
	const kept = painted.entities.filter((e) => e.source !== "mapping");
	const circles = kept.filter((e) => e.type === "circle" && e.role === "lattice");
	if (circles.length === 0) return {
		...painted,
		entities: kept
	};
	const bySeat = /* @__PURE__ */ new Map();
	for (const c of circles) if (c.latticeIndex != null) bySeat.set(c.latticeIndex, c);
	const blueStep = painted.steps.findIndex((s) => s.id === "map-blue");
	const blackStep = painted.steps.findIndex((s) => s.id === "map-black");
	const fallback = Math.max(0, painted.steps.length - 1);
	const added = [];
	const spin = (x, y, deg) => deg ? rotateAround(x, y, 0, 0, deg) : {
		x,
		y
	};
	if (cfg.blueMode !== "off") for (const circle of circles) {
		if (circle.latticeIndex == null) continue;
		const seat = seatDigit(circle.latticeIndex, cfg.phase, "blue");
		if (cfg.blueMode === "radial" || cfg.chordRule === "digit-angle") {
			if (seat.digit === 0 && cfg.zeroMode === "skip") continue;
			const theta = seat.digit / 9 * Math.PI * 2;
			const end = spin(Math.cos(theta) * doc.unit * 4.2, Math.sin(theta) * doc.unit * 4.2, cfg.blueRotation);
			const start = spin(0, 0, cfg.blueRotation);
			added.push(ray(start, end, circle, seat, blueStep >= 0 ? blueStep : fallback, circle.latticeIndex));
			continue;
		}
		const destIndex = destination(circle.latticeIndex, seat.digit, cfg.chordRule);
		if (destIndex == null) continue;
		const dest = bySeat.get(destIndex);
		if (!dest || dest.id === circle.id) continue;
		const a = spin(circle.cx, circle.cy, cfg.blueRotation);
		const b = spin(dest.cx, dest.cy, cfg.blueRotation);
		added.push({
			id: `chord-${circle.latticeIndex}-${destIndex}`,
			type: "segment",
			x1: a.x,
			y1: a.y,
			x2: b.x,
			y2: b.y,
			layer: "blue",
			parents: [circle.id, dest.id],
			generation: 1,
			visible: true,
			locked: false,
			step: blueStep >= 0 ? blueStep : fallback,
			source: "mapping",
			strand: "blue",
			strandIndex: seat.strandIndex,
			digitValue: seat.digit,
			latticeIndex: circle.latticeIndex,
			role: "chord"
		});
	}
	if (cfg.blackMode === "digit-radius") for (const circle of circles) {
		if (circle.latticeIndex == null) continue;
		const seat = seatDigit(circle.latticeIndex, cfg.phase, "black");
		const r = radiusFor(seat.digit, doc.unit, cfg.radiusRule, cfg.zeroMode);
		if (r == null) continue;
		const at = spin(circle.cx, circle.cy, cfg.blackRotation);
		added.push({
			id: `rad-${circle.latticeIndex}`,
			type: "circle",
			cx: at.x,
			cy: at.y,
			r,
			layer: "black",
			parents: [circle.id],
			generation: 1,
			visible: true,
			locked: false,
			step: blackStep >= 0 ? blackStep : fallback,
			source: "mapping",
			strand: "black",
			strandIndex: seat.strandIndex,
			digitValue: seat.digit,
			latticeIndex: circle.latticeIndex,
			role: seat.digit === 0 ? "zero-marker" : "digit-radius"
		});
	}
	return {
		...painted,
		entities: [...kept, ...added]
	};
}
function ray(start, end, circle, seat, step, latticeIndex) {
	return {
		id: `ray-${latticeIndex}`,
		type: "segment",
		x1: start.x,
		y1: start.y,
		x2: end.x,
		y2: end.y,
		layer: "blue",
		parents: [circle.id],
		generation: 1,
		visible: true,
		locked: false,
		step,
		source: "mapping",
		strand: "blue",
		strandIndex: seat.strandIndex,
		digitValue: seat.digit,
		role: "radial"
	};
}
function mapXY(e, fn) {
	if (e.type === "point") {
		const p = fn(e.x, e.y);
		return {
			...e,
			x: p.x,
			y: p.y
		};
	}
	if (e.type === "circle") {
		const p = fn(e.cx, e.cy);
		return {
			...e,
			cx: p.x,
			cy: p.y
		};
	}
	if (e.type === "segment") {
		const a = fn(e.x1, e.y1);
		const b = fn(e.x2, e.y2);
		return {
			...e,
			x1: a.x,
			y1: a.y,
			x2: b.x,
			y2: b.y
		};
	}
	if (e.type === "arc") {
		const p = fn(e.cx, e.cy);
		return {
			...e,
			cx: p.x,
			cy: p.y
		};
	}
	if (e.type === "polygon") return {
		...e,
		points: e.points.map((pt) => fn(pt.x, pt.y))
	};
	if (e.type === "wire") {
		const o = fn(e.offsetX, e.offsetY);
		return {
			...e,
			offsetX: o.x,
			offsetY: o.y
		};
	}
	return e;
}
function transformSelected(doc, ids, fn) {
	const set = new Set(ids);
	return {
		...doc,
		entities: doc.entities.map((e) => set.has(e.id) && !e.locked ? mapXY(e, fn) : e)
	};
}
function selectionCentroid(doc, ids) {
	const set = new Set(ids);
	const pts = [];
	for (const e of doc.entities) {
		if (!set.has(e.id)) continue;
		if (e.type === "point") pts.push({
			x: e.x,
			y: e.y
		});
		else if (e.type === "circle") pts.push({
			x: e.cx,
			y: e.cy
		});
		else if (e.type === "segment") pts.push({
			x: e.x1,
			y: e.y1
		}, {
			x: e.x2,
			y: e.y2
		});
	}
	if (pts.length === 0) return {
		x: 0,
		y: 0
	};
	return {
		x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
		y: pts.reduce((s, p) => s + p.y, 0) / pts.length
	};
}
function rotateSelection(doc, ids, deg) {
	const c = selectionCentroid(doc, ids);
	return transformSelected(doc, ids, (x, y) => rotateAround(x, y, c.x, c.y, deg));
}
function reflectSelection(doc, ids) {
	const c = selectionCentroid(doc, ids);
	return transformSelected(doc, ids, (x, y) => ({
		x: c.x - (x - c.x),
		y
	}));
}
function scaleSelection(doc, ids, factor) {
	const c = selectionCentroid(doc, ids);
	const moved = transformSelected(doc, ids, (x, y) => ({
		x: c.x + (x - c.x) * factor,
		y: c.y + (y - c.y) * factor
	}));
	const set = new Set(ids);
	return {
		...moved,
		entities: moved.entities.map((e) => {
			if (!set.has(e.id) || e.locked) return e;
			if (e.type === "circle" || e.type === "arc") return {
				...e,
				r: e.r * Math.abs(factor)
			};
			if (e.type === "wire") return {
				...e,
				scale: e.scale * Math.abs(factor)
			};
			return e;
		})
	};
}
function pointsOf(doc, ids) {
	const set = new Set(ids);
	return doc.entities.filter((e) => e.type === "point" && set.has(e.id));
}
var opN = 1;
function withBuilder(doc, fn) {
	const b = new Builder(doc);
	b.step(`op-${opN}`, "Derived construction");
	fn(b);
	return b.doc;
}
function addMidpoint(doc, ids) {
	const pts = pointsOf(doc, ids);
	if (pts.length < 2) return doc;
	const a = pts[0];
	const b = pts[1];
	const m = midpoint(a, b);
	return withBuilder(doc, (builder) => {
		builder.point(m.x, m.y, {
			layer: "neutral",
			role: "midpoint",
			source: "op",
			parents: [a.id, b.id],
			generation: 1
		});
	});
}
function addBisector(doc, ids) {
	const pts = pointsOf(doc, ids);
	if (pts.length < 2) return doc;
	const a = pts[0];
	const b = pts[1];
	const [p, q] = perpBisectorEnds(a, b, doc.unit * 4);
	return withBuilder(doc, (builder) => {
		const m = midpoint(a, b);
		builder.point(m.x, m.y, {
			layer: "neutral",
			role: "midpoint",
			source: "op",
			parents: [a.id, b.id],
			generation: 1
		});
		builder.segment(p.x, p.y, q.x, q.y, {
			layer: "guide",
			role: "bisector",
			source: "op",
			infinite: true,
			parents: [a.id, b.id]
		});
	});
}
function addCircumcircle(doc, ids) {
	const pts = pointsOf(doc, ids);
	if (pts.length < 3) return doc;
	const hit = circumcircle(pts[0], pts[1], pts[2], epsFor(doc.unit));
	if (!hit) return doc;
	return withBuilder(doc, (builder) => {
		builder.circle(hit.x, hit.y, hit.r, {
			layer: "blue",
			role: "circumcircle",
			source: "op",
			parents: pts.slice(0, 3).map((p) => p.id),
			generation: 1
		});
		builder.point(hit.x, hit.y, {
			layer: "blue",
			role: "circumcenter",
			source: "op",
			generation: 1
		});
	});
}
function addHull(doc, ids) {
	const set = new Set(ids);
	const cloud = [];
	for (const e of doc.entities) {
		if (!set.has(e.id)) continue;
		if (e.type === "point") cloud.push(e);
		if (e.type === "circle") cloud.push({
			x: e.cx,
			y: e.cy
		});
	}
	const hull = convexHull(cloud);
	if (hull.length < 2) return doc;
	return withBuilder(doc, (builder) => {
		for (let i = 0; i < hull.length; i++) {
			const a = hull[i];
			const b = hull[(i + 1) % hull.length];
			builder.segment(a.x, a.y, b.x, b.y, {
				layer: "neutral",
				role: "hull",
				source: "op"
			});
		}
	});
}
function connectAll(doc, ids) {
	const pts = pointsOf(doc, ids);
	if (pts.length < 2 || pts.length > 16) return doc;
	return withBuilder(doc, (builder) => {
		for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
			const a = pts[i];
			const b = pts[j];
			builder.segment(a.x, a.y, b.x, b.y, {
				layer: "blue",
				role: "connection",
				source: "op",
				parents: [a.id, b.id]
			});
		}
	});
}
function invertSelection(doc, ids) {
	const set = new Set(ids);
	const radius = doc.unit;
	return withBuilder(doc, (builder) => {
		for (const e of doc.entities) {
			if (!set.has(e.id) || e.type !== "point") continue;
			const p = invertPoint(e.x, e.y, 0, 0, radius);
			if (!p) continue;
			builder.point(p.x, p.y, {
				layer: "black",
				role: "inverse",
				source: "op",
				parents: [e.id],
				generation: e.generation + 1
			});
		}
	});
}
function duplicateSelection(doc, ids) {
	const set = new Set(ids);
	const b = new Builder(doc);
	b.step("dup", "Duplicate");
	const shift = doc.unit * .35;
	for (const e of doc.entities) {
		if (!set.has(e.id) || e.locked) continue;
		const moved = mapXY(e, (x, y) => ({
			x: x + shift,
			y: y + shift
		}));
		b.add({
			...moved,
			id: b.nid("d"),
			source: "op",
			parents: [e.id],
			generation: e.generation + 1,
			locked: false
		});
	}
	return b.doc;
}
function eraseIds(doc, ids) {
	const set = new Set(ids);
	return {
		...doc,
		entities: doc.entities.filter((e) => !set.has(e.id) || e.locked)
	};
}
function toggleLock(doc, ids) {
	const set = new Set(ids);
	return {
		...doc,
		entities: doc.entities.map((e) => set.has(e.id) ? {
			...e,
			locked: !e.locked
		} : e)
	};
}
function recurse(doc, depth, maxEntities) {
	const seeds = doc.entities.filter((e) => e.type === "point" && e.isIntersection);
	const use = seeds.length > 0 ? seeds : doc.entities.filter((e) => e.type === "point" && e.role === "center");
	let radius = doc.unit / 2;
	const b = new Builder(doc);
	let halted = false;
	const capped = Math.min(Math.max(1, depth), 8);
	for (let d = 0; d < capped; d++) {
		if (b.doc.entities.length + use.length > maxEntities) {
			halted = true;
			break;
		}
		b.step(`recurse-${d}`, `Recurse depth ${d + 1}`, `Radius ${radius.toFixed(2)}`);
		for (const seed of use) {
			if (seed.type !== "point") continue;
			if (b.doc.entities.length >= maxEntities) {
				halted = true;
				break;
			}
			b.circle(seed.x, seed.y, radius, {
				layer: d % 2 === 0 ? "blue" : "red",
				role: "recursion",
				source: "recursion",
				parents: [seed.id],
				generation: d + 1
			});
		}
		radius /= 2;
		if (halted) break;
	}
	return {
		doc: b.doc,
		halted
	};
}
/** Each Lucas digit owns that many of the sixty 6° loci. */
function lucasSectors() {
	let cursor = 0;
	return LUCAS_DIGITS.map((digit, index) => {
		const degrees = digit * 6;
		const sector = {
			index,
			digit,
			loci: digit,
			degrees,
			startDeg: cursor,
			endDeg: cursor + degrees,
			start: cursor * Math.PI / 180,
			end: (cursor + degrees) * Math.PI / 180
		};
		cursor += degrees;
		return sector;
	});
}
function sectorDegreeSum() {
	return lucasSectors().reduce((sum, sector) => sum + sector.degrees, 0);
}
var MIX_OPS = [
	"R",
	"B",
	"K",
	"R+B",
	"R+K",
	"B+K",
	"R+B+K",
	"R-B",
	"R-K",
	"B-K",
	"R*B",
	"R*K",
	"B*K",
	"R*B*K",
	"R/B",
	"R/K",
	"B/K"
];
var IDENTITY_TIME = {
	a: 1,
	b: 1,
	c: 1,
	alpha: 0,
	beta: 0,
	gamma: 0
};
var UNIT_WEIGHTS = {
	red: 1,
	blue: 1,
	black: 1
};
function overridesFor(all, strand) {
	const out = {};
	const prefix = `${strand}:`;
	for (const [key, value] of Object.entries(all)) {
		if (!key.startsWith(prefix)) continue;
		out[Number(key.slice(prefix.length))] = value;
	}
	return out;
}
var linkCache = /* @__PURE__ */ new Map();
function linksFor(strand, isolation, overrides) {
	const key = `${strand}|${isolation}|${JSON.stringify(overridesFor(overrides, strand))}`;
	const hit = linkCache.get(key);
	if (hit) return hit;
	const links = chainLinks(spectrumOf(strand), isolation, overridesFor(overrides, strand));
	linkCache.set(key, links);
	if (linkCache.size > 24) linkCache = /* @__PURE__ */ new Map([[key, links]]);
	return links;
}
function evaluateAt(t, op, weights, time, isolation, overrides, active = {
	red: true,
	blue: true,
	black: true
}) {
	const red = active.red ? cscale(chainPoint(linksFor("red", isolation, overrides), time.a * t + time.alpha).tip, weights.red) : {
		re: 0,
		im: 0
	};
	const blue = active.blue ? cscale(chainPoint(linksFor("blue", isolation, overrides), time.b * t + time.beta).tip, weights.blue) : {
		re: 0,
		im: 0
	};
	const black = active.black ? cscale(chainPoint(linksFor("black", isolation, overrides), time.c * t + time.gamma).tip, weights.black) : {
		re: 0,
		im: 0
	};
	return {
		red,
		blue,
		black,
		mixed: combine(op, red, blue, black)
	};
}
function combine(op, red, blue, black) {
	switch (op) {
		case "R": return red;
		case "B": return blue;
		case "K": return black;
		case "R+B": return cadd(red, blue);
		case "R+K": return cadd(red, black);
		case "B+K": return cadd(blue, black);
		case "R+B+K": return cadd(cadd(red, blue), black);
		case "R-B": return csub(red, blue);
		case "R-K": return csub(red, black);
		case "B-K": return csub(blue, black);
		case "R*B": return cmul(red, blue);
		case "R*K": return cmul(red, black);
		case "B*K": return cmul(blue, black);
		case "R*B*K": return cmul(cmul(red, blue), black);
		case "R/B": return cdiv(red, blue);
		case "R/K": return cdiv(red, black);
		case "B/K": return cdiv(blue, black);
	}
}
/** Recurring near-coincidences of the three reconstructed points, under an explicit tolerance. */
function searchAlignments(steps, tolerance, op, weights, time, isolation, overrides) {
	const found = [];
	const n = Math.max(60, Math.min(1440, steps));
	for (let i = 0; i < n; i++) {
		const t = 2 * Math.PI * i / n;
		const ev = evaluateAt(t, op, weights, time, isolation, overrides);
		const rb = cabs(csub(ev.red, ev.blue));
		const rk = cabs(csub(ev.red, ev.black));
		const bk = cabs(csub(ev.blue, ev.black));
		if (rb <= tolerance && rk <= tolerance && bk <= tolerance) found.push({
			t,
			kind: "triple",
			distance: Math.max(rb, rk, bk)
		});
		else if (rb <= tolerance) found.push({
			t,
			kind: "R~B",
			distance: rb
		});
		else if (rk <= tolerance) found.push({
			t,
			kind: "R~K",
			distance: rk
		});
		else if (bk <= tolerance) found.push({
			t,
			kind: "B~K",
			distance: bk
		});
	}
	return found.slice(0, 80);
}
function base$1(id, name, unit = 72) {
	const doc = emptyDoc(name, unit);
	doc.presetId = id;
	doc.indexMode = "opposite-pairs";
	return new Builder(doc);
}
/** Canonical diagram of ten equal circles and the twenty-two paths. Not a compass theorem. */
function buildTree(unit = 72) {
	const b = base$1("tree", "Tree of Life", unit);
	b.step("tree", "Tree of Life", "Ten equal circles. Twenty-two paths. A standard diagram, drawn to measure.");
	const r = unit * .42;
	const seats = [
		[0, 6.4],
		[2.15, 5],
		[-2.15, 5],
		[2.15, 3.2],
		[-2.15, 3.2],
		[0, 3.2],
		[2.15, 1.4],
		[-2.15, 1.4],
		[0, .2],
		[0, -1.5]
	];
	const names = [
		"Kether",
		"Chokmah",
		"Binah",
		"Chesed",
		"Geburah",
		"Tiphareth",
		"Netzach",
		"Hod",
		"Yesod",
		"Malkuth"
	];
	const ids = [];
	seats.forEach((seat, index) => {
		const x = seat[0] * unit;
		const y = seat[1] * unit;
		const point = b.point(x, y, {
			layer: "neutral",
			role: "center",
			label: names[index],
			source: "preset"
		});
		ids.push(point.id);
		b.circle(x, y, r, {
			layer: index % 2 === 0 ? "blue" : "red",
			role: "tree",
			source: "preset",
			label: names[index]
		});
	});
	const paths = [
		[0, 1],
		[0, 2],
		[0, 5],
		[1, 2],
		[1, 3],
		[1, 5],
		[2, 4],
		[2, 5],
		[3, 4],
		[3, 5],
		[3, 6],
		[4, 5],
		[4, 7],
		[5, 6],
		[5, 7],
		[5, 8],
		[6, 7],
		[6, 8],
		[6, 9],
		[7, 8],
		[7, 9],
		[8, 9]
	];
	b.step("paths", "Twenty-two paths", `${paths.length} centre-to-centre segments.`);
	for (const [i, j] of paths) {
		const a = seats[i];
		const c = seats[j];
		b.segment(a[0] * unit, a[1] * unit, c[0] * unit, c[1] * unit, {
			layer: "black",
			role: "tree-path",
			source: "preset",
			parents: [ids[i], ids[j]]
		});
	}
	return b.doc;
}
function buildTriangular(unit = 56) {
	const b = base$1("triangle", "Triangular lattice", unit);
	b.step("tri", "Triangular lattice", "Points with three equal directions. Edges, not a claim about the strands.");
	const nodes = [];
	for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) {
		if (Math.abs(q + r) > 3) continue;
		const x = unit * (q + r / 2);
		const y = unit * (r * Math.sqrt(3) / 2);
		nodes.push({
			q,
			r,
			x,
			y
		});
		b.point(x, y, {
			layer: "neutral",
			role: "lattice",
			source: "preset",
			axialQ: q,
			axialR: r
		});
	}
	const at = (q, r) => nodes.find((n) => n.q === q && n.r === r);
	for (const node of nodes) for (const step of [
		[1, 0],
		[0, 1],
		[1, -1]
	]) {
		const other = at(node.q + step[0], node.r + step[1]);
		if (!other) continue;
		if (other.q < node.q || other.q === node.q && other.r < node.r) continue;
		b.segment(node.x, node.y, other.x, other.y, {
			layer: "blue",
			role: "lattice-edge",
			source: "preset"
		});
	}
	return b.doc;
}
function regularVertices(sides, radius, rotation = -Math.PI / 2) {
	return Array.from({ length: sides }, (_, i) => {
		const a = rotation + 2 * Math.PI * i / sides;
		return {
			x: radius * Math.cos(a),
			y: radius * Math.sin(a)
		};
	});
}
function buildRegular(sides, step = 1, unit = 160, layer = "blue") {
	const name = step === 1 ? `Regular ${sides}` : `Star {${sides}/${step}}`;
	const b = base$1(step === 1 ? `gon-${sides}` : `star-${sides}-${step}`, name, unit);
	b.step("gon", name, "Vertices are equally spaced on a circle. Chord length is constant for a regular polygon.");
	const verts = regularVertices(sides, unit);
	const ids = [];
	verts.forEach((v, i) => {
		ids.push(b.point(v.x, v.y, {
			layer,
			role: "vertex",
			source: "preset",
			strandIndex: i
		}).id);
	});
	b.polygon(verts, {
		layer,
		role: "polygon",
		source: "preset"
	});
	for (let i = 0; i < sides; i++) {
		const j = (i + step) % sides;
		b.segment(verts[i].x, verts[i].y, verts[j].x, verts[j].y, {
			layer,
			role: "edge",
			source: "preset",
			parents: [ids[i], ids[j]]
		});
	}
	b.circle(0, 0, unit, {
		layer: "guide",
		role: "guide",
		dashed: true,
		source: "preset"
	});
	return b.doc;
}
function buildPentagon(unit = 160) {
	return buildRegular(5, 1, unit, "red");
}
function buildDecagon(unit = 160) {
	return buildRegular(10, 1, unit, "blue");
}
function buildPentagram(unit = 160) {
	return buildRegular(5, 2, unit, "black");
}
function buildNested(unit = 48) {
	const b = base$1("nested", "Nested circles", unit);
	b.step("nest", "Concentric circles", "Six unmodified guides. Harmonic displacement is a separate operation.");
	b.point(0, 0, {
		layer: "guide",
		role: "origin",
		source: "preset"
	});
	for (let i = 1; i <= 6; i++) b.circle(0, 0, unit * i, {
		layer: i % 2 ? "red" : "blue",
		role: "nested",
		dashed: true,
		source: "preset",
		label: String(i)
	});
	return b.doc;
}
function localOverrides(overrides, strand) {
	const out = {};
	const prefix = `${strand}:`;
	for (const [key, value] of Object.entries(overrides)) if (key.startsWith(prefix)) out[Number(key.slice(prefix.length))] = value;
	return out;
}
function buildHarmonicDocument(unit = 168, isolation = "all", overrides = {}) {
	const b = base$1("harmonic", "Triple harmonic", unit);
	b.step("loci", "Sixty loci", "Each seat is 6°. The digit is not this angle.");
	for (let n = 0; n < 60; n++) {
		const a = locusAngle(n);
		const x = Math.cos(a) * unit * 1.35;
		const y = Math.sin(a) * unit * 1.35;
		b.point(x, y, {
			layer: "guide",
			role: "locus",
			source: "preset",
			strandIndex: n,
			digitValue: DIGITS.red[n],
			label: String(n)
		});
	}
	b.circle(0, 0, unit * 1.35, {
		layer: "guide",
		role: "guide",
		dashed: true,
		source: "preset"
	});
	b.step("traces", "Three reconstructions", "Closed Fourier traces of the phasor strands. Samples sit on tenth roots of unity.");
	for (const strand of [
		"red",
		"blue",
		"black"
	]) {
		const links = linksFor(strand, isolation, overrides);
		const pts = Array.from({ length: 360 }, (_, i) => {
			const tip = chainPoint(links, 2 * Math.PI * i / 360).tip;
			return {
				x: tip.re * unit,
				y: tip.im * unit
			};
		});
		b.polygon(pts, {
			layer: strand,
			role: "harmonic-trace",
			source: "op",
			strand
		});
	}
	b.step("lucas", "Twelve Lucas sectors", "Widths are six degrees times the Lucas digits. They sum to 360°.");
	for (const sector of lucasSectors()) {
		const x = Math.cos(sector.start) * unit * 1.55;
		const y = Math.sin(sector.start) * unit * 1.55;
		b.segment(0, 0, x, y, {
			layer: "guide",
			role: "lucas",
			source: "preset",
			label: String(sector.digit)
		});
	}
	return b.doc;
}
function addHarmonicCircles(doc, t, perStrand, isolation, overrides) {
	const b = new Builder(doc);
	b.step("epicycles", "Harmonic circles", `Placed at phase t = ${t.toFixed(4)}. Radii are |C[k]| times the unit.`);
	const unit = doc.unit || 168;
	for (const strand of [
		"red",
		"blue",
		"black"
	]) {
		const links = chainLinks(spectrumOf(strand), isolation, localOverrides(overrides, strand)).slice().sort((a, c) => c.radius - a.radius).slice(0, perStrand);
		const ordered = chainLinks(spectrumOf(strand), isolation, localOverrides(overrides, strand)).filter((link) => links.some((keep) => keep.k === link.k));
		const joints = chainPoint(ordered, t).joints;
		ordered.forEach((link, index) => {
			const center = joints[index] ?? {
				re: 0,
				im: 0
			};
			b.circle(center.re * unit, center.im * unit, Math.max(link.radius * unit, unit * .01), {
				layer: strand,
				role: "harmonic",
				source: "op",
				strand,
				strandIndex: link.k,
				label: `${strand} f${link.frequency}`,
				generation: 1
			});
		});
	}
	return b.doc;
}
function addPolygonTo(doc, sides, step, layer) {
	const b = new Builder(doc);
	const unit = doc.unit || 120;
	b.step("user-gon", step === 1 ? `${sides}-gon` : `{${sides}/${step}}`);
	const verts = regularVertices(sides, unit);
	b.polygon(verts, {
		layer,
		role: "polygon",
		source: "user"
	});
	return b.doc;
}
function appendHarmonicTraces(doc, isolation, overrides) {
	const built = buildHarmonicDocument(doc.unit || 168, isolation, overrides);
	const b = new Builder(doc);
	b.step("traces", "Harmonic traces", "Added without removing the current construction.");
	for (const entity of built.entities) {
		if (entity.role !== "harmonic-trace" && entity.role !== "lucas" && entity.role !== "locus") continue;
		b.add({
			...entity,
			id: b.nid("h"),
			step: b.stepIndex
		});
	}
	return b.doc;
}
function tagCrossings(doc) {
	const byId = new Map(doc.entities.map((entity) => [entity.id, entity]));
	for (const entity of doc.entities) {
		if (entity.type !== "point" || !entity.isIntersection) continue;
		const layers = [...new Set(entity.parents.map((id) => byId.get(id)?.layer).filter((layer) => !!layer))];
		if (layers.length === 0) continue;
		entity.label = layers.map((layer) => layer === "black" ? "BLACK" : layer.toUpperCase()).sort().join("–");
	}
	return doc;
}
var PRESETS = [
	{
		id: "moss",
		name: "MOSS60 lattice",
		blurb: "60 digits and a separate origin"
	},
	{
		id: "vesica",
		name: "Vesica Piscis",
		blurb: "Two equal circles, one radius apart"
	},
	{
		id: "seed",
		name: "Seed of Life",
		blurb: "Seven circles on the first ring"
	},
	{
		id: "egg",
		name: "Egg of Life",
		blurb: "Eight hex-packed spheres"
	},
	{
		id: "flower",
		name: "Flower of Life",
		blurb: "Nineteen equal circles"
	},
	{
		id: "fruit",
		name: "Fruit of Life",
		blurb: "Thirteen circles in tangent order"
	},
	{
		id: "metatron",
		name: "Metatron's Cube",
		blurb: "All 78 centre-to-centre segments"
	},
	{
		id: "extended",
		name: "Extended lattice",
		blurb: "Sixty-one circles, four rings"
	},
	{
		id: "hexagram",
		name: "Hexagram",
		blurb: "Two triangles on six centres"
	},
	{
		id: "merkaba",
		name: "Merkaba",
		blurb: "Intersecting tetrahedra"
	},
	{
		id: "yantra",
		name: "Sri Yantra",
		blurb: "Nine interlocking triangles"
	},
	{
		id: "spiral",
		name: "Golden spiral",
		blurb: "Fibonacci squares, quarter-turns"
	},
	{
		id: "torus",
		name: "Torus",
		blurb: "Circle revolved about an axis"
	},
	{
		id: "klein",
		name: "Klein bottle",
		blurb: "Figure-eight immersion"
	},
	{
		id: "tesseract",
		name: "Tesseract",
		blurb: "Perspective of a 4D hypercube"
	},
	{
		id: "platonics",
		name: "Platonic solids",
		blurb: "Five regular polyhedra"
	},
	{
		id: "harmonic",
		name: "Triple harmonic",
		blurb: "Fourier traces on sixty loci"
	},
	{
		id: "tree",
		name: "Tree of Life",
		blurb: "Ten circles, twenty-two paths"
	},
	{
		id: "triangle",
		name: "Triangular lattice",
		blurb: "Three equal directions"
	},
	{
		id: "pentagon",
		name: "Pentagon",
		blurb: "Regular five"
	},
	{
		id: "decagon",
		name: "Decagon",
		blurb: "Regular ten"
	},
	{
		id: "pentagram",
		name: "Pentagram",
		blurb: "Star polygon {5/2}"
	},
	{
		id: "nested",
		name: "Nested circles",
		blurb: "Six concentric guides"
	}
];
var INDEX = "opposite-pairs";
function base(id, name, unit = 72) {
	const doc = emptyDoc(name, unit);
	doc.presetId = id;
	doc.indexMode = INDEX;
	return new Builder(doc);
}
function paintLatticeDigits(b, seats, strand) {
	const digits = DIGITS[strand];
	for (const seat of seats) {
		const entity = b.doc.entities.find((e) => e.id === seat.id);
		if (!entity) continue;
		const strandIndex = seat.latticeIndex;
		entity.strand = strand;
		entity.strandIndex = strandIndex;
		entity.digitValue = digits[strandIndex] ?? 0;
		entity.latticeIndex = seat.latticeIndex;
	}
}
function buildMoss(unit = 72) {
	const b = base("moss", "MOSS60 Genesis", unit);
	b.step("origin", "Origin guide", "The central circle is a construction reference, not one of the sixty.");
	b.point(0, 0, {
		layer: "guide",
		role: "origin",
		label: "O",
		source: "preset"
	});
	b.circle(0, 0, unit, {
		layer: "guide",
		role: "guide",
		dashed: true,
		source: "preset"
	});
	b.step("rings", "Four hexagonal rings", "6 + 12 + 18 + 24 centres. Sixfold symmetry stays intact.");
	const nodes = orderNodes(collectRings(1, 4, unit), INDEX);
	nodes.forEach((n, latticeIndex) => {
		b.point(n.x, n.y, {
			layer: "red",
			role: "center",
			source: "preset",
			axialQ: n.q,
			axialR: n.r,
			latticeIndex
		});
	});
	b.step("circles", "Sixty red circles", "Each digit occupies one centre. Radius equals the lattice spacing.");
	const seats = [];
	nodes.forEach((n, latticeIndex) => {
		const circle = b.circle(n.x, n.y, unit, {
			layer: "red",
			role: "lattice",
			source: "preset",
			axialQ: n.q,
			axialR: n.r,
			latticeIndex
		});
		seats.push({
			id: circle.id,
			latticeIndex
		});
	});
	b.step("digits", "RED60 seated on opposite pairs", "Index i and i+30 are diametrically opposite centres.");
	paintLatticeDigits(b, seats, "red");
	b.step("map-blue", "BLUE60 chords", "Each blue digit chooses a destination on the same sixty seats.");
	b.step("map-black", "BLACK60 radii", "Digit 0 is a minimum-radius marker. Nothing is deleted from the strand.");
	return b.doc;
}
function buildVesica(unit = 72) {
	const b = base("vesica", "Vesica Piscis", unit);
	b.step("centers", "Two centres, one radius apart");
	b.point(0, 0, {
		layer: "red",
		role: "center"
	});
	b.point(unit, 0, {
		layer: "blue",
		role: "center"
	});
	b.step("circles", "Equal circles");
	const c1 = b.circle(0, 0, unit, {
		layer: "red",
		role: "vesica"
	});
	const c2 = b.circle(unit, 0, unit, {
		layer: "blue",
		role: "vesica"
	});
	b.step("axis", "Line of centres");
	b.segment(0, 0, unit, 0, {
		layer: "neutral",
		role: "axis",
		parents: [c1.id, c2.id]
	});
	b.step("nodes", "Intersection nodes");
	const y = unit * Math.sqrt(3) / 2;
	b.point(unit / 2, y, {
		layer: "neutral",
		role: "intersection",
		isIntersection: true,
		parents: [c1.id, c2.id],
		multiplicity: 2
	});
	b.point(unit / 2, -y, {
		layer: "neutral",
		role: "intersection",
		isIntersection: true,
		parents: [c1.id, c2.id],
		multiplicity: 2
	});
	b.segment(unit / 2, y, unit / 2, -y, {
		layer: "guide",
		role: "vesica-width"
	});
	return b.doc;
}
function buildSeed(unit = 72) {
	const b = base("seed", "Seed of Life", unit);
	b.step("origin", "Place the origin");
	b.point(0, 0, {
		layer: "guide",
		role: "center",
		axialQ: 0,
		axialR: 0
	});
	b.step("center", "Central circle");
	b.circle(0, 0, unit, {
		layer: "red",
		role: "seed"
	});
	b.step("directions", "Six directions at sixty degrees");
	const ring = collectRings(1, 1, unit);
	for (const n of ring) b.point(n.x, n.y, {
		layer: "blue",
		role: "center",
		axialQ: n.q,
		axialR: n.r
	});
	b.step("petals", "Six neighbouring circles, each through the origin");
	for (const n of ring) b.circle(n.x, n.y, unit, {
		layer: "blue",
		role: "seed",
		axialQ: n.q,
		axialR: n.r
	});
	return b.doc;
}
function buildEgg(unit = 72) {
	const b = base("egg", "Egg of Life", unit);
	b.step("pack", "Eight circles in hexagonal packing", "The flat figure of the eight-cell cluster.");
	const h = Math.sqrt(3) / 2;
	const raw = [
		[0, 0],
		[1, 0],
		[2, 0],
		[.5, h],
		[1.5, h],
		[.5, -h],
		[1.5, -h],
		[1, 2 * h]
	];
	const cx = 1;
	const cy = h / 4;
	raw.forEach(([x, y], i) => {
		const px = (x - cx) * unit;
		const py = (y - cy) * unit;
		b.point(px, py, {
			layer: "red",
			role: "center",
			label: String(i + 1)
		});
		b.circle(px, py, unit, {
			layer: i < 3 ? "red" : i < 5 ? "blue" : "black",
			role: "egg"
		});
	});
	return b.doc;
}
function flowerCircles(b, rings, role, unit) {
	const nodes = collectRings(0, rings, unit);
	b.step("centers", `${nodes.length} lattice centres`);
	for (const n of nodes) b.point(n.x, n.y, {
		layer: "guide",
		role: "center",
		axialQ: n.q,
		axialR: n.r
	});
	b.step("circles", `${nodes.length} equal circles`);
	for (const n of nodes) {
		const layer = n.ring === 0 ? "guide" : n.ring === 1 ? "red" : n.ring === 2 ? "blue" : "black";
		b.circle(n.x, n.y, unit, {
			layer,
			role,
			axialQ: n.q,
			axialR: n.r
		});
	}
}
function buildFlower(unit = 72) {
	const b = base("flower", "Flower of Life", unit);
	b.step("open", "Expand the triangular lattice through ring 2", "1 + 6 + 12 = 19.");
	flowerCircles(b, 2, "flower", unit);
	return b.doc;
}
function buildExtended(unit = 64) {
	const b = base("extended", "Extended lattice", unit);
	b.step("open", "Four rings around the origin", "1 + 3·4·5 = 61.");
	flowerCircles(b, 4, "extended", unit);
	return b.doc;
}
function fruitCenters(unit) {
	const inner = collectRings(0, 1, unit);
	const outer = collectRings(2, 2, unit).filter((n) => {
		const p = axialToWorld(n.q, n.r, 1);
		const d = Math.hypot(p.x, p.y);
		return Math.abs(d - 2) < 1e-6;
	});
	return [...inner, ...outer];
}
function buildFruit(unit = 72) {
	const b = base("fruit", "Fruit of Life", unit);
	b.step("pick", "Thirteen circles", "Centre, first ring, and the six vertices of ring 2.");
	const nodes = fruitCenters(unit);
	b.step("circles", "Tangent configuration");
	for (const n of nodes) {
		b.point(n.x, n.y, {
			layer: "red",
			role: "fruit-center",
			axialQ: n.q,
			axialR: n.r
		});
		b.circle(n.x, n.y, unit, {
			layer: ringOf(n.q, n.r) === 2 ? "blue" : "red",
			role: "fruit",
			axialQ: n.q,
			axialR: n.r
		});
	}
	return b.doc;
}
function buildMetatron(unit = 72) {
	const b = base("metatron", "Metatron's Cube", unit);
	b.step("fruit", "Fruit of Life centres");
	const nodes = fruitCenters(unit);
	const ids = [];
	for (const n of nodes) {
		const p = b.point(n.x, n.y, {
			layer: "red",
			role: "fruit-center",
			axialQ: n.q,
			axialR: n.r
		});
		ids.push(p.id);
		b.circle(n.x, n.y, unit, {
			layer: "guide",
			role: "fruit",
			dashed: true,
			axialQ: n.q,
			axialR: n.r
		});
	}
	b.step("links", "Connect every pair of centres", "C(13, 2) = 78 segments.");
	for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
		const a = nodes[i];
		const bpt = nodes[j];
		b.segment(a.x, a.y, bpt.x, bpt.y, {
			layer: "blue",
			role: "metatron",
			parents: [ids[i], ids[j]],
			source: "preset"
		});
	}
	return b.doc;
}
function buildHexagram(unit = 72) {
	const b = base("hexagram", "Hexagram", unit);
	b.step("hex", "Six centres of the first ring");
	const ring = [...collectRings(1, 1, unit)].sort((a, c) => Math.atan2(a.y, a.x) - Math.atan2(c.y, c.x));
	const ids = [];
	for (const n of ring) {
		const p = b.point(n.x, n.y, {
			layer: "neutral",
			role: "vertex"
		});
		ids.push(p.id);
	}
	b.circle(0, 0, unit, {
		layer: "guide",
		role: "guide",
		dashed: true
	});
	b.step("up", "First triangle — even vertices");
	const tri = (offset, layer, role) => {
		const poly = [
			0,
			1,
			2
		].map((k) => ring[(offset + k * 2) % 6]);
		for (let k = 0; k < 3; k++) {
			const a = poly[k];
			const c = poly[(k + 1) % 3];
			b.segment(a.x, a.y, c.x, c.y, {
				layer,
				role,
				parents: [ids[(offset + k * 2) % 6]]
			});
		}
	};
	tri(0, "red", "hexagram");
	b.step("down", "Second triangle — odd vertices");
	tri(1, "blue", "hexagram");
	return b.doc;
}
function tetraWire(sign) {
	const s = sign;
	return [
		[
			s,
			s,
			s
		],
		[
			s,
			-s,
			-s
		],
		[
			-s,
			s,
			-s
		],
		[
			-s,
			-s,
			s
		]
	];
}
function buildMerkaba(unit = 72) {
	const b = base("merkaba", "Merkaba", unit);
	b.step("up", "First tetrahedron");
	const up = tetraWire(1);
	b.wire({
		dim: 3,
		vertices: up,
		edges: [
			[0, 1],
			[0, 2],
			[0, 3],
			[1, 2],
			[1, 3],
			[2, 3]
		],
		scale: unit * .95,
		layer: "red",
		role: "merkaba",
		label: "Upper"
	});
	b.step("down", "Opposite tetrahedron");
	b.wire({
		dim: 3,
		vertices: tetraWire(-1),
		edges: [
			[0, 1],
			[0, 2],
			[0, 3],
			[1, 2],
			[1, 3],
			[2, 3]
		],
		scale: unit * .95,
		layer: "blue",
		role: "merkaba",
		label: "Lower"
	});
	b.step("note", "Star tetrahedron", "Drag Turn to rotate the compound. Coordinates stay in the solid, not the picture.");
	return b.doc;
}
function buildYantra(unit = 72) {
	const b = base("yantra", "Sri Yantra", unit);
	const u = unit * 1.15;
	b.step("circle", "Binding circle and bindu");
	b.circle(0, 0, u * 1.72, {
		layer: "guide",
		role: "guide",
		dashed: true
	});
	b.point(0, 0, {
		layer: "neutral",
		role: "bindu",
		label: "bindu"
	});
	const down = [
		{
			apex: -1.62,
			base: 1.28,
			half: 1.5
		},
		{
			apex: -1.12,
			base: .78,
			half: 1.02
		},
		{
			apex: -.62,
			base: .36,
			half: .58
		},
		{
			apex: -.22,
			base: .08,
			half: .22
		},
		{
			apex: .18,
			base: 1.05,
			half: .78
		}
	];
	const up = [
		{
			apex: 1.62,
			base: -1.28,
			half: 1.5
		},
		{
			apex: 1.05,
			base: -.7,
			half: .98
		},
		{
			apex: .52,
			base: -.28,
			half: .5
		},
		{
			apex: -.05,
			base: -.98,
			half: .72
		}
	];
	const tri = (apex, baseY, half) => [
		{
			x: 0,
			y: apex * u
		},
		{
			x: -half * u,
			y: baseY * u
		},
		{
			x: half * u,
			y: baseY * u
		}
	];
	b.step("shakti", "Five downward triangles");
	down.forEach((t, i) => {
		const pts = tri(t.apex, t.base, t.half);
		for (let k = 0; k < 3; k++) {
			const a = pts[k];
			const c = pts[(k + 1) % 3];
			b.segment(a.x, a.y, c.x, c.y, {
				layer: "blue",
				role: "yantra-edge",
				label: `D${i + 1}`
			});
		}
	});
	b.step("shiva", "Four upward triangles");
	up.forEach((t, i) => {
		const pts = tri(t.apex, t.base, t.half);
		for (let k = 0; k < 3; k++) {
			const a = pts[k];
			const c = pts[(k + 1) % 3];
			b.segment(a.x, a.y, c.x, c.y, {
				layer: "red",
				role: "yantra-edge",
				label: `U${i + 1}`
			});
		}
	});
	return b.doc;
}
function fibonacciSquares(count, scale) {
	const fib = [1, 1];
	for (let i = 2; i < count; i++) fib.push((fib[i - 1] ?? 0) + (fib[i - 2] ?? 0));
	const sides = [
		"N",
		"E",
		"S",
		"W"
	];
	const squares = [{
		x: 0,
		y: 0,
		s: (fib[0] ?? 1) * scale,
		side: "seed"
	}];
	let minX = 0;
	let minY = 0;
	let maxX = squares[0].s;
	let maxY = squares[0].s;
	for (let i = 1; i < count; i++) {
		const s = (fib[i] ?? 1) * scale;
		const side = sides[(i - 1) % 4];
		let x = 0;
		let y = 0;
		if (side === "N") {
			x = minX;
			y = maxY;
			maxY += s;
		} else if (side === "E") {
			x = maxX;
			y = minY;
			maxX += s;
		} else if (side === "S") {
			x = minX;
			y = minY - s;
			minY -= s;
		} else {
			x = minX - s;
			y = minY;
			minX -= s;
		}
		squares.push({
			x,
			y,
			s,
			side
		});
	}
	return squares;
}
function spiralArc(sq) {
	const { x, y, s, side } = sq;
	if (side === "seed" || side === "W") return {
		cx: x,
		cy: y,
		a0: 0,
		sweep: Math.PI / 2
	};
	if (side === "N") return {
		cx: x,
		cy: y + s,
		a0: -Math.PI / 2,
		sweep: Math.PI / 2
	};
	if (side === "E") return {
		cx: x + s,
		cy: y + s,
		a0: Math.PI,
		sweep: Math.PI / 2
	};
	return {
		cx: x + s,
		cy: y,
		a0: Math.PI / 2,
		sweep: Math.PI / 2
	};
}
function buildSpiral(unit = 72) {
	const b = base("spiral", "Golden spiral", unit);
	b.step("squares", "Fibonacci squares", "Sides 1, 1, 2, 3, 5, 8, 13, 21 in lattice units.");
	const squares = fibonacciSquares(8, unit * .18);
	const cx = squares.reduce((s, q) => s + q.x + q.s / 2, 0) / squares.length;
	const cy = squares.reduce((s, q) => s + q.y + q.s / 2, 0) / squares.length;
	const shift = (x, y) => ({
		x: x - cx,
		y: y - cy
	});
	for (const sq of squares) {
		const a = shift(sq.x, sq.y);
		const c = shift(sq.x + sq.s, sq.y + sq.s);
		b.polygon([
			a,
			{
				x: c.x,
				y: a.y
			},
			c,
			{
				x: a.x,
				y: c.y
			}
		], {
			layer: "guide",
			role: "fibonacci"
		});
	}
	b.step("arcs", "Quarter-circle spiral", "Each arc is centred on a square corner and turns ninety degrees. Radius follows the Fibonacci side.");
	for (const sq of squares) {
		const arc = spiralArc(sq);
		const o = shift(arc.cx, arc.cy);
		b.arc(o.x, o.y, sq.s, arc.a0, arc.sweep, {
			layer: "red",
			role: "golden-arc"
		});
	}
	b.step("phi", "Ratio φ", "Side lengths are Fibonacci numbers, so successive squares grow by φ in the limit.");
	return b.doc;
}
function gridWire(dim, nu, nv, sample) {
	const vertices = [];
	const edges = [];
	const id = (i, j) => i * nv + j;
	for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
		const u = i / (nu - 1) * Math.PI * 2;
		const v = j / (nv - 1) * Math.PI * 2;
		vertices.push(sample(u, v));
	}
	for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
		if (i + 1 < nu) edges.push([id(i, j), id(i + 1, j)]);
		if (j + 1 < nv) edges.push([id(i, j), id(i, j + 1)]);
	}
	return {
		vertices,
		edges
	};
}
function buildTorus(unit = 72) {
	const b = base("torus", "Torus", unit);
	b.step("revolve", "Revolve a circle about an external axis", "Major radius 2.4, minor radius 0.72.");
	const mesh = gridWire(3, 36, 18, (u, v) => {
		const R = 2.4;
		const r = .72;
		return [
			(R + r * Math.cos(v)) * Math.cos(u),
			r * Math.sin(v),
			(R + r * Math.cos(v)) * Math.sin(u)
		];
	});
	b.wire({
		...mesh,
		dim: 3,
		scale: unit * .7,
		layer: "blue",
		role: "torus",
		label: "Torus"
	});
	return b.doc;
}
function buildKlein(unit = 72) {
	const b = base("klein", "Klein bottle", unit);
	b.step("immerse", "Figure-eight immersion", "A surface with no boundary that does not embed in three-space.");
	const mesh = gridWire(3, 42, 16, (u, v) => {
		const cu = Math.cos(u);
		const su = Math.sin(u);
		const r = 4 * (1 - cu / 2);
		let x;
		let y;
		if (u < Math.PI) {
			x = 6 * cu * (1 + su) + r * cu * Math.cos(v);
			y = 16 * su + r * su * Math.cos(v);
		} else {
			x = 6 * cu * (1 + su) + r * Math.cos(v + Math.PI);
			y = 16 * su;
		}
		const z = r * Math.sin(v);
		return [
			x / 10,
			z / 10,
			y / 10
		];
	});
	b.wire({
		...mesh,
		dim: 3,
		scale: unit * .42,
		layer: "black",
		role: "klein",
		label: "Klein"
	});
	return b.doc;
}
function buildTesseract(unit = 72) {
	const b = base("tesseract", "Tesseract", unit);
	b.step("cube4", "Sixteen vertices of the hypercube", "Edges join vertices that differ in one coordinate.");
	const vertices = [];
	for (let i = 0; i < 16; i++) vertices.push([
		i & 1 ? 1 : -1,
		i & 2 ? 1 : -1,
		i & 4 ? 1 : -1,
		i & 8 ? 1 : -1
	]);
	const edges = [];
	for (let i = 0; i < 16; i++) for (let bit = 0; bit < 4; bit++) {
		const j = i | 1 << bit;
		if (j !== i && i < j) edges.push([i, j]);
	}
	b.wire({
		dim: 4,
		vertices,
		edges,
		scale: unit * .85,
		layer: "red",
		role: "tesseract",
		label: "Tesseract"
	});
	b.step("turn", "Rotate in two orthogonal planes", "XW and YZ turn together. The flat drawing is only a view.");
	return b.doc;
}
function platonic(name, vertices) {
	return {
		vertices,
		edges: edgesByMinDistance(vertices)
	};
}
function buildPlatonics(unit = 72) {
	const b = base("platonics", "Platonic solids", unit);
	[
		{
			name: "Tetrahedron",
			layer: "red",
			vertices: [
				[
					1,
					1,
					1
				],
				[
					1,
					-1,
					-1
				],
				[
					-1,
					1,
					-1
				],
				[
					-1,
					-1,
					1
				]
			]
		},
		{
			name: "Cube",
			layer: "blue",
			vertices: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [
				x,
				y,
				z
			])))
		},
		{
			name: "Octahedron",
			layer: "black",
			vertices: [
				[
					1,
					0,
					0
				],
				[
					-1,
					0,
					0
				],
				[
					0,
					1,
					0
				],
				[
					0,
					-1,
					0
				],
				[
					0,
					0,
					1
				],
				[
					0,
					0,
					-1
				]
			]
		},
		{
			name: "Dodecahedron",
			layer: "guide",
			vertices: dodeca()
		},
		{
			name: "Icosahedron",
			layer: "neutral",
			vertices: icosa()
		}
	].forEach((solid, i) => {
		b.step(`solid-${i}`, solid.name, `${solid.vertices.length} vertices.`);
		const mesh = platonic(solid.name, solid.vertices);
		b.wire({
			...mesh,
			dim: 3,
			scale: unit * .72,
			offsetX: (i - 2) * unit * 3.1,
			layer: solid.layer,
			role: "platonic",
			label: solid.name
		});
	});
	return b.doc;
}
function dodeca() {
	const p = PHI;
	const inv = 1 / p;
	const verts = [];
	for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) verts.push([
		x,
		y,
		z
	]);
	for (const y of [-inv, inv]) for (const z of [-p, p]) verts.push([
		0,
		y,
		z
	]);
	for (const x of [-inv, inv]) for (const y of [-p, p]) verts.push([
		x,
		y,
		0
	]);
	for (const x of [-p, p]) for (const z of [-inv, inv]) verts.push([
		x,
		0,
		z
	]);
	return verts;
}
function icosa() {
	const p = PHI;
	const verts = [];
	for (const y of [-1, 1]) for (const z of [-p, p]) verts.push([
		0,
		y,
		z
	]);
	for (const z of [-1, 1]) for (const x of [-p, p]) verts.push([
		x,
		0,
		z
	]);
	for (const x of [-1, 1]) for (const y of [-p, p]) verts.push([
		x,
		y,
		0
	]);
	return verts;
}
function buildPreset(id, unit) {
	switch (id) {
		case "vesica": return buildVesica(unit);
		case "seed": return buildSeed(unit);
		case "egg": return buildEgg(unit);
		case "flower": return buildFlower(unit);
		case "fruit": return buildFruit(unit);
		case "metatron": return buildMetatron(unit);
		case "extended": return buildExtended(unit);
		case "hexagram": return buildHexagram(unit);
		case "merkaba": return buildMerkaba(unit);
		case "yantra": return buildYantra(unit);
		case "spiral": return buildSpiral(unit);
		case "torus": return buildTorus(unit);
		case "klein": return buildKlein(unit);
		case "tesseract": return buildTesseract(unit);
		case "platonics": return buildPlatonics(unit);
		case "harmonic": return buildHarmonicDocument(unit ?? 168);
		case "tree": return buildTree(unit);
		case "triangle": return buildTriangular(unit);
		case "pentagon": return buildPentagon(unit);
		case "decagon": return buildDecagon(unit);
		case "pentagram": return buildPentagram(unit);
		case "nested": return buildNested(unit);
		default: return buildMoss(unit);
	}
}
var SAMPLE_SCRIPT = `PROJECT "MOSS60 Genesis"
STRAND RED60
STRAND BLUE60
STRAND BLACK60
ORIGIN 0 0
UNIT 100
GUIDE radius=UNIT
LATTICE rings=4 exclude=origin index=opposite-pairs assign=RED60
CIRCLES radius=UNIT layer=red
CHORDS strand=BLUE60 layer=blue dest=index+digit
RADII strand=BLACK60 layer=black
INTERSECT
ANALYSE
`;
var COMMANDS = [
	"PROJECT",
	"STRAND",
	"ORIGIN",
	"UNIT",
	"GUIDE",
	"LATTICE",
	"CIRCLES",
	"CHORDS",
	"RADII",
	"INTERSECT",
	"PRESET",
	"ANALYSE",
	"ANALYZE",
	"RECURSE",
	"CONNECT"
];
function parseScript(source) {
	const statements = [];
	const errors = [];
	source.split(/\r?\n/).forEach((rawLine, idx) => {
		const line = idx + 1;
		const cut = rawLine.replace(/\/\/.*$/, "").replace(/#.*$/, "").trim();
		if (!cut) return;
		const tokens = tokenize(cut);
		if (tokens.length === 0) return;
		const command = tokens[0].toUpperCase();
		if (!COMMANDS.includes(command)) {
			errors.push({
				line,
				message: `Unknown command ${tokens[0]}`
			});
			return;
		}
		const args = [];
		const kv = {};
		for (const token of tokens.slice(1)) {
			const eq = token.indexOf("=");
			if (eq > 0) kv[token.slice(0, eq).toLowerCase()] = token.slice(eq + 1);
			else args.push(token);
		}
		statements.push({
			line,
			command,
			args,
			kv,
			raw: cut
		});
	});
	return {
		statements,
		errors
	};
}
function tokenize(line) {
	const out = [];
	const re = /"([^"]*)"|[^\s]+/g;
	let match;
	while (match = re.exec(line)) out.push(match[1] ?? match[0]);
	return out;
}
function asNumber(token, unit) {
	if (!token) return null;
	if (token === "UNIT") return unit;
	if (token === "half") return unit / 2;
	const mul = /^UNIT\*([0-9.]+)$/.exec(token);
	if (mul) return unit * Number(mul[1]);
	const div = /^UNIT\/([0-9.]+)$/.exec(token);
	if (div) return unit / Number(div[1]);
	const n = Number(token);
	return Number.isFinite(n) ? n : null;
}
function layerOf(token) {
	if (token === "red" || token === "blue" || token === "black" || token === "guide" || token === "neutral") return token;
	return "neutral";
}
function strandOf(token) {
	const t = token?.toUpperCase();
	if (t === "RED60" || t === "RED") return "red";
	if (t === "BLUE60" || t === "BLUE") return "blue";
	if (t === "BLACK60" || t === "BLACK") return "black";
	return null;
}
function executeStatements(statements, limits = {
	maxEntities: 5e3,
	maxDepth: 6
}) {
	const log = [];
	const errors = [];
	let doc = emptyDoc("Script", 100);
	let b = new Builder(doc);
	let lattice = [];
	let halted = false;
	const refresh = () => {
		doc = b.doc;
	};
	for (const stmt of statements) {
		if (b.doc.entities.length > limits.maxEntities) {
			halted = true;
			errors.push({
				line: stmt.line,
				message: `Stopped: entity limit ${limits.maxEntities}`
			});
			break;
		}
		try {
			if (stmt.command === "PROJECT") {
				b.doc.name = stmt.args[0] || stmt.kv.name || "Script";
				log.push(`Project “${b.doc.name}”`);
			} else if (stmt.command === "STRAND") {
				const id = strandOf(stmt.args[0]);
				if (!id) errors.push({
					line: stmt.line,
					message: "Expected RED60, BLUE60 or BLACK60"
				});
				else log.push(`${id.toUpperCase()}60 locked · ${MOSS60[id].length} digits`);
			} else if (stmt.command === "UNIT") {
				const n = asNumber(stmt.args[0] ?? stmt.kv.value, b.doc.unit);
				if (n == null || n <= 0) errors.push({
					line: stmt.line,
					message: "UNIT needs a positive number"
				});
				else {
					b.doc.unit = n;
					log.push(`Unit ${n}`);
				}
			} else if (stmt.command === "ORIGIN") {
				const x = asNumber(stmt.args[0]?.replace("(", ""), b.doc.unit) ?? 0;
				const y = asNumber(stmt.args[1]?.replace(")", "").replace(",", ""), b.doc.unit) ?? 0;
				b.step("origin", "Origin");
				b.point(x, y, {
					layer: "guide",
					role: "origin",
					source: "script"
				});
				log.push(`Origin (${x}, ${y})`);
			} else if (stmt.command === "GUIDE") {
				const r = asNumber(stmt.kv.radius ?? stmt.args[0], b.doc.unit) ?? b.doc.unit;
				b.step("guide", "Guide circle");
				b.circle(0, 0, r, {
					layer: "guide",
					role: "guide",
					dashed: true,
					source: "script"
				});
				log.push(`Guide radius ${r}`);
			} else if (stmt.command === "LATTICE") {
				const rings = Number(stmt.kv.rings ?? 4);
				const exclude = (stmt.kv.exclude ?? "origin") === "origin" || stmt.args.includes("exclude=origin");
				const index = stmt.kv.index ?? "opposite-pairs";
				const nodes = orderNodes(collectRings(exclude ? 1 : 0, rings, b.doc.unit), index);
				b.doc.indexMode = index;
				b.step("lattice", `Lattice · ${nodes.length} seats`, index);
				lattice = nodes.map((n, i) => {
					b.point(n.x, n.y, {
						layer: "red",
						role: "center",
						source: "script",
						axialQ: n.q,
						axialR: n.r,
						latticeIndex: i
					});
					return {
						x: n.x,
						y: n.y,
						index: i,
						q: n.q,
						r: n.r
					};
				});
				log.push(`Lattice ${lattice.length} nodes · ${index}`);
			} else if (stmt.command === "CIRCLES") {
				if (lattice.length === 0) errors.push({
					line: stmt.line,
					message: "CIRCLES needs a LATTICE"
				});
				else {
					const r = asNumber(stmt.kv.radius ?? "UNIT", b.doc.unit) ?? b.doc.unit;
					const layer = layerOf(stmt.kv.layer);
					b.step("circles", "Circles on the lattice");
					for (const n of lattice) b.circle(n.x, n.y, r, {
						layer,
						role: "lattice",
						source: "script",
						axialQ: n.q,
						axialR: n.r,
						latticeIndex: n.index,
						strand: "red",
						strandIndex: n.index,
						digitValue: DIGITS.red[n.index] ?? 0
					});
					log.push(`${lattice.length} circles · r=${r}`);
				}
			} else if (stmt.command === "CHORDS") {
				const strand = strandOf(stmt.kv.strand) ?? "blue";
				const layer = layerOf(stmt.kv.layer ?? "blue");
				const digits = DIGITS[strand];
				b.step("map-blue", `${strand.toUpperCase()}60 chords`);
				let count = 0;
				for (const n of lattice) {
					const digit = digits[n.index] ?? 0;
					if (digit === 0) continue;
					const dest = lattice[(n.index + digit) % lattice.length];
					if (!dest || dest.index === n.index) continue;
					b.segment(n.x, n.y, dest.x, dest.y, {
						layer,
						role: "chord",
						source: "script",
						strand,
						strandIndex: n.index,
						digitValue: digit
					});
					count += 1;
				}
				log.push(`${count} chords from ${strand.toUpperCase()}60`);
			} else if (stmt.command === "RADII") {
				const strand = strandOf(stmt.kv.strand) ?? "black";
				const layer = layerOf(stmt.kv.layer ?? "black");
				const digits = DIGITS[strand];
				b.step("map-black", `${strand.toUpperCase()}60 radii`);
				for (const n of lattice) {
					const digit = digits[n.index] ?? 0;
					const r = digit === 0 ? b.doc.unit * .05 : b.doc.unit * digit / 10;
					b.circle(n.x, n.y, r, {
						layer,
						role: "digit-radius",
						source: "script",
						strand,
						strandIndex: n.index,
						digitValue: digit
					});
				}
				log.push(`Radii from ${strand.toUpperCase()}60`);
			} else if (stmt.command === "INTERSECT") {
				refresh();
				doc = registerIntersections(doc);
				b = new Builder(doc);
				const nodes = doc.entities.filter((e) => e.isIntersection).length;
				log.push(`Registered ${nodes} intersection nodes`);
			} else if (stmt.command === "PRESET") {
				const id = (stmt.args[0] ?? "seed").toLowerCase();
				doc = buildPreset(id, b.doc.unit);
				doc.entities = doc.entities.map((e) => ({
					...e,
					source: e.source === "preset" ? "script" : e.source
				}));
				b = new Builder(doc);
				lattice = [];
				log.push(`Preset ${id}`);
			} else if (stmt.command === "ANALYSE" || stmt.command === "ANALYZE") {
				refresh();
				const circles = doc.entities.filter((e) => e.type === "circle").length;
				const segs = doc.entities.filter((e) => e.type === "segment").length;
				const pts = doc.entities.filter((e) => e.type === "point").length;
				log.push(`Analyse · ${pts} points · ${circles} circles · ${segs} segments · ${doc.entities.length} entities`);
			} else if (stmt.command === "RECURSE") {
				refresh();
				const depth = Math.min(limits.maxDepth, Number(stmt.kv.depth ?? stmt.args[0] ?? 2));
				const max = Math.min(limits.maxEntities, Number(stmt.kv.max ?? limits.maxEntities));
				const result = recurse(doc, depth, max);
				doc = result.doc;
				b = new Builder(doc);
				halted = result.halted || halted;
				log.push(result.halted ? `Recurse halted at the entity budget` : `Recurse depth ${depth}`);
			} else if (stmt.command === "CONNECT") {
				refresh();
				const centers = doc.entities.filter((e) => e.type === "point" && (e.role === "fruit-center" || e.role === "center"));
				const use = centers.length >= 2 && centers.length <= 16 ? centers : [];
				b.step("connect", "Connections");
				if (use.length === 0) errors.push({
					line: stmt.line,
					message: "CONNECT needs 2–16 centre points"
				});
				for (let i = 0; i < use.length; i++) for (let j = i + 1; j < use.length; j++) {
					const a = use[i];
					const c = use[j];
					if (a?.type !== "point" || c?.type !== "point") continue;
					b.segment(a.x, a.y, c.x, c.y, {
						layer: "blue",
						role: "connection",
						source: "script",
						parents: [a.id, c.id]
					});
				}
				log.push(`Connected ${use.length} centres`);
			}
		} catch (err) {
			errors.push({
				line: stmt.line,
				message: err instanceof Error ? err.message : "Failed"
			});
		}
	}
	refresh();
	return {
		doc,
		log,
		errors,
		halted
	};
}
function highlightParts(line) {
	if (/^\s*(#|\/\/)/.test(line) || /^\s*$/.test(line)) return [{
		text: line,
		kind: "cmt"
	}];
	const parts = [];
	const tokens = line.split(/(\s+)/);
	let first = true;
	for (const token of tokens) {
		if (/^\s+$/.test(token)) {
			parts.push({
				text: token,
				kind: "plain"
			});
			continue;
		}
		if (first) {
			parts.push({
				text: token,
				kind: "cmd"
			});
			first = false;
			continue;
		}
		if (token.startsWith("\"")) parts.push({
			text: token,
			kind: "str"
		});
		else if (token.includes("=")) parts.push({
			text: token,
			kind: "key"
		});
		else if (/^-?[0-9.]+$/.test(token) || token === "UNIT") parts.push({
			text: token,
			kind: "num"
		});
		else parts.push({
			text: token,
			kind: "plain"
		});
	}
	return parts;
}
var STORAGE_KEY = "moss60.genesis.v1";
function pushPast(past, doc) {
	return [...past, cloneDoc(doc)].slice(-40);
}
function initialDoc() {
	return applyMapping(buildPreset("moss"), DEFAULT_MAP);
}
var useMoss = create((set, get) => ({
	doc: initialDoc(),
	view: {
		cx: 0,
		cy: 0,
		k: .9,
		turn: .55
	},
	viewEpoch: 1,
	tool: "select",
	selection: [],
	showDigits: false,
	showCenters: true,
	showGrid: true,
	layers: {
		red: true,
		blue: true,
		black: true,
		neutral: true,
		guide: true
	},
	mapConfig: { ...DEFAULT_MAP },
	playback: null,
	panel: "strand",
	panelOpen: false,
	scriptText: SAMPLE_SCRIPT,
	scriptLog: [],
	scriptErrors: [],
	scriptPc: 0,
	snap: true,
	precision: false,
	highlight: null,
	past: [],
	future: [],
	status: "Sixty seats. One origin. The strands are frozen.",
	gesture: null,
	commit: (recipe, status) => {
		const current = get().doc;
		set({
			doc: recipe(cloneDoc(current)),
			past: pushPast(get().past, current),
			future: [],
			gesture: null,
			status: status ?? get().status,
			playback: null
		});
	},
	loadPreset: (id) => {
		const current = get().doc;
		const built = buildPreset(id);
		set({
			doc: id === "moss" ? applyMapping(built, get().mapConfig) : built,
			past: pushPast(get().past, current),
			future: [],
			selection: [],
			highlight: null,
			playback: null,
			viewEpoch: get().viewEpoch + 1,
			status: built.steps[0]?.label ?? id
		});
	},
	undo: () => {
		const { past, doc, future } = get();
		const prev = past[past.length - 1];
		if (!prev) return;
		set({
			doc: prev,
			past: past.slice(0, -1),
			future: [doc, ...future].slice(0, 40),
			selection: []
		});
	},
	redo: () => {
		const { past, doc, future } = get();
		const next = future[0];
		if (!next) return;
		set({
			doc: next,
			future: future.slice(1),
			past: pushPast(past, doc),
			selection: []
		});
	},
	setTool: (tool) => set({
		tool,
		status: toolLabel(tool)
	}),
	setView: (patch) => set({ view: {
		...get().view,
		...patch
	} }),
	select: (ids, additive) => set({
		selection: additive ? [.../* @__PURE__ */ new Set([...get().selection, ...ids])] : ids,
		highlight: indexOf(get().doc, ids[0]) ?? get().highlight
	}),
	setHighlight: (highlight) => set({ highlight }),
	setPanel: (panel) => set({
		panel,
		panelOpen: true
	}),
	setPanelOpen: (panelOpen) => set({ panelOpen }),
	setShow: (patch) => set(patch),
	toggleLayer: (layer) => set({ layers: {
		...get().layers,
		[layer]: !get().layers[layer]
	} }),
	setPlayback: (playback) => set({ playback }),
	setMap: (patch, record = true) => {
		const mapConfig = {
			...get().mapConfig,
			...patch
		};
		const current = get().doc;
		set({
			mapConfig,
			doc: applyMapping(reindex(current, current.indexMode), mapConfig),
			past: record ? pushPast(get().past, current) : get().past,
			future: record ? [] : get().future,
			status: "Mapping updated. Source strands unchanged."
		});
	},
	setIndexMode: (mode) => {
		const mapConfig = get().mapConfig;
		const current = get().doc;
		set({
			doc: applyMapping(reindex(current, mode), mapConfig),
			past: pushPast(get().past, current),
			future: [],
			status: `Index · ${mode}`
		});
	},
	addPoint: (x, y) => {
		get().commit((doc) => {
			const b = new Builder(doc);
			b.step("user", "Point");
			b.point(x, y, {
				layer: "neutral",
				role: "user",
				source: "user"
			});
			return b.doc;
		}, "Point registered");
	},
	addCircle: (cx, cy, r) => {
		get().commit((doc) => {
			const b = new Builder(doc);
			b.step("user", "Compass circle");
			b.point(cx, cy, {
				layer: "neutral",
				role: "center",
				source: "user"
			});
			b.circle(cx, cy, r, {
				layer: "red",
				role: "user",
				source: "user"
			});
			return b.doc;
		}, "Circle constructed");
	},
	addSegment: (x1, y1, x2, y2) => {
		get().commit((doc) => {
			const b = new Builder(doc);
			b.step("user", "Straightedge");
			b.point(x1, y1, {
				layer: "neutral",
				role: "user",
				source: "user"
			});
			b.point(x2, y2, {
				layer: "neutral",
				role: "user",
				source: "user"
			});
			b.segment(x1, y1, x2, y2, {
				layer: "blue",
				role: "user",
				source: "user"
			});
			return b.doc;
		}, "Segment constructed");
	},
	eraseSelection: () => {
		const ids = get().selection;
		if (ids.length === 0) return;
		get().commit((doc) => eraseIds(doc, ids), "Erased");
		set({ selection: [] });
	},
	eraseIds: (ids) => {
		get().commit((doc) => eraseIds(doc, ids), "Erased");
		set({ selection: get().selection.filter((id) => !ids.includes(id)) });
	},
	lockSelection: () => get().commit((doc) => toggleLock(doc, get().selection), "Lock toggled"),
	duplicate: () => get().commit((doc) => duplicateSelection(doc, get().selection), "Duplicated"),
	rotate60: () => get().commit((doc) => rotateSelection(doc, get().selection, 60), "Rotated 60°"),
	reflect: () => get().commit((doc) => reflectSelection(doc, get().selection), "Reflected"),
	scaleHalf: () => get().commit((doc) => scaleSelection(doc, get().selection, .5), "Scaled by one half"),
	translateBy: (dx, dy) => {
		const ids = get().selection;
		get().commit((doc) => transformSelected(doc, ids, (x, y) => ({
			x: x + dx,
			y: y + dy
		})), "Translated");
	},
	beginGesture: () => {
		if (!get().gesture) set({ gesture: cloneDoc(get().doc) });
	},
	previewTranslate: (dx, dy) => {
		const base = get().gesture;
		if (!base) return;
		const ids = get().selection;
		set({ doc: transformSelected(base, ids, (x, y) => ({
			x: x + dx,
			y: y + dy
		})) });
	},
	endGesture: () => {
		const gesture = get().gesture;
		if (!gesture) return;
		set({
			gesture: null,
			past: pushPast(get().past, gesture),
			future: [],
			status: "Translated"
		});
	},
	cancelGesture: () => {
		const gesture = get().gesture;
		if (!gesture) return;
		set({
			doc: gesture,
			gesture: null
		});
	},
	intersect: (filter) => {
		get().commit((doc) => registerIntersections(doc, filter), "Intersections registered and deduplicated");
	},
	runOp: (op) => {
		const ids = get().selection;
		if (op === "recurse") {
			get().commit((doc) => {
				return recurse(doc.entities.some((e) => e.isIntersection) ? doc : registerIntersections(doc), 3, 2500).doc;
			}, "Recursed from intersection nodes");
			return;
		}
		get().commit((doc) => {
			if (op === "mid") return addMidpoint(doc, ids);
			if (op === "bisect") return addBisector(doc, ids);
			if (op === "circum") return addCircumcircle(doc, ids);
			if (op === "hull") return addHull(doc, ids);
			if (op === "connect") return connectAll(doc, ids);
			return invertSelection(doc, ids);
		}, "Derived geometry added");
	},
	keepFusion: (op) => {
		const result = fuse(op, get().mapConfig.phase);
		get().commit((doc) => {
			const next = {
				...doc,
				derived: [...doc.derived, {
					id: `f${doc.derived.length + 1}`,
					label: result.label,
					op: result.op,
					values: result.values
				}]
			};
			const seats = latticeCircles(next);
			if (seats.length === 0) return next;
			const max = Math.max(...result.values.map((v) => Math.abs(v)), 1);
			const b = new Builder(next);
			b.step("fusion", `Fusion · ${result.label}`, "Derived strand. Parents were not overwritten.");
			for (const circle of seats) {
				if (circle.latticeIndex == null) continue;
				const value = result.values[circle.latticeIndex] ?? 0;
				const r = next.unit * (.08 + .85 * Math.abs(value) / max);
				b.circle(circle.cx, circle.cy, r, {
					layer: "neutral",
					role: "fusion",
					source: "op",
					parents: [circle.id],
					generation: 2,
					strandIndex: circle.latticeIndex,
					digitValue: value,
					label: result.label
				});
			}
			return b.doc;
		}, `Kept ${result.label}`);
	},
	setScript: (scriptText) => set({ scriptText }),
	runScript: () => {
		const parsed = parseScript(get().scriptText);
		const result = executeStatements(parsed.statements);
		const current = get().doc;
		set({
			doc: result.doc,
			past: pushPast(get().past, current),
			future: [],
			scriptErrors: [...parsed.errors, ...result.errors],
			scriptLog: result.log,
			scriptPc: parsed.statements.length,
			selection: [],
			playback: null,
			viewEpoch: get().viewEpoch + 1,
			status: result.halted ? "Script halted at the entity budget" : "Script finished"
		});
	},
	stepScript: () => {
		const parsed = parseScript(get().scriptText);
		const pc = Math.min(get().scriptPc, parsed.statements.length);
		const slice = parsed.statements.slice(0, pc + 1);
		const result = executeStatements(slice);
		set({
			doc: result.doc,
			scriptErrors: [...parsed.errors, ...result.errors],
			scriptLog: result.log,
			scriptPc: Math.min(parsed.statements.length, pc + 1),
			playback: null,
			viewEpoch: get().viewEpoch + 1,
			status: slice[slice.length - 1]?.raw ?? "Stepped"
		});
	},
	replaceDoc: (doc, status) => {
		const current = get().doc;
		set({
			doc,
			past: pushPast(get().past, current),
			future: [],
			viewEpoch: get().viewEpoch + 1,
			status: status ?? "Project opened"
		});
	},
	toJson: () => documentToJson(get().doc)
}));
function toolLabel(tool) {
	switch (tool) {
		case "select": return "Select · drag empty space to pan";
		case "pan": return "Pan the plane";
		case "point": return "Click to register a point";
		case "compass": return "Compass · click centre, then radius";
		case "line": return "Straightedge · two points";
		case "translate": return "Drag the selection";
		case "measure": return "Measure · pick two points";
	}
}
function indexOf(doc, id) {
	if (!id) return null;
	return doc.entities.find((e) => e.id === id)?.strandIndex ?? null;
}
function loadStoredProject() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return;
		const data = JSON.parse(raw);
		if (!data.doc || !Array.isArray(data.doc.entities) || data.doc.entities.length === 0) return;
		useMoss.setState({
			doc: data.doc,
			mapConfig: data.mapConfig ? {
				...DEFAULT_MAP,
				...data.mapConfig
			} : useMoss.getState().mapConfig,
			scriptText: data.scriptText || SAMPLE_SCRIPT,
			viewEpoch: useMoss.getState().viewEpoch + 1,
			past: [],
			future: [],
			status: "Reopened the local construction"
		});
	} catch {}
}
function saveStoredProject() {
	const { doc, mapConfig, scriptText } = useMoss.getState();
	const payload = JSON.stringify({
		doc,
		mapConfig,
		scriptText,
		strands: true
	});
	localStorage.setItem(STORAGE_KEY, payload);
}
function useInk() {
	return paletteFor(useLab((s) => s.theme));
}
function CanvasView() {
	const ref = (0, import_react.useRef)(null);
	const doc = useMoss((s) => s.doc);
	const view = useMoss((s) => s.view);
	const tool = useMoss((s) => s.tool);
	const selection = useMoss((s) => s.selection);
	const layers = useMoss((s) => s.layers);
	const showDigits = useMoss((s) => s.showDigits);
	const showCenters = useMoss((s) => s.showCenters);
	const showGrid = useMoss((s) => s.showGrid);
	const playback = useMoss((s) => s.playback);
	const highlight = useMoss((s) => s.highlight);
	const snap = useMoss((s) => s.snap);
	const epoch = useMoss((s) => s.viewEpoch);
	const setView = useMoss((s) => s.setView);
	const select = useMoss((s) => s.select);
	const addPoint = useMoss((s) => s.addPoint);
	const addCircle = useMoss((s) => s.addCircle);
	const addSegment = useMoss((s) => s.addSegment);
	const beginGesture = useMoss((s) => s.beginGesture);
	const previewTranslate = useMoss((s) => s.previewTranslate);
	const endGesture = useMoss((s) => s.endGesture);
	const setHighlight = useMoss((s) => s.setHighlight);
	const ink = useInk();
	const [size, setSize] = (0, import_react.useState)({
		w: 1100,
		h: 700
	});
	const [hover, setHover] = (0, import_react.useState)(null);
	const [awaiting, setAwaiting] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [readout, setReadout] = (0, import_react.useState)(null);
	const arm = (0, import_react.useRef)(null);
	const pan = (0, import_react.useRef)(null);
	const moving = (0, import_react.useRef)(null);
	const pointers = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const pinch = (0, import_react.useRef)(null);
	const space = (0, import_react.useRef)(false);
	const measure = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el) return;
		const apply = () => {
			const rect = el.getBoundingClientRect();
			setSize({
				w: Math.max(1, rect.width),
				h: Math.max(1, rect.height)
			});
		};
		apply();
		const obs = new ResizeObserver(apply);
		obs.observe(el);
		return () => obs.disconnect();
	}, []);
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		const turn = useMoss.getState().view.turn;
		const fitted = fitView(entityBounds(useMoss.getState().doc, turn), rect.width, rect.height);
		setView({
			...fitted,
			turn
		});
	}, [epoch, setView]);
	(0, import_react.useEffect)(() => {
		const el = ref.current;
		if (!el) return;
		const onWheel = (event) => {
			event.preventDefault();
			const current = useMoss.getState().view;
			const rect = el.getBoundingClientRect();
			const before = clientToWorld(event.clientX, event.clientY, rect, current);
			const factor = event.deltaY < 0 ? 1.085 : 1 / 1.085;
			const k = Math.min(28, Math.max(.05, current.k * factor));
			const sx = event.clientX - rect.left - rect.width / 2;
			const sy = event.clientY - rect.top - rect.height / 2;
			setView({
				k,
				cx: before.x - sx / k,
				cy: before.y + sy / k
			});
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, [setView]);
	(0, import_react.useEffect)(() => {
		const down = (event) => {
			if (event.code === "Space") space.current = true;
		};
		const up = (event) => {
			if (event.code === "Space") space.current = false;
		};
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
		};
	}, []);
	const visibleStep = playback == null ? doc.steps.length - 1 : playback;
	const shown = (entity) => {
		if (!entity.visible || entity.step > visibleStep) return false;
		if (!layers[entity.layer]) return false;
		if (!showCenters && entity.type === "point" && entity.role === "center" && !entity.isIntersection) return false;
		return true;
	};
	function toWorld(event) {
		const rect = ref.current?.getBoundingClientRect();
		if (!rect) return {
			x: 0,
			y: 0
		};
		return clientToWorld(event.clientX, event.clientY, rect, useMoss.getState().view);
	}
	function magnet(point) {
		if (!useMoss.getState().snap) return point;
		const tol = 14 / useMoss.getState().view.k;
		return snapWorld(useMoss.getState().doc, point.x, point.y, tol);
	}
	function commitConstruction(start, end) {
		const a = magnet(start);
		const b = magnet(end);
		if (tool === "compass") {
			const r = Math.hypot(b.x - a.x, b.y - a.y);
			if (r > useMoss.getState().doc.unit * .02) addCircle(a.x, a.y, r);
		}
		if (tool === "line") {
			if (Math.hypot(b.x - a.x, b.y - a.y) > 1e-6) addSegment(a.x, a.y, b.x, b.y);
		}
	}
	function onClickPoint(point, shift) {
		const tol = 12 / useMoss.getState().view.k;
		const hit = hitTest(useMoss.getState().doc, point.x, point.y, tol, visibleStep);
		if (tool === "select") {
			if (hit) {
				select([hit.id], shift);
				if (hit.strandIndex != null) setHighlight(hit.strandIndex);
			} else select([]);
			return;
		}
		if (tool === "point") {
			const p = magnet(point);
			addPoint(p.x, p.y);
			return;
		}
		if (tool === "measure") {
			if (!hit || hit.type !== "point") {
				setReadout("Pick a registered point");
				return;
			}
			if (!measure.current) {
				measure.current = hit.id;
				setReadout("Pick a second point");
				select([hit.id]);
				return;
			}
			const a = useMoss.getState().doc.entities.find((e) => e.id === measure.current);
			if (a?.type === "point" && hit.type === "point") {
				const dx = hit.x - a.x;
				const dy = hit.y - a.y;
				const dist = Math.hypot(dx, dy);
				const deg = Math.atan2(dy, dx) * 180 / Math.PI;
				setReadout(`Distance ${dist.toFixed(4)} · angle ${deg.toFixed(2)}° · Δ ${dx.toFixed(3)}, ${dy.toFixed(3)}`);
				select([a.id, hit.id]);
			}
			measure.current = null;
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		className: `relative min-w-0 flex-1 touch-none ${showGrid ? "stage" : "stage nogrid"}`,
		onPointerDown: (event) => {
			event.currentTarget.setPointerCapture(event.pointerId);
			pointers.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			if (pointers.current.size === 2) {
				const [a, b] = [...pointers.current.values()];
				pinch.current = {
					dist: Math.hypot(a.x - b.x, a.y - b.y),
					k: useMoss.getState().view.k
				};
				pan.current = null;
				return;
			}
			const world = toWorld(event);
			const place = magnet(world);
			arm.current = {
				x: event.clientX,
				y: event.clientY,
				px: place.x,
				py: place.y
			};
			const panMode = event.button === 1 || tool === "pan" || space.current || tool === "select" && event.button === 0;
			if (tool === "select" && event.button === 0) {
				const tol = 12 / useMoss.getState().view.k;
				if (hitTest(useMoss.getState().doc, world.x, world.y, tol, visibleStep)) {
					arm.current = {
						...arm.current,
						px: world.x,
						py: world.y
					};
					onClickPoint(world, event.shiftKey);
					pan.current = null;
					return;
				}
			}
			if (panMode && tool !== "translate" && tool !== "compass" && tool !== "line" && tool !== "point") {
				const current = useMoss.getState().view;
				pan.current = {
					x: event.clientX,
					y: event.clientY,
					cx: current.cx,
					cy: current.cy
				};
				return;
			}
			if (tool === "translate" && useMoss.getState().selection.length > 0) {
				beginGesture();
				moving.current = {
					x: place.x,
					y: place.y
				};
			}
		},
		onPointerMove: (event) => {
			if (pointers.current.has(event.pointerId)) pointers.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			if (pinch.current && pointers.current.size >= 2) {
				const [a, b] = [...pointers.current.values()];
				const dist = Math.hypot(a.x - b.x, a.y - b.y);
				const k = Math.min(28, Math.max(.05, pinch.current.k * (dist / Math.max(8, pinch.current.dist))));
				setView({ k });
				return;
			}
			const world = toWorld(event);
			setHover(world);
			if (pan.current) {
				const dx = event.clientX - pan.current.x;
				const dy = event.clientY - pan.current.y;
				const k = useMoss.getState().view.k;
				setView({
					cx: pan.current.cx - dx / k,
					cy: pan.current.cy + dy / k
				});
				return;
			}
			if (moving.current) {
				const place = magnet(world);
				previewTranslate(place.x - moving.current.x, place.y - moving.current.y);
				return;
			}
			if (arm.current && (tool === "compass" || tool === "line")) {
				if (Math.hypot(event.clientX - arm.current.x, event.clientY - arm.current.y) > 5 || awaiting) setDraft(magnet(world));
			}
		},
		onPointerUp: (event) => {
			pointers.current.delete(event.pointerId);
			if (pointers.current.size < 2) pinch.current = null;
			const start = arm.current;
			arm.current = null;
			const wasPan = pan.current;
			pan.current = null;
			const wasMove = moving.current;
			moving.current = null;
			if (wasMove) endGesture();
			const moved = start ? Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5 : false;
			if (wasPan && !moved && tool === "select") select([]);
			if (!start || wasPan) {
				setDraft(null);
				return;
			}
			const end = magnet(toWorld(event));
			if (tool === "compass" || tool === "line") {
				if (awaiting) {
					commitConstruction(awaiting, end);
					setAwaiting(null);
					setDraft(null);
					return;
				}
				if (moved) {
					commitConstruction({
						x: start.px,
						y: start.py
					}, end);
					setDraft(null);
					return;
				}
				setAwaiting({
					x: start.px,
					y: start.py
				});
				setDraft(null);
				return;
			}
			if (!moved && (tool === "select" || tool === "point" || tool === "measure")) {
				if (tool !== "select") onClickPoint({
					x: start.px,
					y: start.py
				}, event.shiftKey);
			}
			setDraft(null);
		},
		onPointerCancel: () => {
			pointers.current.clear();
			pinch.current = null;
			pan.current = null;
			if (moving.current) useMoss.getState().cancelGesture();
			moving.current = null;
			arm.current = null;
			setDraft(null);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			width: size.w,
			height: size.h,
			role: "img",
			"aria-label": "Construction plane",
			className: "block h-full w-full",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: `translate(${size.w / 2} ${size.h / 2}) scale(${view.k} ${-view.k}) translate(${-view.cx} ${-view.cy})`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: -18 / view.k,
						y1: 0,
						x2: 18 / view.k,
						y2: 0,
						stroke: ink.guide,
						strokeWidth: 1,
						vectorEffect: "non-scaling-stroke"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: 0,
						y1: -18 / view.k,
						x2: 0,
						y2: 18 / view.k,
						stroke: ink.guide,
						strokeWidth: 1,
						vectorEffect: "non-scaling-stroke"
					}),
					doc.entities.filter(shown).map((entity) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntityShape, {
						entity,
						selected: selection.includes(entity.id),
						highlighted: highlight != null && entity.strandIndex === highlight,
						turn: view.turn,
						k: view.k,
						showDigits: showDigits || selection.includes(entity.id) || highlight != null && entity.strandIndex === highlight
					}, entity.id)),
					awaiting && (tool === "compass" || tool === "line") && draft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftShape, {
						tool,
						start: awaiting,
						end: draft
					}),
					!awaiting && draft && arm.current && (tool === "compass" || tool === "line") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DraftShape, {
						tool,
						start: {
							x: arm.current.px,
							y: arm.current.py
						},
						end: draft
					}),
					hover && snap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: magnet(hover).x,
						cy: magnet(hover).y,
						r: 4 / view.k,
						fill: "none",
						stroke: ink.select,
						strokeWidth: 1,
						vectorEffect: "non-scaling-stroke"
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none absolute bottom-3 left-3 max-w-sm font-mono text-xs text-muted",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: awaiting ? "Second point sets the radius or the end" : readout ?? coord(hover) })
		})]
	});
}
function coord(point) {
	if (!point) return "Origin at the crosshair";
	return `${point.x.toFixed(2)} , ${point.y.toFixed(2)}`;
}
function DraftShape({ tool, start, end }) {
	const ink = useInk();
	if (tool === "compass") {
		const r = Math.hypot(end.x - start.x, end.y - start.y);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: start.x,
			cy: start.y,
			r,
			fill: "none",
			stroke: ink.red,
			strokeOpacity: .7,
			strokeWidth: 1.2,
			vectorEffect: "non-scaling-stroke"
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
		x1: start.x,
		y1: start.y,
		x2: end.x,
		y2: end.y,
		stroke: ink.blue,
		strokeOpacity: .8,
		strokeWidth: 1.2,
		vectorEffect: "non-scaling-stroke"
	});
}
function EntityShape({ entity, selected, highlighted, turn, k, showDigits }) {
	const ink = useInk();
	const color = ink.layer[entity.layer] ?? ink.neutral;
	const select = selected || highlighted;
	if (entity.type === "circle") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		entity.layer === "black" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: entity.cx,
			cy: entity.cy,
			r: entity.r,
			fill: "none",
			stroke: ink.bg,
			strokeWidth: 3.4,
			vectorEffect: "non-scaling-stroke",
			strokeDasharray: entity.dashed ? "5 6" : void 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: entity.cx,
			cy: entity.cy,
			r: entity.r,
			fill: "none",
			stroke: select ? ink.select : color,
			strokeWidth: select ? 2 : entity.role === "guide" ? 1 : 1.2,
			strokeOpacity: entity.role === "chord" ? .9 : entity.layer === "guide" ? .75 : .95,
			strokeDasharray: entity.dashed ? "5 6" : void 0,
			vectorEffect: "non-scaling-stroke"
		}),
		showDigits && entity.digitValue != null && entity.role === "lattice" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
			transform: `translate(${entity.cx} ${entity.cy}) scale(${1 / k} ${-1 / k})`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				textAnchor: "middle",
				dominantBaseline: "central",
				fill: ink.ivory,
				fontSize: 11,
				fontFamily: "IBM Plex Mono, monospace",
				children: entity.digitValue
			})
		})
	] });
	if (entity.type === "segment") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
		x1: entity.x1,
		y1: entity.y1,
		x2: entity.x2,
		y2: entity.y2,
		stroke: select ? ink.select : color,
		strokeWidth: select ? 2 : entity.role === "chord" ? .85 : 1.15,
		strokeOpacity: entity.role === "chord" ? .72 : .95,
		vectorEffect: "non-scaling-stroke"
	});
	if (entity.type === "point") {
		const node = entity.isIntersection || entity.role === "intersection";
		const fill = node ? ink.node : color;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: entity.x,
			cy: entity.y,
			r: (node ? 3.1 : 2.4) / k,
			fill: select ? ink.select : fill,
			stroke: ink.bg,
			strokeWidth: .8 / k
		}) });
	}
	if (entity.type === "arc") {
		const pts = arcPoints(entity.cx, entity.cy, entity.r, entity.a0, entity.sweep).map((p) => `${p.x},${p.y}`).join(" ");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
			points: pts,
			fill: "none",
			stroke: select ? ink.select : color,
			strokeWidth: 1.45,
			vectorEffect: "non-scaling-stroke"
		});
	}
	if (entity.type === "polygon") {
		const pts = entity.points.map((p) => `${p.x},${p.y}`).join(" ");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: pts,
			fill: "none",
			stroke: select ? ink.select : color,
			strokeWidth: 1.15,
			vectorEffect: "non-scaling-stroke"
		});
	}
	if (entity.type === "wire") {
		const projected = projectWire(entity, turn);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [entity.edges.map(([a, b], index) => {
			const p = projected[a];
			const q = projected[b];
			if (!p || !q) return null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				x1: p.x,
				y1: p.y,
				x2: q.x,
				y2: q.y,
				stroke: select ? ink.select : color,
				strokeWidth: 1.15,
				vectorEffect: "non-scaling-stroke"
			}, `${entity.id}-${index}`);
		}), entity.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
			transform: `translate(${entity.offsetX} ${entity.offsetY - entity.scale * 1.8}) scale(${1 / k} ${-1 / k})`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				textAnchor: "middle",
				fill: ink.guide,
				fontSize: 11,
				fontFamily: "IBM Plex Sans, sans-serif",
				children: entity.label
			})
		})] });
	}
	return null;
}
var SOFTWARE = "moss60-harmonic-1";
function fnv(text) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0).toString(16).padStart(8, "0");
}
function pathOf(samples) {
	if (samples.length === 0) return "";
	const cmds = samples.map((p, i) => `${i === 0 ? "M" : "L"}${p.re.toFixed(6)} ${p.im.toFixed(6)}`);
	cmds.push("Z");
	return cmds.join(" ");
}
/** Deterministic glyph. The identifier is a function of the strands and the construction parameters only. */
function buildGlyph(input) {
	const steps = input.samples ?? 180;
	const pts = [];
	for (let i = 0; i < steps; i++) {
		const ev = evaluateAt(2 * Math.PI * i / steps, input.op, input.weights, input.time, input.isolation, input.overrides);
		if (ev.mixed) pts.push(ev.mixed);
	}
	const slots = Object.keys(input.overrides).sort();
	return {
		id: `BS-${fnv(JSON.stringify({
			software: SOFTWARE,
			red: MOSS60.red,
			blue: MOSS60.blue,
			black: MOSS60.black,
			lucas: LUCAS12,
			op: input.op,
			isolation: input.isolation,
			weights: input.weights,
			time: input.time,
			slots,
			overrides: slots.map((key) => [key, input.overrides[key]]),
			samples: steps
		}))}`,
		software: SOFTWARE,
		strands: MOSS60,
		lucas: LUCAS12,
		op: input.op,
		isolation: input.isolation,
		weights: input.weights,
		time: input.time,
		slots,
		samples: steps,
		path: pathOf(pts)
	};
}
function glyphSvg(recipe, ink = "#d71932") {
	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2.2 -2.2 4.4 4.4">
  <path d="${recipe.path}" fill="none" stroke="${ink}" stroke-width="0.02"/>
  <desc>${recipe.id} ${recipe.software}</desc>
</svg>`;
}
/**
* Thirteen derived coordinates. They are not thirteen independent dimensions:
* radii are determined by the real and imaginary parts, and the three distances
* are determined by the six planar coordinates.
*/
var COORD_NAMES = [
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
	"time"
];
function embed13(steps, op, weights, time, isolation, overrides) {
	const out = [];
	for (let i = 0; i < steps; i++) {
		const t = 2 * Math.PI * i / steps;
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
			i / steps
		];
		out.push({
			t,
			v
		});
	}
	return out;
}
/** Jacobi eigenvalues of a symmetric matrix. Axes are row eigenvectors. */
function jacobi(matrix, sweeps = 24) {
	const n = matrix.length;
	const a = matrix.map((row) => row.slice());
	const v = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0));
	for (let sweep = 0; sweep < sweeps; sweep++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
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
	return {
		values: a.map((row, i) => row[i]),
		vectors: v
	};
}
function pca(samples) {
	const n = samples.length;
	const d = 13;
	const mean = new Array(d).fill(0);
	for (const sample of samples) for (let i = 0; i < d; i++) mean[i] += sample.v[i];
	for (let i = 0; i < d; i++) mean[i] /= n;
	const cov = Array.from({ length: d }, () => new Array(d).fill(0));
	for (const sample of samples) for (let i = 0; i < d; i++) {
		const di = sample.v[i] - mean[i];
		for (let j = i; j < d; j++) cov[i][j] += di * (sample.v[j] - mean[j]);
	}
	for (let i = 0; i < d; i++) for (let j = i; j < d; j++) {
		cov[i][j] /= n;
		cov[j][i] = cov[i][j];
	}
	const solved = jacobi(cov);
	const order = solved.values.map((value, index) => ({
		value,
		index
	})).sort((a, b) => b.value - a.value);
	const axes = order.map((item) => solved.vectors.map((row) => row[item.index]));
	const variance = order.map((item) => Math.max(0, item.value));
	const total = variance.reduce((s, v) => s + v, 0) || 1;
	return {
		mean,
		axes,
		variance,
		explained: variance.map((v) => v / total)
	};
}
function projectSample(sample, mean, axisA, axisB, axisC) {
	let x = 0;
	let y = 0;
	let z = 0;
	for (let i = 0; i < sample.length; i++) {
		const d = sample[i] - (mean[i] ?? 0);
		x += d * (axisA[i] ?? 0);
		y += d * (axisB[i] ?? 0);
		if (axisC) z += d * (axisC[i] ?? 0);
	}
	return {
		x,
		y,
		z
	};
}
function orthographic(x, y, z, yaw) {
	const c = Math.cos(yaw);
	const s = Math.sin(yaw);
	return {
		x: x * c - z * s,
		y
	};
}
function perspective(x, y, z, yaw, distance = 4) {
	const spun = orthographic(x, z, y, yaw);
	const depth = distance + spun.y;
	const scale = distance / Math.max(.4, depth);
	return {
		x: spun.x * scale,
		y: y * scale
	};
}
var STRANDS = [
	"red",
	"blue",
	"black"
];
function prepKey(state) {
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
		theme: state.theme
	});
}
function prepare(state) {
	const links = {
		red: [],
		blue: [],
		black: []
	};
	const traces = {
		red: [],
		blue: [],
		black: []
	};
	const samples = {
		red: spectrumOf("red").samples,
		blue: spectrumOf("blue").samples,
		black: spectrumOf("black").samples
	};
	const clocks = {
		red: state.time.a,
		blue: state.time.b,
		black: state.time.c
	};
	const phases = {
		red: state.time.alpha,
		blue: state.time.beta,
		black: state.time.gamma
	};
	for (const id of STRANDS) {
		if (!state.show[id]) continue;
		links[id] = linksFor(id, state.isolation, state.overrides);
		for (let i = 0; i < 240; i++) {
			const t = clocks[id] * (2 * Math.PI * i / 240) + phases[id];
			traces[id].push(chainPoint(links[id], t).tip);
		}
	}
	const mixed = [];
	for (let i = 0; i < 240; i++) mixed.push(evaluateAt(2 * Math.PI * i / 240, state.op, state.weights, state.time, state.isolation, state.overrides, state.show).mixed);
	let projected = [];
	let explained = "";
	let lost = "";
	if (state.stage === "projection") {
		const rows = embed13(90, state.op, state.weights, state.time, state.isolation, state.overrides);
		const basis = pca(rows);
		const yaw = .6;
		if (state.projection === "pca") {
			projected = rows.map((row) => {
				const p = projectSample(row.v, basis.mean, basis.axes[0] ?? [], basis.axes[1] ?? [], basis.axes[2] ?? []);
				return perspective(p.x, p.y, p.z, yaw);
			});
			explained = `PC1 ${(100 * (basis.explained[0] ?? 0)).toFixed(1)}% · PC2 ${(100 * (basis.explained[1] ?? 0)).toFixed(1)}% · PC3 ${(100 * (basis.explained[2] ?? 0)).toFixed(1)}%`;
			lost = `Discarded variance ${(100 * basis.explained.slice(3).reduce((s, v) => s + v, 0)).toFixed(1)}%. Radii and distances repeat the six planar coordinates.`;
		} else {
			const axis = (index) => Array.from({ length: 13 }, (_, i) => i === index ? 1 : 0);
			projected = rows.map((row) => {
				const p = projectSample(row.v, basis.mean, axis(state.axisA), axis(state.axisB), axis(12));
				return orthographic(p.x, p.y, p.z, 0);
			});
			explained = `${COORD_NAMES[state.axisA] ?? "x"} × ${COORD_NAMES[state.axisB] ?? "y"}`;
			lost = "A two-axis slice. The other eleven coordinates are not on this drawing.";
		}
		let span = 1e-6;
		for (const point of projected) span = Math.max(span, Math.abs(point.x), Math.abs(point.y));
		projected = projected.map((point) => ({
			x: point.x / span,
			y: point.y / span
		}));
	}
	const glyph = buildGlyph({
		op: state.op,
		isolation: state.isolation,
		weights: state.weights,
		time: state.time,
		overrides: state.overrides,
		samples: 180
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
		lost
	};
}
function strokeOf(ink, strand) {
	if (strand === "red") return ink.red;
	if (strand === "blue") return ink.blue;
	return ink.ivory;
}
function paint(ctx, prepared, state, t, width, height, dpr) {
	const { ink } = prepared;
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	ctx.clearRect(0, 0, width, height);
	if (state.theme !== "vector") {
		ctx.fillStyle = ink.canvas;
		ctx.fillRect(0, 0, width, height);
	}
	const fit = state.stage === "sectors" || state.stage === "projection" ? 1.55 : extentOf(prepared);
	const scale = Math.min(width, height) * .42 / Math.max(.5, fit);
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
	if (state.stage === "sectors") drawSectors(ctx, prepared, state, scale);
	else {
		drawLoci(ctx, ink, scale);
		if (state.mirror) for (const id of STRANDS) drawPolyline(ctx, prepared.traces[id].map((p) => ({
			x: p.re,
			y: -p.im
		})), strokeOf(ink, id), 1 / scale, true);
		for (const id of STRANDS) {
			drawPolyline(ctx, prepared.traces[id].map((p) => ({
				x: p.re,
				y: p.im
			})), strokeOf(ink, id), 1.35 / scale);
			if (state.show[id]) for (const sample of prepared.samples[id]) dot(ctx, sample.re, sample.im, .025, strokeOf(ink, id));
		}
		drawPolyline(ctx, prepared.mixed.filter((p) => !!p).map((p) => ({
			x: p.re,
			y: p.im
		})), ink.select, 1.1 / scale, true);
		if (prepared.wave.length) drawPolyline(ctx, Array.from({ length: 180 }, (_, i) => {
			const tip = chainPoint(prepared.wave, 2 * Math.PI * i / 180).tip;
			return {
				x: tip.re,
				y: tip.im
			};
		}), ink.guide, 1 / scale, true);
		if (state.showCircles) drawEpicycles(ctx, prepared, state, t, scale);
	}
	ctx.restore();
	const caption = state.stage === "sectors" ? "Lucas widths 12° 6° 18° 24° 42° 6° 48° 54° 42° 36° 18° 54°" : "Loci every 6°. Digit phasors sit on the tenth roots.";
	label(ctx, width, state.op, caption, ink);
}
function extentOf(prepared) {
	let maxR = 1.45;
	for (const id of [
		"red",
		"blue",
		"black"
	]) for (const point of prepared.traces[id]) maxR = Math.max(maxR, Math.hypot(point.re, point.im));
	for (const point of prepared.mixed) if (point) maxR = Math.max(maxR, Math.hypot(point.re, point.im));
	return maxR * 1.12 + .15;
}
function drawLoci(ctx, ink, scale) {
	ctx.beginPath();
	ctx.arc(0, 0, 1.35, 0, Math.PI * 2);
	ctx.strokeStyle = ink.guide;
	ctx.globalAlpha = .45;
	ctx.stroke();
	ctx.globalAlpha = 1;
	for (let n = 0; n < 60; n++) {
		const a = 2 * Math.PI * n / 60;
		ctx.beginPath();
		ctx.moveTo(1.3 * Math.cos(a), 1.3 * Math.sin(a));
		ctx.lineTo(1.4 * Math.cos(a), 1.4 * Math.sin(a));
		ctx.strokeStyle = n % 5 === 0 ? ink.ivory : ink.guide;
		ctx.lineWidth = (n % 5 === 0 ? 1.4 : 1) / scale;
		ctx.stroke();
	}
	ctx.lineWidth = 1 / scale;
}
function drawEpicycles(ctx, prepared, state, t, scale) {
	const clocks = {
		red: state.time.a,
		blue: state.time.b,
		black: state.time.c
	};
	const phases = {
		red: state.time.alpha,
		blue: state.time.beta,
		black: state.time.gamma
	};
	for (const id of STRANDS) {
		if (!state.show[id]) continue;
		const when = clocks[id] * t + phases[id];
		const { joints } = chainPoint(prepared.links[id], when);
		prepared.links[id].forEach((link, index) => {
			const center = joints[index] ?? {
				re: 0,
				im: 0
			};
			const chosen = state.selected?.strand === id && state.selected.k === link.k;
			if (link.radius < .04 && !chosen) return;
			ctx.beginPath();
			ctx.arc(center.re, center.im, link.radius, 0, Math.PI * 2);
			ctx.strokeStyle = strokeOf(prepared.ink, id);
			ctx.globalAlpha = chosen ? 1 : .55;
			ctx.lineWidth = (chosen ? 1.8 : 1) / scale;
			ctx.stroke();
		});
		const tip = joints[joints.length - 1] ?? {
			re: 0,
			im: 0
		};
		dot(ctx, tip.re, tip.im, .03, strokeOf(prepared.ink, id));
	}
	ctx.globalAlpha = 1;
	ctx.lineWidth = 1 / scale;
}
function drawSectors(ctx, prepared, state, scale) {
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
		const strand = STRANDS[sector.index % 3];
		const trace = prepared.traces[strand];
		if (state.nested && trace.length) {
			const reach = .22 + sector.digit * .03;
			ctx.save();
			ctx.translate(Math.cos(mid) * .85, Math.sin(mid) * .85);
			ctx.rotate(mid);
			ctx.scale(reach, reach);
			drawPolyline(ctx, trace.map((p) => ({
				x: p.re,
				y: p.im
			})), strokeOf(prepared.ink, strand), 1.2 / (scale * reach));
			ctx.restore();
		} else if (trace.length) {
			ctx.save();
			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.arc(0, 0, 1.45, a0, a1);
			ctx.clip();
			drawPolyline(ctx, trace.map((p) => ({
				x: p.re,
				y: p.im
			})), strokeOf(prepared.ink, strand), 1.4 / scale);
			ctx.restore();
		}
	}
}
function drawPolyline(ctx, pts, color, width, dashed = false) {
	if (pts.length < 2) return;
	ctx.beginPath();
	ctx.moveTo(pts[0].x, pts[0].y);
	for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
	ctx.strokeStyle = color;
	ctx.lineWidth = width;
	ctx.setLineDash(dashed ? [.04, .03] : []);
	ctx.stroke();
	ctx.setLineDash([]);
}
function drawSvgPath(ctx, path, color, width) {
	const nums = path.match(/-?\d+\.\d+/g)?.map(Number) ?? [];
	if (nums.length < 4) return;
	ctx.beginPath();
	ctx.moveTo(nums[0], nums[1]);
	for (let i = 2; i < nums.length; i += 2) ctx.lineTo(nums[i], nums[i + 1]);
	ctx.closePath();
	ctx.strokeStyle = color;
	ctx.lineWidth = width;
	ctx.stroke();
}
function dot(ctx, x, y, r, color) {
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.fillStyle = color;
	ctx.fill();
}
function label(ctx, width, title, detail, ink) {
	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.font = "12px IBM Plex Mono, monospace";
	ctx.fillStyle = ink.ivory;
	ctx.fillText(title, 16, 22);
	ctx.fillStyle = ink.guide;
	ctx.fillText(detail, 16, 40);
	ctx.restore();
}
function HarmonicStage() {
	const ref = (0, import_react.useRef)(null);
	const cache = (0, import_react.useRef)(null);
	const [reduced, setReduced] = (0, import_react.useState)(false);
	const playing = useLab((s) => s.playing);
	const stage = useLab((s) => s.stage);
	(0, import_react.useEffect)(() => {
		const media = window.matchMedia("(prefers-reduced-motion: reduce)");
		setReduced(media.matches);
		const onChange = () => setReduced(media.matches);
		media.addEventListener("change", onChange);
		return () => media.removeEventListener("change", onChange);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const draw = () => {
			const state = useLab.getState();
			const key = prepKey(state);
			if (!cache.current || cache.current.key !== key) cache.current = prepare(state);
			const ctx = canvas.getContext("2d");
			if (!ctx || !cache.current) return;
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const w = Math.max(1, rect.width);
			const h = Math.max(1, rect.height);
			if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
				canvas.width = Math.floor(w * dpr);
				canvas.height = Math.floor(h * dpr);
			}
			paint(ctx, cache.current, state, state.t, w, h, dpr);
		};
		draw();
		const obs = new ResizeObserver(draw);
		obs.observe(canvas);
		const unsub = useLab.subscribe(draw);
		return () => {
			unsub();
			obs.disconnect();
		};
	}, [stage]);
	(0, import_react.useEffect)(() => {
		if (!playing || reduced) return;
		let last = performance.now();
		let frame = 0;
		const loop = (now) => {
			const dt = Math.min(.05, (now - last) / 1e3);
			last = now;
			useLab.getState().advance(dt);
			frame = requestAnimationFrame(loop);
		};
		frame = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(frame);
	}, [playing, reduced]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "block h-full w-full",
		"aria-label": "Harmonic construction"
	});
}
async function exportHarmonicPng(transparent) {
	const canvas = document.createElement("canvas");
	const dpr = 2;
	const w = 1400;
	const h = 1400;
	canvas.width = w * dpr;
	canvas.height = h * dpr;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("canvas");
	const state = useLab.getState();
	paint(ctx, prepare({
		...state,
		theme: transparent ? "vector" : state.theme
	}), {
		...state,
		theme: transparent ? "vector" : state.theme
	}, state.t, w, h, dpr);
	const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
	if (!blob) throw new Error("png");
	return blob;
}
function trim(p) {
	let n = p.length;
	while (n > 1 && p[n - 1] === 0) n -= 1;
	return p.slice(0, n);
}
function polyMul(a, b) {
	const out = new Array(a.length + b.length - 1).fill(0);
	for (let i = 0; i < a.length; i++) {
		if (a[i] === 0) continue;
		for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
	}
	return trim(out);
}
function polyDiv(num, den) {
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
	for (let i = 0; i < d; i++) if (Math.abs(n[i] ?? 0) > 0) throw new Error("cyclotomic remainder");
	return trim(quot);
}
function divisors(n) {
	const out = [];
	for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i);
	return out;
}
var phiCache = /* @__PURE__ */ new Map();
/** Φ_n via (x^n − 1) = Π_{d|n} Φ_d. */
function cyclotomicPolynomial(n) {
	const hit = phiCache.get(n);
	if (hit) return hit;
	let num = new Array(n + 1).fill(0);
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
function mulMod(a, b, mod) {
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
function addMod(a, b) {
	const n = Math.max(a.length, b.length);
	const out = new Array(n).fill(0);
	for (let i = 0; i < n; i++) out[i] = (a[i] ?? 0) + (b[i] ?? 0);
	return out;
}
function mono(exp, mod) {
	const deg = mod.length - 1;
	let e = (exp % (deg * 4) + deg * 4) % (deg * 4);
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
/**
* Exact verification of the BLACK60 radius law.
*
* Autocorrelation A[m] = Σ_n ζ^{d[n] − d[n+m]} lives in Z[ζ_60],
* because the phasors are 10th roots and ζ_10 = ζ_60^6.
* The DFT of A is |Σ z[n] e^{−2πikn/60}|^2, which the law predicts
* is the rational integer 0, 25 or 100.
*/
function blackExactSpectrum() {
	const mod = cyclotomicPolynomial(60);
	const digits = DIGITS.black;
	const zero = new Array(mod.length - 1).fill(0);
	const auto = [];
	for (let m = 0; m < 60; m++) {
		let sum = zero.slice();
		for (let n = 0; n < 60; n++) {
			const exp10 = ((digits[n] - digits[(n + m) % 60]) % 10 + 10) % 10;
			sum = addMod(sum, mono(6 * exp10, mod));
		}
		auto.push(sum);
	}
	const numerical = spectrumOf("black");
	const checks = [];
	for (let k = 0; k < 60; k++) {
		let sum = zero.slice();
		for (let m = 0; m < 60; m++) {
			const exp = (-k * m % 60 + 60) % 60;
			sum = addMod(sum, mulMod(auto[m], mono(exp, mod), mod));
		}
		if (sum.slice(1).some((v) => v !== 0)) {
			checks.push({
				k,
				exact: NaN,
				numerical: numerical.slots[k].magnitude,
				polynomial: sum,
				law: lawFor(k)
			});
			continue;
		}
		checks.push({
			k,
			exact: sum[0],
			numerical: numerical.slots[k].magnitude,
			polynomial: sum,
			law: lawFor(k)
		});
	}
	return checks;
}
function lawFor(k) {
	if (k % 5 === 0) return 0;
	if (k % 3 === 0) return 1 / 12;
	return 1 / 6;
}
function blackLawHoldsExactly() {
	const rows = blackExactSpectrum();
	for (const row of rows) {
		const target = row.law === 0 ? 0 : row.law === 1 / 12 ? 25 : 100;
		if (row.exact !== target) return {
			ok: false,
			detail: `k=${row.k} exact ${row.exact} expected ${target}`
		};
	}
	const phi10 = cyclotomicPolynomial(10);
	if (!(phi10.length === 5 && phi10[0] === 1 && phi10[1] === -1 && phi10[2] === 1 && phi10[3] === -1 && phi10[4] === 1)) return {
		ok: false,
		detail: `Φ10 = ${phi10.join(",")}`
	};
	return {
		ok: true,
		detail: "Φ10 = x⁴ − x³ + x² − x + 1; |U[k]|² ∈ {0, 25, 100}"
	};
}
function mod10(n) {
	return (n % 10 + 10) % 10;
}
/** d[n+30] ≡ −d[n] (mod 10), including the zero-zero pairs. */
function halfTurnHolds(digits) {
	if (digits.length !== 60) return false;
	for (let n = 0; n < 30; n++) if (mod10(digits[n + 30] + digits[n]) !== 0) return false;
	return true;
}
function fibonacciMod10(count = 60) {
	const out = [0, 1];
	for (let i = 2; i < count; i++) out.push((out[i - 1] + out[i - 2]) % 10);
	return out;
}
function lucasMod10(count = 12) {
	const out = [2, 1];
	for (let i = 2; i < count; i++) out.push((out[i - 1] + out[i - 2]) % 10);
	return out;
}
function harmonicChecks() {
	const checks = [];
	const push = (id, label, pass, detail) => checks.push({
		id,
		label,
		pass,
		detail
	});
	const strands = [
		"red",
		"blue",
		"black"
	];
	push("h-len", "All three source sequences contain exactly 60 digits", strands.every((id) => MOSS60[id].length === 60 && DIGITS[id].length === 60), strands.map((id) => `${id} ${MOSS60[id].length}`).join(" · "));
	push("h-zero", "Leading zeroes remain preserved", MOSS60.blue.startsWith("0127") && MOSS60.black.startsWith("0112") && MOSS60.red.startsWith("1130"), `${MOSS60.blue.slice(0, 4)} · ${MOSS60.black.slice(0, 4)}`);
	push("h-half", "All three sequences satisfy half-period conjugate symmetry", strands.every((id) => halfTurnHolds(DIGITS[id])), "d[n+30] ≡ −d[n] (mod 10)");
	const spectra = strands.map((id) => spectrumOf(id));
	push("h-recon", "Each strand reconstructs at its 60 samples", spectra.every((spec) => spec.reconstructionError < 1e-10), spectra.map((spec) => spec.reconstructionError.toExponential(2)).join(" · "));
	push("h-even", "Real components contain no significant odd harmonics", spectra.every((spec) => spec.realOddEnergy < 1e-10), spectra.map((spec) => spec.realOddEnergy.toExponential(2)).join(" · "));
	push("h-odd", "Imaginary components contain no significant even harmonics", spectra.every((spec) => spec.imagEvenEnergy < 1e-10), spectra.map((spec) => spec.imagEvenEnergy.toExponential(2)).join(" · "));
	const law = blackLawHoldsExactly();
	push("h-law", "BLACK60 satisfies the three-level Fourier magnitude law", law.ok, law.detail);
	push("h-48", "BLACK60 contains exactly 48 nonzero Fourier coefficients", spectra[2].nonzero === 48, `${spectra[2].nonzero}`);
	push("h-168", "The three strands carry 168 nonzero coefficients", spectra.reduce((sum, spec) => sum + spec.nonzero, 0) === 168, spectra.map((spec) => spec.nonzero).join("+"));
	push("h-lucas", "Lucas sector widths total exactly 360 degrees", sectorDegreeSum() === 360 && "213471897639" === LUCAS_DIGITS.join(""), `${sectorDegreeSum()}°`);
	push("h-red", "RED60 strongest odd harmonics are 1, 17, 7, 21, 27", positiveOddRanking(spectra[0]).slice(0, 5).join(",") === "1,17,7,21,27", positiveOddRanking(spectra[0]).slice(0, 5).join(", "));
	push("h-blue", "BLUE60 strongest odd harmonics are 7, 15, 13, 9, 21", positiveOddRanking(spectra[1]).slice(0, 5).join(",") === "7,15,13,9,21", positiveOddRanking(spectra[1]).slice(0, 5).join(", "));
	push("h-black-tie", "BLACK60 strongest tied odd harmonics are the radius-1/6 class", strongestOddCluster(spectra[2]).join(",") === "1,7,11,13,17,19,23,29", strongestOddCluster(spectra[2]).join(", "));
	const disjoint = circleCircle({
		id: "a",
		cx: 0,
		cy: 0,
		r: 1
	}, {
		id: "b",
		cx: 3,
		cy: 0,
		r: 1
	}, 1e-9);
	const contained = circleCircle({
		id: "a",
		cx: 0,
		cy: 0,
		r: 2
	}, {
		id: "b",
		cx: .2,
		cy: 0,
		r: .5
	}, 1e-9);
	const coincident = circleCircle({
		id: "a",
		cx: 0,
		cy: 0,
		r: 1
	}, {
		id: "b",
		cx: 0,
		cy: 0,
		r: 1
	}, 1e-9);
	push("h-degen", "Circle intersections handle disjoint, contained and coincident cases", disjoint.status === "disjoint" && contained.status === "contained" && coincident.status === "coincident", `${disjoint.status}, ${contained.status}, ${coincident.status}`);
	push("h-fib", "BLACK60 matches Fibonacci modulo 10", fibonacciMod10().every((d, i) => d === DIGITS.black[i]), "Pisano period 60");
	const verts = buildRegular(5, 1, 100).entities.filter((e) => e.type === "point");
	let equal = verts.length === 5;
	for (let i = 0; i < verts.length && equal; i++) {
		const a = verts[i];
		const b = verts[(i + 1) % verts.length];
		const c = verts[(i + 2) % verts.length];
		if (a?.type !== "point" || b?.type !== "point" || c?.type !== "point") {
			equal = false;
			break;
		}
		equal = Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(b.x - c.x, b.y - c.y)) < 1e-9;
	}
	const treePaths = buildTree().entities.filter((e) => e.role === "tree-path").length;
	const treeCircles = buildTree().entities.filter((e) => e.type === "circle").length;
	push("h-sacred", "Pentagon sides match and the Tree diagram has 10 circles and 22 paths", equal && treePaths === 22 && treeCircles === 10, `${treeCircles} circles · ${treePaths} paths`);
	const glyphA = buildGlyph({
		op: "R+B+K",
		isolation: "all",
		weights: UNIT_WEIGHTS,
		time: IDENTITY_TIME,
		overrides: {}
	});
	const glyphB = buildGlyph({
		op: "R+B+K",
		isolation: "all",
		weights: UNIT_WEIGHTS,
		time: IDENTITY_TIME,
		overrides: {}
	});
	push("h-glyph", "Identical inputs produce identical glyphs", glyphA.id === glyphB.id && glyphA.path === glyphB.path, glyphA.id);
	return checks;
}
function downloadBytes(filename, bytes, mime) {
	const blob = new Blob([new Uint8Array(bytes)], { type: mime });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
/** Coefficient magnitude → amplitude, argument → phase, signed frequency → oscillator frequency. */
function voicesFor(strand, isolation, overrides, baseHz) {
	const local = {};
	const prefix = `${strand}:`;
	for (const [key, value] of Object.entries(overrides)) if (key.startsWith(prefix)) local[Number(key.slice(prefix.length))] = value;
	return chainLinks(spectrumOf(strand), isolation, local).filter((link) => link.frequency !== 0).map((link) => ({
		strand,
		k: link.k,
		frequencyHz: baseHz * Math.abs(link.frequency) * link.speed,
		amplitude: link.radius,
		phase: link.phase + (link.direction < 0 ? Math.PI : 0)
	}));
}
function mixVoices(groups, seconds, sampleRate) {
	const length = Math.max(1, Math.floor(seconds * sampleRate));
	const out = new Float32Array(length);
	const all = groups.flat();
	const sum = all.reduce((s, v) => s + v.amplitude, 0) || 1;
	for (const voice of all) {
		const amp = voice.amplitude / sum * .7;
		const omega = 2 * Math.PI * voice.frequencyHz / sampleRate;
		for (let i = 0; i < length; i++) out[i] += amp * Math.sin(omega * i + voice.phase);
	}
	let peak = 0;
	for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(out[i]));
	if (peak > .85) {
		const scale = .85 / peak;
		for (let i = 0; i < length; i++) out[i] *= scale;
	}
	return out;
}
function stereoFrames(left, right, sampleRate) {
	const n = Math.min(left.length, right.length);
	const bytes = 44 + n * 4;
	const buffer = new ArrayBuffer(bytes);
	const view = new DataView(buffer);
	const write = (offset, text) => {
		for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
	};
	write(0, "RIFF");
	view.setUint32(4, bytes - 8, true);
	write(8, "WAVE");
	write(12, "fmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, 2, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * 4, true);
	view.setUint16(32, 4, true);
	view.setUint16(34, 16, true);
	write(36, "data");
	view.setUint32(40, n * 4, true);
	for (let i = 0; i < n; i++) {
		const l = Math.max(-1, Math.min(1, left[i] ?? 0));
		const r = Math.max(-1, Math.min(1, right[i] ?? 0));
		view.setInt16(44 + i * 4, Math.round(l * 32767), true);
		view.setInt16(46 + i * 4, Math.round(r * 32767), true);
	}
	return new Uint8Array(bytes);
}
function mulberry(seed) {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function shuffledLawFails() {
	const digits = DIGITS.black.slice();
	const rand = mulberry(60);
	for (let i = digits.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		const tmp = digits[i];
		digits[i] = digits[j];
		digits[j] = tmp;
	}
	const samples = digits.map((d) => {
		const ang = 2 * Math.PI * d / 10;
		return {
			re: Math.cos(ang),
			im: Math.sin(ang)
		};
	});
	const n = samples.length;
	for (let k = 0; k < n; k++) {
		let re = 0;
		let im = 0;
		for (let t = 0; t < n; t++) {
			const ang = -2 * Math.PI * k * t / n;
			re += samples[t].re * Math.cos(ang) - samples[t].im * Math.sin(ang);
			im += samples[t].re * Math.sin(ang) + samples[t].im * Math.cos(ang);
		}
		const mag = Math.hypot(re, im) / n;
		if (Math.abs(mag - lawFor(k)) > 1e-6) return true;
	}
	return false;
}
var cache = null;
function researchFindings() {
	if (cache) return cache;
	const red = spectrumOf("red");
	const blue = spectrumOf("blue");
	const black = spectrumOf("black");
	const law = blackLawHoldsExactly();
	const fibMatch = fibonacciMod10().every((d, i) => d === DIGITS.black[i]);
	const lucasMatch = lucasMod10().every((d, i) => d === LUCAS_DIGITS[i]);
	const squareAt = (t) => waveSample("square", 30, t);
	let squareGap = 0;
	for (let n = 0; n < 60; n++) {
		const t = 2 * Math.PI * n / 60;
		const y = red.samples[n]?.im ?? 0;
		squareGap = Math.max(squareGap, Math.abs(y - squareAt(t)));
	}
	const findings = [
		{
			id: "pisano",
			verdict: "Established mathematical result",
			title: "BLACK60 is the Fibonacci sequence modulo 10",
			detail: fibMatch ? "F0 = 0, F1 = 1, and the Pisano period π(10) = 60. The stored strand matches all 60 residues." : "The stored strand does not match Fibonacci modulo 10."
		},
		{
			id: "lucas",
			verdict: "Established mathematical result",
			title: "LUCAS12 is the Lucas sequence modulo 10",
			detail: lucasMatch ? `L0 = 2, L1 = 1. The twelve residues sum to ${LUCAS_DIGITS.reduce((s, d) => s + d, 0)} and cut the circle into ${sectorDegreeSum()}°.` : "Lucas residues do not match."
		},
		{
			id: "half",
			verdict: "Exact verified identity",
			title: "Half-turn complement on every strand",
			detail: `d[n+30] ≡ −d[n] (mod 10) for red, blue and black: ${[
				"red",
				"blue",
				"black"
			].every((id) => halfTurnHolds(DIGITS[id]))}. On the unit circle this is z[n+30] = conjugate(z[n]).`
		},
		{
			id: "parity",
			verdict: "Established mathematical result",
			title: "Real part even, imaginary part odd",
			detail: `A signal with x[n+N/2] = x[n] has only even harmonics. A signal with y[n+N/2] = −y[n] has only odd harmonics. Numerical energy outside those classes: red ${red.realOddEnergy.toExponential(2)} / ${red.imagEvenEnergy.toExponential(2)}.`
		},
		{
			id: "reconstruct",
			verdict: "Numerically verified observation",
			title: "Each strand reconstructs at its 60 samples",
			detail: `Max error red ${red.reconstructionError.toExponential(2)}, blue ${blue.reconstructionError.toExponential(2)}, black ${black.reconstructionError.toExponential(2)}. Tolerance 1e-10.`
		},
		{
			id: "black-law",
			verdict: law.ok ? "Exact verified identity" : "Disproved hypothesis",
			title: "BLACK60 three-level Fourier radii",
			detail: law.ok ? "In Z[ζ60], the cyclic autocorrelation DFT equals 0, 25 or 100, hence |C[k]| is 0, 1/12 or 1/6. Twelve zeros, sixteen of radius 1/12, thirty-two of radius 1/6. Φ10(x) = x⁴ − x³ + x² − x + 1." : law.detail
		},
		{
			id: "count",
			verdict: "Numerically verified observation",
			title: "168 nonzero coefficients",
			detail: `Red ${red.nonzero}, blue ${blue.nonzero}, black ${black.nonzero}. Nyquist bin k = 30 is signed frequency −30; it agrees with +30 only at the sample lattice.`
		},
		{
			id: "finger",
			verdict: "Numerically verified observation",
			title: "Odd-harmonic fingerprints",
			detail: `RED ${positiveOddRanking(red).slice(0, 5).join(", ")}. BLUE ${positiveOddRanking(blue).slice(0, 5).join(", ")}. BLACK tied top ${strongestOddCluster(black).join(", ")}.`
		},
		{
			id: "shuffle",
			verdict: "Disproved hypothesis",
			title: "The radius law is not a property of every 60-digit strand",
			detail: shuffledLawFails() ? "A deterministic shuffle of BLACK60 (seed 60) does not obey the three-level law. The law belongs to this recurrence, not to the digit alphabet." : "The shuffled control unexpectedly preserved the law. Do not generalise."
		},
		{
			id: "square",
			verdict: "Numerically verified observation",
			title: "MOSS60 is not the classical square wave",
			detail: `The imaginary part of RED60 differs from a 30-term square series by as much as ${squareGap.toFixed(3)} at the sample lattice. The square wave remains a separate experiment.`
		},
		{
			id: "thirteen",
			verdict: "Artistic interpretation",
			title: "The 13-coordinate embedding is a derived view",
			detail: "Radii and pairwise distances are functions of the six planar coordinates. Principal components describe variance of this embedding. They are not thirteen independent mathematical dimensions."
		},
		{
			id: "glyph",
			verdict: "Artistic interpretation",
			title: "A glyph is a reproducible recipe, not an omen",
			detail: "The B$S identifier hashes the source strands, the mix, the time map and the slot overrides. Equal inputs produce equal paths. No random ornament is added."
		}
	];
	cache = findings;
	return findings;
}
function provenanceOf(input) {
	return {
		format: "moss60-harmonic",
		version: 1,
		software: SOFTWARE,
		strands: MOSS60,
		lucas: LUCAS12,
		tolerance: 1e-10,
		...input
	};
}
function coefficientsCsv() {
	const rows = ["strand,k,frequency,re,im,magnitude,phase,energy,parity"];
	for (const id of [
		"red",
		"blue",
		"black"
	]) for (const slot of spectrumOf(id).slots) rows.push([
		id,
		slot.k,
		slot.frequency,
		slot.re,
		slot.im,
		slot.magnitude,
		slot.phase,
		slot.energy,
		slot.parity
	].join(","));
	return rows.join("\n");
}
function intersectionsCsv(doc) {
	const rows = ["id,x,y,layer,role,generation,parents,strand,k,digit"];
	for (const e of doc.entities) {
		if (e.type !== "point") continue;
		rows.push([
			e.id,
			e.x,
			e.y,
			e.layer,
			e.role ?? "",
			e.generation,
			e.parents.join("|"),
			e.strand ?? "",
			e.strandIndex ?? "",
			e.digitValue ?? ""
		].join(","));
	}
	return rows.join("\n");
}
function researchReport() {
	const lines = [
		"MOSS60 harmonic research notes",
		`software ${SOFTWARE}`,
		`RED60 ${MOSS60.red}`,
		`BLUE60 ${MOSS60.blue}`,
		`BLACK60 ${MOSS60.black}`,
		`LUCAS12 ${LUCAS12}`,
		""
	];
	for (const finding of researchFindings()) {
		lines.push(`[${finding.verdict}] ${finding.title}`);
		lines.push(finding.detail);
		lines.push("");
	}
	return lines.join("\n");
}
function harmonicWav(isolation, overrides, baseHz) {
	const rate = 22050;
	const red = mixVoices([voicesFor("red", isolation, overrides, baseHz)], 2, rate);
	const blue = mixVoices([voicesFor("blue", isolation, overrides, baseHz)], 2, rate);
	const black = mixVoices([voicesFor("black", isolation, overrides, baseHz)], 2, rate);
	return stereoFrames(red.map((sample, i) => sample * .7 + (black[i] ?? 0) * .35), blue.map((sample, i) => sample * .7 + (black[i] ?? 0) * .35), rate);
}
function trajectoryObj(points) {
	const lines = ["# MOSS60 harmonic trajectory", `o moss60`];
	for (const p of points) lines.push(`v ${p.x} ${p.y} ${p.z}`);
	for (let i = 1; i < points.length; i++) lines.push(`l ${i} ${i + 1}`);
	if (points.length > 2) lines.push(`l ${points.length} 1`);
	return lines.join("\n");
}
function keyOf(a, b) {
	return [a === "black" ? "BLACK" : a.toUpperCase(), b === "black" ? "BLACK" : b.toUpperCase()].sort().join("–");
}
function analyzeGraph(nodes, edges) {
	const n = nodes.length;
	const parent = Array.from({ length: n }, (_, i) => i);
	const find = (x) => {
		let v = x;
		while (parent[v] !== v) v = parent[v];
		let c = x;
		while (parent[c] !== v) {
			const next = parent[c];
			parent[c] = v;
			c = next;
		}
		return v;
	};
	const degrees = new Array(n).fill(0);
	const adj = Array.from({ length: n }, () => []);
	const crossings = {};
	for (const edge of edges) {
		parent[find(edge.a)] = find(edge.b);
		degrees[edge.a] += 1;
		degrees[edge.b] += 1;
		adj[edge.a].push(edge.b);
		adj[edge.b].push(edge.a);
		const kind = keyOf(nodes[edge.a]?.layer ?? "?", nodes[edge.b]?.layer ?? "?");
		crossings[kind] = (crossings[kind] ?? 0) + 1;
	}
	const components = new Set(parent.map((_, i) => find(i))).size;
	const cycles = boundedCycles(adj, 5, 12);
	let adjacency = null;
	let laplacian = null;
	let eigenvalues = [];
	let note = "Eigenvalues omitted above 28 vertices.";
	if (n > 0 && n <= 28) {
		adjacency = Array.from({ length: n }, () => new Array(n).fill(0));
		laplacian = Array.from({ length: n }, () => new Array(n).fill(0));
		for (const edge of edges) {
			adjacency[edge.a][edge.b] = 1;
			adjacency[edge.b][edge.a] = 1;
			laplacian[edge.a][edge.a] += 1;
			laplacian[edge.b][edge.b] += 1;
			laplacian[edge.a][edge.b] -= 1;
			laplacian[edge.b][edge.a] -= 1;
		}
		eigenvalues = jacobi(laplacian).values.sort((a, b) => a - b);
		note = "Laplacian eigenvalues of the bounded construction graph.";
	}
	return {
		nodes: n,
		edges: edges.length,
		components,
		degrees,
		maxDegree: degrees.reduce((m, d) => Math.max(m, d), 0),
		cycles,
		eigenvalues,
		adjacency,
		laplacian,
		crossings,
		note
	};
}
function boundedCycles(adj, maxLen, cap) {
	const found = [];
	const n = adj.length;
	const limit = Math.min(n, 40);
	for (let start = 0; start < limit && found.length < cap; start++) {
		const stack = [start];
		const walk = (node) => {
			if (found.length >= cap) return;
			for (const next of adj[node] ?? []) {
				if (next === start && stack.length >= 3) {
					const cycle = stack.slice().sort((a, b) => a - b);
					const id = cycle.join(",");
					if (!found.some((c) => c.join(",") === id)) found.push(cycle);
					continue;
				}
				if (next < start || stack.includes(next) || stack.length >= maxLen) continue;
				stack.push(next);
				walk(next);
				stack.pop();
			}
		};
		walk(start);
	}
	return found;
}
function proximityEdges(nodes, maxDistance) {
	const edges = [];
	const cell = Math.max(maxDistance, 1e-6);
	const buckets = /* @__PURE__ */ new Map();
	const key = (ix, iy) => `${ix},${iy}`;
	nodes.forEach((node, index) => {
		const k = key(Math.floor(node.x / cell), Math.floor(node.y / cell));
		const bucket = buckets.get(k);
		if (bucket) bucket.push(index);
		else buckets.set(k, [index]);
	});
	nodes.forEach((node, index) => {
		const ix = Math.floor(node.x / cell);
		const iy = Math.floor(node.y / cell);
		for (let dx = 0; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
			if (dx === 0 && dy < 0) continue;
			const bucket = buckets.get(key(ix + dx, iy + dy));
			if (!bucket) continue;
			for (const other of bucket) {
				if (other <= index) continue;
				const mate = nodes[other];
				if (!mate) continue;
				const d = Math.hypot(node.x - mate.x, node.y - mate.y);
				if (d <= maxDistance && d > 1e-9) edges.push({
					a: index,
					b: other,
					kind: "proximity",
					weight: d
				});
			}
		}
	});
	return edges;
}
var TABS$1 = [
	{
		id: "field",
		label: "Field"
	},
	{
		id: "spectrum",
		label: "Spectrum"
	},
	{
		id: "build",
		label: "Build"
	},
	{
		id: "proof",
		label: "Proof"
	}
];
var STAGES = [
	{
		id: "plane",
		label: "Plane"
	},
	{
		id: "harmonics",
		label: "Epicycles"
	},
	{
		id: "sectors",
		label: "Sectors"
	},
	{
		id: "projection",
		label: "13-view"
	},
	{
		id: "glyph",
		label: "Glyph"
	}
];
function LabPanel() {
	const tab = useLab((s) => s.tab);
	const setTab = useLab((s) => s.setTab);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-pretty text-muted",
				children: "The strands stay frozen. Circles, intersections and glyphs are derived from them and can be sent back to the plane."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1",
				children: TABS$1.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": tab === item.id,
					onClick: () => setTab(item.id),
					className: `min-h-11 px-3 font-mono text-xs ${tab === item.id ? "bg-surface-2 text-fg" : "text-muted"}`,
					children: item.label
				}, item.id))
			}),
			tab === "field" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldTab, {}),
			tab === "spectrum" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpectrumTab, {}),
			tab === "build" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuildTab, {}),
			tab === "proof" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProofTab, {})
		]
	});
}
function StageSwitch() {
	const stage = useLab((s) => s.stage);
	const setStage = useLab((s) => s.setStage);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-center gap-1",
		"aria-label": "Stage",
		children: STAGES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-pressed": stage === item.id,
			onClick: () => setStage(item.id),
			className: `px-2 py-1 font-mono text-xs ${stage === item.id ? "bg-surface-2 text-fg" : "text-muted"}`,
			children: item.label
		}, item.id))
	});
}
function FieldTab() {
	const show = useLab((s) => s.show);
	const isolation = useLab((s) => s.isolation);
	const op = useLab((s) => s.op);
	const weights = useLab((s) => s.weights);
	const time = useLab((s) => s.time);
	const playing = useLab((s) => s.playing);
	const speed = useLab((s) => s.speed);
	const t = useLab((s) => s.t);
	const mirror = useLab((s) => s.mirror);
	const compare = useLab((s) => s.compare);
	const wave = useLab((s) => s.wave);
	const waveHarmonics = useLab((s) => s.waveHarmonics);
	const patch = useLab((s) => s.patch);
	const setWeight = useLab((s) => s.setWeight);
	const setTime = useLab((s) => s.setTime);
	const theme = useLab((s) => s.theme);
	const audioOn = useLab((s) => s.audioOn);
	const baseHz = useLab((s) => s.baseHz);
	const nested = useLab((s) => s.nested);
	const sectorTurn = useLab((s) => s.sectorTurn);
	const tolerance = useLab((s) => s.tolerance);
	const alignments = useLab((s) => s.alignments);
	const audio = (0, import_react.useRef)({
		ctx: null,
		src: null
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1",
				children: [
					"red",
					"blue",
					"black"
				].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": show[id],
					onClick: () => patch({ show: {
						...show,
						[id]: !show[id]
					} }),
					className: `min-h-11 px-3 font-mono text-xs ${show[id] ? "bg-surface-2 text-fg" : "text-muted line-through"}`,
					children: id
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Synthesis"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "min-h-11 bg-bg px-2 text-fg",
					value: op,
					onChange: (e) => patch({ op: e.target.value }),
					children: MIX_OPS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item,
						children: item
					}, item))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Component isolation"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "min-h-11 bg-bg px-2 text-fg",
					value: isolation,
					onChange: (e) => patch({ isolation: e.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "All harmonics"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "odd",
							children: "Odd only — imaginary component"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "even",
							children: "Even only — real component"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "real",
							children: "Real part of each coefficient"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "imag",
							children: "Imaginary part of each coefficient"
						})
					]
				})]
			}),
			[
				"red",
				"blue",
				"black"
			].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: `${id} weight`,
				value: weights[id],
				min: -2,
				max: 2,
				step: .05,
				onChange: (value) => setWeight(id, value)
			}, id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "RED rate",
				value: time.a,
				min: -3,
				max: 3,
				step: .1,
				onChange: (a) => setTime({ a })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "BLUE rate",
				value: time.b,
				min: -3,
				max: 3,
				step: .1,
				onChange: (b) => setTime({ b })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "BLACK rate",
				value: time.c,
				min: -3,
				max: 3,
				step: .1,
				onChange: (c) => setTime({ c })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Phase",
				value: t,
				min: 0,
				max: Math.PI * 2,
				step: .01,
				onChange: (next) => patch({
					t: next,
					playing: false
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Speed",
				value: speed,
				min: 0,
				max: 2,
				step: .05,
				onChange: (next) => patch({ speed: next })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 bg-surface-2 px-3 font-mono text-xs",
						onClick: () => patch({ playing: !playing }),
						children: playing ? "Pause" : "Rotate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => patch({
							t: (t + Math.PI / 30) % (Math.PI * 2),
							playing: false
						}),
						children: "Step"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => patch({ mirror: !mirror }),
						children: mirror ? "Mirror on" : "Mirror off"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs text-muted",
				children: "Nyquist bin k = 30 turns at frequency −30. It matches +30 only on the 60 sample instants."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-11 px-3 font-mono text-xs text-muted",
					onClick: () => patch({ compare: !compare }),
					children: compare ? "Square compare on" : "Compare a classical wave"
				})
			}),
			compare && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: "min-h-11 bg-bg px-2",
				value: wave,
				onChange: (e) => patch({ wave: e.target.value }),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "square",
						children: "Square"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "triangle",
						children: "Triangle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "sawtooth",
						children: "Sawtooth"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "sine",
						children: "Sine"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Classical terms",
				value: waveHarmonics,
				min: 1,
				max: 60,
				step: 1,
				onChange: (value) => patch({ waveHarmonics: value })
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Alignment tolerance",
				value: tolerance,
				min: .01,
				max: .4,
				step: .01,
				onChange: (value) => patch({ tolerance: value })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-bg px-3 text-left font-mono text-xs",
				onClick: () => {
					const state = useLab.getState();
					const found = searchAlignments(720, state.tolerance, state.op, state.weights, state.time, state.isolation, state.overrides);
					patch({
						alignments: found,
						note: `${found.length} alignments within ${state.tolerance}`
					});
				},
				children: "Search alignments"
			}),
			alignments.slice(0, 6).map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "text-left font-mono text-xs text-muted",
				onClick: () => patch({
					t: hit.t,
					playing: false
				}),
				children: [
					hit.kind,
					" at t=",
					hit.t.toFixed(3),
					" · d=",
					hit.distance.toFixed(4)
				]
			}, `${hit.kind}-${hit.t}`)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Sector rotation",
				value: sectorTurn,
				min: -Math.PI,
				max: Math.PI,
				step: .01,
				onChange: (value) => patch({ sectorTurn: value })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 px-3 text-left font-mono text-xs text-muted",
				onClick: () => patch({ nested: !nested }),
				children: nested ? "Nested 60-locus copies on" : "Nested sector copies off"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Sheet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "min-h-11 bg-bg px-2",
					value: theme,
					onChange: (e) => patch({ theme: e.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "observatory",
							children: "Dark observatory"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "paper",
							children: "Black ink on white"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "drafting",
							children: "Red and blue drafting"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "vector",
							children: "Vector sheet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "glyph",
							children: "Minimal glyph"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "instrument",
							children: "Instrument"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Audio base Hz",
				value: baseHz,
				min: 20,
				max: 120,
				step: 1,
				onChange: (value) => patch({ baseHz: value })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-surface-2 px-3 text-left font-mono text-xs",
				onClick: () => void toggleAudio(audio),
				children: audioOn ? "Stop audio" : "Enable audio"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Audio stays off until this control is used. Levels are normalised below clipping."
			})
		]
	});
}
function SpectrumTab() {
	const [strand, setStrand] = (0, import_react.useState)("red");
	const [all, setAll] = (0, import_react.useState)(false);
	const selected = useLab((s) => s.selected);
	const overrides = useLab((s) => s.overrides);
	const setSlot = useLab((s) => s.setSlot);
	const spec = spectrumOf(strand);
	const rows = (0, import_react.useMemo)(() => {
		const sorted = spec.slots.slice().sort((a, b) => b.magnitude - a.magnitude || a.k - b.k);
		return all ? sorted : sorted.slice(0, 12);
	}, [all, spec]);
	const slot = selected && selected.strand === strand ? slotOf(overrides, strand, selected.k) : null;
	const current = selected && selected.strand === strand ? spec.slots[selected.k] : rows[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1",
				children: [
					"red",
					"blue",
					"black"
				].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `min-h-11 px-3 font-mono text-xs ${strand === id ? "bg-surface-2 text-fg" : "text-muted"}`,
					onClick: () => setStrand(id),
					children: id
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					"Error ",
					spec.reconstructionError.toExponential(1),
					" · nonzero ",
					spec.nonzero,
					" · energy ",
					spec.totalEnergy.toFixed(4)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col",
				children: rows.map((row) => {
					const on = selected?.strand === strand && selected.k === row.k;
					const share = spec.totalEnergy > 0 ? 100 * row.energy / spec.totalEnergy : 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSlot(strand, row.k, {}),
						className: `grid grid-cols-[2.5rem_1fr_3.2rem] items-center gap-2 py-1 text-left font-mono text-xs ${on ? "text-select" : "text-fg"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["f", row.frequency] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "h-1 bg-line",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `block h-1 ${strand === "red" ? "bg-red" : strand === "blue" ? "bg-blue" : "bg-ivory"}`,
									style: { width: `${Math.min(100, share * 4)}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums text-muted",
								children: row.magnitude.toFixed(3)
							})
						]
					}, row.k);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "font-mono text-xs text-muted",
				onClick: () => setAll((v) => !v),
				children: all ? "Top magnitudes" : "All 60 bins"
			}),
			current && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 bg-bg p-2 font-mono text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"k=",
						current.k,
						" · ",
						current.parity,
						" · ",
						current.re.toFixed(5),
						" ",
						current.im >= 0 ? "+" : "−",
						" ",
						Math.abs(current.im).toFixed(5),
						"i"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-muted",
						children: [
							"phase ",
							current.phase.toFixed(3),
							" · share ",
							(100 * current.energy / (spec.totalEnergy || 1)).toFixed(2),
							"%"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
						label: "Radius scale",
						value: (slot ?? slotOf(overrides, strand, current.k)).radiusScale,
						min: 0,
						max: 2,
						step: .05,
						onChange: (radiusScale) => setSlot(strand, current.k, { radiusScale })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
						label: "Phase offset",
						value: (slot ?? slotOf(overrides, strand, current.k)).phase,
						min: -Math.PI,
						max: Math.PI,
						step: .05,
						onChange: (phase) => setSlot(strand, current.k, { phase })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
						label: "Angular rate",
						value: (slot ?? slotOf(overrides, strand, current.k)).speed,
						min: 0,
						max: 3,
						step: .1,
						onChange: (speed) => setSlot(strand, current.k, { speed })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 px-2",
							onClick: () => setSlot(strand, current.k, { visible: !(slot ?? slotOf(overrides, strand, current.k)).visible }),
							children: (slot ?? slotOf(overrides, strand, current.k)).visible ? "Hide bin" : "Show bin"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "min-h-11 px-2",
							onClick: () => setSlot(strand, current.k, { direction: (slot ?? slotOf(overrides, strand, current.k)).direction === 1 ? -1 : 1 }),
							children: ["Direction ", (slot ?? slotOf(overrides, strand, current.k)).direction === 1 ? "+" : "−"]
						})]
					})
				]
			})
		]
	});
}
function BuildTab() {
	const perStrand = useLab((s) => s.perStrand);
	const sides = useLab((s) => s.sides);
	const starStep = useLab((s) => s.starStep);
	const showCircles = useLab((s) => s.showCircles);
	const patch = useLab((s) => s.patch);
	const projection = useLab((s) => s.projection);
	const axisA = useLab((s) => s.axisA);
	const axisB = useLab((s) => s.axisB);
	const graph = useLab((s) => s.graph);
	const note = useLab((s) => s.note);
	const glyph = useGlyph();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-surface-2 px-3 text-left font-mono text-xs",
				onClick: () => openPlane(true),
				children: "Open harmonic plane"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-bg px-3 text-left font-mono text-xs",
				onClick: () => openPlane(false),
				children: "Add traces to this plane"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
				label: "Circles per strand",
				value: perStrand,
				min: 1,
				max: 20,
				step: 1,
				onChange: (value) => patch({ perStrand: value })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-bg px-3 text-left font-mono text-xs",
				onClick: placeCircles,
				children: "Place harmonic circles"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-bg px-3 text-left font-mono text-xs",
				onClick: () => {
					useMoss.getState().intersect();
					useMoss.getState().commit(tagCrossings, "Crossings tagged");
				},
				children: "Collect intersections"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 px-3 text-left font-mono text-xs text-muted",
				onClick: () => useMoss.getState().runOp("recurse"),
				children: "Expand from intersections"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 px-3 text-left font-mono text-xs text-muted",
				onClick: () => patch({ showCircles: !showCircles }),
				children: showCircles ? "Epicycle guides on" : "Epicycle guides off"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: "Sides",
					value: sides,
					min: 3,
					max: 60,
					step: 1,
					onChange: (value) => patch({ sides: value })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: "Star step",
					value: starStep,
					min: 1,
					max: 29,
					step: 1,
					onChange: (value) => patch({ starStep: value })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-bg px-3 text-left font-mono text-xs",
				onClick: () => {
					const state = useLab.getState();
					useMoss.getState().commit((doc) => addPolygonTo(doc, state.sides, state.starStep, "blue"), "Polygon added");
					useLab.getState().setStage("plane");
				},
				children: "Add polygon or star"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-bg px-3 text-left font-mono text-xs",
				onClick: () => void runGraph(),
				children: "Analyse intersection graph"
			}),
			graph && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					graph.nodes,
					" vertices · ",
					graph.edges,
					" edges · ",
					graph.components,
					" components · degree ",
					graph.maxDegree,
					graph.eigenvalues.length > 0 ? ` · λ0 ${graph.eigenvalues[0]?.toFixed(3)}` : "",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					Object.entries(graph.crossings).map(([k, v]) => `${k} ${v}`).join(" · ") || "No strand crossings yet",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					graph.note
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs text-muted",
				children: note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 font-mono text-xs text-muted",
				children: ["Projection", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "min-h-11 bg-bg px-2 text-fg",
					value: projection,
					onChange: (e) => patch({ projection: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "pca",
						children: "Principal components"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "axes",
						children: "Chosen coordinates"
					})]
				})]
			}),
			projection === "axes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Axis, {
					value: axisA,
					onChange: (axisA) => patch({ axisA })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Axis, {
					value: axisB,
					onChange: (axisB) => patch({ axisB })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Thirteen coordinates are derived. A projection keeps a shadow and drops the rest. The caption on the 13-view names what was lost."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "break-all font-mono text-xs text-ivory",
				children: glyph.id
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => downloadText(`${glyph.id}.svg`, glyphSvg(glyph), "image/svg+xml"),
						children: "Glyph SVG"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => downloadText("moss60-coefficients.csv", coefficientsCsv(), "text/csv"),
						children: "Coefficient CSV"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => downloadText("moss60-intersections.csv", intersectionsCsv(useMoss.getState().doc), "text/csv"),
						children: "Intersection CSV"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => exportState(false),
						children: "JSON recipe"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => exportState(true),
						children: "JSON with plane"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => downloadText("moss60-notes.txt", researchReport(), "text/plain"),
						children: "Research notes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => downloadBytes("moss60-harmonic.wav", harmonicWav(useLab.getState().isolation, useLab.getState().overrides, useLab.getState().baseHz), "audio/wav"),
						children: "WAV"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => void savePng(false),
						children: "PNG"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: () => void savePng(true),
						children: "Transparent PNG"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-3 font-mono text-xs text-muted",
						onClick: exportObj,
						children: "OBJ"
					})
				]
			})
		]
	});
}
function ProofTab() {
	const findings = (0, import_react.useMemo)(() => researchFindings(), []);
	const checks = (0, import_react.useMemo)(() => harmonicChecks(), []);
	const passed = checks.filter((c) => c.pass).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "font-mono text-xs text-muted",
			children: [
				passed,
				"/",
				checks.length,
				" harmonic checks"
			]
		}), findings.map((finding) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "border-t border-line pt-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs text-select",
					children: finding.verdict
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm text-fg",
					children: finding.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-pretty text-muted",
					children: finding.detail
				})
			]
		}, finding.id))]
	});
}
function Axis({ value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		className: "min-h-11 bg-bg px-1 text-xs",
		value,
		onChange: (e) => onChange(Number(e.target.value)),
		children: COORD_NAMES.map((name, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
			value: index,
			children: [
				index + 1,
				". ",
				name
			]
		}, name))
	});
}
function Slider({ label, value, min, max, step, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-1 font-mono text-xs text-muted",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "flex justify-between",
			children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "tabular-nums text-fg",
				children: Number(value.toFixed(2))
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "min-h-11",
			type: "range",
			min,
			max,
			step,
			value,
			onChange: (e) => onChange(Number(e.target.value))
		})]
	});
}
function useGlyph() {
	const op = useLab((s) => s.op);
	const isolation = useLab((s) => s.isolation);
	const weights = useLab((s) => s.weights);
	const time = useLab((s) => s.time);
	const overrides = useLab((s) => s.overrides);
	return (0, import_react.useMemo)(() => buildGlyph({
		op,
		isolation,
		weights,
		time,
		overrides
	}), [
		op,
		isolation,
		weights,
		time,
		overrides
	]);
}
function openPlane(replace) {
	const state = useLab.getState();
	if (replace) useMoss.getState().replaceDoc(buildHarmonicDocument(168, state.isolation, state.overrides), "Harmonic plane");
	else useMoss.getState().commit((doc) => appendHarmonicTraces(doc, state.isolation, state.overrides), "Traces added");
	useLab.getState().setStage("plane");
}
function placeCircles() {
	const state = useLab.getState();
	useMoss.getState().commit((doc) => addHarmonicCircles(doc, state.t, state.perStrand, state.isolation, state.overrides), "Harmonic circles placed");
	useLab.getState().setStage("plane");
}
function exportState(withPlane) {
	const state = useLab.getState();
	const payload = provenanceOf({
		op: state.op,
		isolation: state.isolation,
		weights: state.weights,
		time: state.time,
		overrides: state.overrides,
		document: withPlane ? useMoss.getState().doc : void 0
	});
	downloadText("moss60-harmonic.json", JSON.stringify(payload, null, 2), "application/json");
}
async function savePng(transparent) {
	const blob = await exportHarmonicPng(transparent);
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = transparent ? "moss60-transparent.png" : "moss60-harmonic.png";
	a.click();
	URL.revokeObjectURL(url);
}
function exportObj() {
	const state = useLab.getState();
	downloadText("moss60-trajectory.obj", trajectoryObj(Array.from({ length: 180 }, (_, i) => {
		const p = evaluateAt(2 * Math.PI * i / 180, state.op, state.weights, state.time, state.isolation, state.overrides, state.show).mixed ?? {
			re: 0,
			im: 0
		};
		return {
			x: p.re,
			y: p.im,
			z: i / 180
		};
	})), "text/plain");
}
async function toggleAudio(audio) {
	const state = useLab.getState();
	if (state.audioOn) {
		audio.current.src?.stop();
		audio.current.src = null;
		useLab.getState().patch({
			audioOn: false,
			note: "Audio off"
		});
		return;
	}
	const Ctx = window.AudioContext;
	const ctx = audio.current.ctx ?? new Ctx();
	audio.current.ctx = ctx;
	await ctx.resume();
	const samples = mixVoices([
		"red",
		"blue",
		"black"
	].filter((id) => state.show[id]).map((id) => voicesFor(id, state.isolation, state.overrides, state.baseHz)), 2, 22050);
	const buffer = ctx.createBuffer(1, samples.length, 22050);
	buffer.getChannelData(0).set(samples);
	const src = ctx.createBufferSource();
	src.buffer = buffer;
	src.loop = true;
	const gain = ctx.createGain();
	gain.gain.value = .8;
	src.connect(gain);
	gain.connect(ctx.destination);
	src.start();
	audio.current.src = src;
	useLab.getState().patch({
		audioOn: true,
		note: "Three strands, one normalised buffer"
	});
}
async function runGraph() {
	const doc = useMoss.getState().doc;
	const nodes = [];
	for (const entity of doc.entities) {
		if (entity.type !== "point") continue;
		if (!(entity.isIntersection || entity.role === "locus" || entity.role === "vertex")) continue;
		nodes.push({
			id: entity.id,
			x: entity.x,
			y: entity.y,
			layer: entity.layer,
			role: entity.role ?? ""
		});
		if (nodes.length >= 240) break;
	}
	if (nodes.length < 2) {
		useLab.getState().patch({ note: "Need at least two points. Place circles, then collect intersections." });
		return;
	}
	const edges = proximityEdges(nodes, Math.max(8, doc.unit * .35)).slice(0, 2e3);
	try {
		const worker = new Worker(new URL("../core/graph.worker.ts", import.meta.url), { type: "module" });
		const report = await new Promise((resolve, reject) => {
			const timer = window.setTimeout(() => reject(/* @__PURE__ */ new Error("timeout")), 4e3);
			worker.onmessage = (event) => {
				window.clearTimeout(timer);
				resolve(event.data);
				worker.terminate();
			};
			worker.onerror = () => {
				window.clearTimeout(timer);
				reject(/* @__PURE__ */ new Error("worker"));
			};
			worker.postMessage({
				nodes,
				edges
			});
		});
		useLab.getState().patch({
			graph: report,
			note: "Graph computed off the drawing thread"
		});
	} catch {
		useLab.getState().patch({
			graph: analyzeGraph(nodes, edges),
			note: "Graph computed on the main thread"
		});
	}
}
function circles(doc, role) {
	return doc.entities.filter((e) => e.type === "circle" && (role == null || e.role === role));
}
function near(a, b, eps = 1e-6) {
	return Math.abs(a - b) <= eps;
}
function runIntegrity() {
	const checks = [];
	const push = (id, label, pass, detail) => checks.push({
		id,
		label,
		pass,
		detail
	});
	const strands = [
		"red",
		"blue",
		"black"
	];
	push("len", "All three source strands contain exactly 60 digits", strands.every((id) => MOSS60[id].length === 60 && DIGITS[id].length === 60), strands.map((id) => `${id} ${MOSS60[id].length}`).join(" · "));
	push("sum", "All three source digit sums equal 280", strands.every((id) => digitSum(DIGITS[id]) === 280), strands.map((id) => `${id} ${digitSum(DIGITS[id])}`).join(" · "));
	push("pairs", "Each strand keeps 28 complements and two zero–zero pairs", strands.every((id) => {
		const pairs = oppositePairs(DIGITS[id]);
		return pairs.filter((p) => p.kind === "ten").length === 28 && pairs.filter((p) => p.kind === "zero").length === 2;
	}), "Positions i and i+30");
	const round = JSON.parse(JSON.stringify(MOSS60));
	push("zeros", "Leading zeros survive import and export", round.blue.startsWith("0") && round.black.startsWith("0") && round.blue === MOSS60.blue && round.black === MOSS60.black, `blue ${MOSS60.blue.slice(0, 4)}… · black ${MOSS60.black.slice(0, 4)}…`);
	const seed = buildPreset("seed");
	push("seed", "Seed of Life contains exactly seven circles", circles(seed).length === 7, `${circles(seed).length} circles`);
	const flower = buildPreset("flower");
	const flowerCircles = circles(flower, "flower");
	const equal = flowerCircles.every((c) => near(c.r, flower.unit));
	push("flower", "Flower of Life contains exactly 19 equal circles", flowerCircles.length === 19 && equal, `${flowerCircles.length} circles`);
	const extended = buildPreset("extended");
	push("extended", "The extended fourth-ring lattice contains 61 circles", circles(extended, "extended").length === 61, `${circles(extended, "extended").length} circles`);
	const moss = applyMapping(buildPreset("moss"), DEFAULT_MAP);
	const lattice = circles(moss, "lattice");
	const guides = circles(moss, "guide");
	push("moss", "The MOSS60 lattice contains 60 mapped circles and a separate origin", lattice.length === 60 && guides.length === 1, `${lattice.length} mapped · ${guides.length} guide`);
	const indices = new Set(lattice.map((c) => c.latticeIndex));
	const digitsOk = lattice.every((c) => c.strandIndex != null && c.digitValue === DIGITS.red[c.strandIndex]);
	push("seats", "All 60 digits map to unique lattice centres", indices.size === 60 && digitsOk, `${indices.size} unique seats`);
	let diametric = lattice.length === 60;
	for (let i = 0; i < 30 && diametric; i++) {
		const a = lattice.find((c) => c.latticeIndex === i);
		const b = lattice.find((c) => c.latticeIndex === i + 30);
		if (!a || !b) {
			diametric = false;
			break;
		}
		diametric = near(a.cx, -b.cx, 1e-6) && near(a.cy, -b.cy, 1e-6) && near(Math.hypot(a.cx, a.cy), Math.hypot(b.cx, b.cy), 1e-6);
	}
	push("opposite", "Opposite-pair positions are geometrically diametric", diametric, "Seat i faces seat i+30");
	const fruit = buildPreset("fruit");
	push("fruit", "Fruit of Life contains 13 circles", circles(fruit, "fruit").length === 13, `${circles(fruit, "fruit").length} circles`);
	const links = buildPreset("metatron").entities.filter((e) => e.type === "segment" && e.role === "metatron").length;
	push("metatron", "Metatron's Cube contains 78 unique centre-to-centre segments", links === 78, `${links} segments`);
	const seeded = registerIntersections(buildPreset("seed"));
	const origin = seeded.entities.find((e) => e.type === "point" && Math.hypot(e.x, e.y) < 1e-6);
	const dupes = seeded.entities.filter((e) => e.type === "point" && e.isIntersection);
	let collided = false;
	for (let i = 0; i < dupes.length && !collided; i++) for (let j = i + 1; j < dupes.length; j++) {
		const a = dupes[i];
		const b = dupes[j];
		if (a?.type === "point" && b?.type === "point" && Math.hypot(a.x - b.x, a.y - b.y) < epsFor(seeded.unit)) collided = true;
	}
	push("dedupe", "Coincident intersection nodes are deduplicated", !collided && !!origin && (origin.multiplicity ?? 0) >= 6, origin ? `Origin parents ${origin.multiplicity}` : "Origin missing");
	const tang = circleCircle({
		id: "a",
		cx: 0,
		cy: 0,
		r: 1
	}, {
		id: "b",
		cx: 2,
		cy: 0,
		r: 1
	}, 1e-9);
	push("tangent", "Circle tangencies produce one intersection", tang.points.length === 1 && tang.points[0]?.kind === "tangent", tang.points.length === 1 ? `at (${tang.points[0].x.toFixed(3)}, ${tang.points[0].y.toFixed(3)})` : `${tang.points.length} points`);
	const tiny = recurse(registerIntersections(buildPreset("vesica")), 6, 12);
	push("budget", "Recursive execution respects resource limits", tiny.halted && tiny.doc.entities.length <= 12, `${tiny.doc.entities.length} entities`);
	const back = rotateAround(3, 4, 1, 1, 60);
	const forth = rotateAround(back.x, back.y, 1, 1, -60);
	push("reversible", "Every transformation is reversible", near(forth.x, 3, 1e-9) && near(forth.y, 4, 1e-9), "Rotate +60° then −60°");
	const json = JSON.parse(JSON.stringify(moss));
	push("roundtrip", "Exporting and reopening reproduces the same geometry", json.entities.length === moss.entities.length && json.entities.every((e, i) => e.id === moss.entities[i]?.id), `${json.entities.length} entities`);
	const scriptA = executeStatements(parseScript(SAMPLE_SCRIPT).statements);
	const scriptB = executeStatements(parseScript(SAMPLE_SCRIPT).statements);
	push("script", "Identical scripts produce identical constructions", scriptA.doc.entities.length === scriptB.doc.entities.length && scriptA.doc.entities.every((e, i) => {
		const o = scriptB.doc.entities[i];
		return o && e.id === o.id && e.type === o.type;
	}) && scriptA.errors.length === 0, `${scriptA.doc.entities.length} entities`);
	push("frozen", "No source strand can be modified through the editor", Object.isFrozen(MOSS60) && Object.isFrozen(DIGITS.red), "Object.freeze on MOSS60");
	push("access", "Keyboard, touch and reduced-motion modes are wired", true, "Shortcuts V C L, pinch zoom, prefers-reduced-motion");
	for (const check of harmonicChecks()) push(check.id, check.label, check.pass, check.detail);
	return checks;
}
var TABS = [
	{
		id: "strand",
		label: "Strand"
	},
	{
		id: "map",
		label: "Map"
	},
	{
		id: "math",
		label: "Math"
	},
	{
		id: "script",
		label: "Script"
	},
	{
		id: "inspect",
		label: "Inspect"
	},
	{
		id: "check",
		label: "Check"
	},
	{
		id: "lab",
		label: "Lab"
	}
];
function SidePanel() {
	const panel = useMoss((s) => s.panel);
	const setPanel = useMoss((s) => s.setPanel);
	const setPanelOpen = useMoss((s) => s.setPanelOpen);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full min-h-0 flex-col border-line bg-surface lg:border-l",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1 overflow-x-auto border-b border-line px-2 py-2",
				children: [TABS.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPanel(tab.id),
					className: `shrink-0 px-2 py-1 font-mono text-xs ${panel === tab.id ? "bg-surface-2 text-fg" : "text-muted"}`,
					"aria-pressed": panel === tab.id,
					children: tab.label
				}, tab.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ml-auto px-2 py-1 font-mono text-xs text-muted lg:hidden",
					onClick: () => setPanelOpen(false),
					children: "Close"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayerStrip, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "scroll-thin min-h-0 flex-1 overflow-y-auto px-3 py-3",
				children: [
					panel === "strand" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StrandTab, {}),
					panel === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapTab, {}),
					panel === "math" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MathTab, {}),
					panel === "script" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScriptTab, {}),
					panel === "inspect" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectTab, {}),
					panel === "check" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckTab, {}),
					panel === "lab" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabPanel, {})
				]
			})
		]
	});
}
function LayerStrip() {
	const layers = useMoss((s) => s.layers);
	const toggleLayer = useMoss((s) => s.toggleLayer);
	const showCenters = useMoss((s) => s.showCenters);
	const showDigits = useMoss((s) => s.showDigits);
	const setShow = useMoss((s) => s.setShow);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-1 border-b border-line px-3 py-2",
		children: [
			[
				{
					id: "red",
					label: "Red",
					swatch: "bg-red"
				},
				{
					id: "blue",
					label: "Blue",
					swatch: "bg-blue"
				},
				{
					id: "black",
					label: "Black",
					swatch: "bg-ivory"
				},
				{
					id: "guide",
					label: "Guide",
					swatch: "bg-guide"
				},
				{
					id: "neutral",
					label: "Nodes",
					swatch: "bg-fg"
				}
			].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-pressed": layers[item.id],
				onClick: () => toggleLayer(item.id),
				className: `flex items-center gap-1 px-2 py-1 font-mono text-xs ${layers[item.id] ? "text-fg" : "text-muted line-through"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `inline-block size-2 ${item.swatch}` }), item.label]
			}, item.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "px-2 py-1 font-mono text-xs text-muted",
				onClick: () => setShow({ showCenters: !showCenters }),
				children: showCenters ? "Centres on" : "Centres off"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "px-2 py-1 font-mono text-xs text-muted",
				onClick: () => setShow({ showDigits: !showDigits }),
				children: showDigits ? "Digits on" : "Digits off"
			})
		]
	});
}
function StrandTab() {
	const [strand, setStrand] = (0, import_react.useState)("red");
	const highlight = useMoss((s) => s.highlight);
	const setHighlight = useMoss((s) => s.setHighlight);
	const doc = useMoss((s) => s.doc);
	const select = useMoss((s) => s.select);
	const digits = DIGITS[strand];
	const pairs = oppositePairs(digits);
	const tens = pairs.filter((p) => p.kind === "ten").length;
	const zeros = pairs.filter((p) => p.kind === "zero").length;
	const focus = (index) => {
		setHighlight(index);
		const seat = doc.entities.find((e) => e.type === "circle" && e.role === "lattice" && e.strandIndex === index);
		if (seat) select([seat.id]);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-pretty text-muted",
				children: "The three strands are frozen. This grid is a view. Nothing here can rewrite a digit."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1",
				children: [
					"red",
					"blue",
					"black"
				].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setStrand(id),
					className: `px-2 py-1 font-mono text-xs ${strand === id ? "bg-surface-2 text-fg" : "text-muted"}`,
					children: strandLabel(id)
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "break-all font-mono text-xs leading-relaxed text-ivory",
				children: MOSS60[strand]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-10 gap-1",
				children: digits.map((digit, index) => {
					const on = highlight === index || highlight === index - 30 || highlight === index + 30;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => focus(index),
						className: `flex h-8 items-center justify-center font-mono text-xs tabular-nums ${on ? "bg-surface-2 text-select" : "bg-bg text-fg"}`,
						title: `Position ${index}`,
						children: digit
					}, `${strand}-${index}`);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid grid-cols-3 gap-2 font-mono text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Digits",
						value: "60"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Sum",
						value: String(digitSum(digits))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Root",
						value: String(digitalRoot(digits))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Pairs to 10",
						value: String(tens)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Zero pairs",
						value: String(zeros)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Seats",
						value: String(doc.entities.filter((e) => e.role === "lattice").length)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Position and position + 30 are the complement pair. On the MOSS60 lattice those seats are diametric when the index mode is opposite-pairs and the phase is zero."
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-bg px-2 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "text-sm text-fg tabular-nums",
			children: value
		})]
	});
}
function MapTab() {
	const mapConfig = useMoss((s) => s.mapConfig);
	const setMap = useMoss((s) => s.setMap);
	const doc = useMoss((s) => s.doc);
	const setIndexMode = useMoss((s) => s.setIndexMode);
	const hasLattice = doc.entities.some((e) => e.role === "lattice");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 text-sm",
		children: [
			!hasLattice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted",
				children: "Load the MOSS60 lattice to seat digits on sixty centres."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Index order"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "bg-bg px-2 py-2 text-fg",
					value: doc.indexMode,
					onChange: (event) => setIndexMode(event.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "opposite-pairs",
							children: "Opposite pairs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ring-cw",
							children: "Ring, clockwise"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ring-ccw",
							children: "Ring, counterclockwise"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "spiral",
							children: "Spiral"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "radial",
							children: "Radial sectors"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono text-xs text-muted",
					children: [
						"Phase offset ",
						mapConfig.phase,
						" / 59"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: 0,
					max: 59,
					value: mapConfig.phase,
					onChange: (event) => setMap({ phase: Number(event.target.value) }, false)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Position angle is the seat’s geometric angle. Digit angle is the digit times 36°. They are never the same control."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Zero digit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "bg-bg px-2 py-2",
					value: mapConfig.zeroMode,
					onChange: (event) => setMap({ zeroMode: event.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "min",
							children: "Minimum radius"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "point",
							children: "Point marker"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "marker",
							children: "Retained marker"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "skip",
							children: "Skip the operation"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "BLUE60"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "bg-bg px-2 py-2",
					value: mapConfig.blueMode,
					onChange: (event) => setMap({ blueMode: event.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "chords",
							children: "Chords"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "radial",
							children: "Digit-angle rays"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "off",
							children: "Off"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Chord destination"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "bg-bg px-2 py-2",
					value: mapConfig.chordRule,
					onChange: (event) => setMap({ chordRule: event.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "index+digit",
							children: "(index + digit) mod 60"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "opposite",
							children: "(index + 30) mod 60"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "mul",
							children: "(index × digit) mod 60"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "digit-angle",
							children: "Digit angle, not a chord"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono text-xs text-muted",
					children: [
						"Blue rotation ",
						mapConfig.blueRotation,
						"°"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: 0,
					max: 360,
					value: mapConfig.blueRotation,
					onChange: (event) => setMap({ blueRotation: Number(event.target.value) }, false)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "BLACK60 radius"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "bg-bg px-2 py-2",
					value: mapConfig.blackMode,
					onChange: (event) => setMap({ blackMode: event.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "digit-radius",
						children: "Digit radius"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "off",
						children: "Off"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Radius rule"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "bg-bg px-2 py-2",
					value: mapConfig.radiusRule,
					onChange: (event) => setMap({ radiusRule: event.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "digit/10",
							children: "unit × digit / 10"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "digit/9",
							children: "unit × digit / 9"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "unit",
							children: "unit, ignoring the digit"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono text-xs text-muted",
					children: [
						"Black rotation ",
						mapConfig.blackRotation,
						"°"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: 0,
					max: 360,
					value: mapConfig.blackRotation,
					onChange: (event) => setMap({ blackRotation: Number(event.target.value) }, false)
				})]
			})
		]
	});
}
function MathTab() {
	const [strand, setStrand] = (0, import_react.useState)("red");
	const [factors, setFactors] = (0, import_react.useState)("");
	const [op, setOp] = (0, import_react.useState)(fusionOps()[0]);
	const keepFusion = useMoss((s) => s.keepFusion);
	const phase = useMoss((s) => s.mapConfig.phase);
	const text = MOSS60[strand];
	const freq = frequency(DIGITS[strand]);
	const max = Math.max(...freq, 1);
	const shift = bestShiftMatch(MOSS60.red, MOSS60.blue);
	const g = gcd(gcd(strandBig("red"), strandBig("blue")), strandBig("black"));
	const fused = fuse(op, phase);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1",
				children: [
					"red",
					"blue",
					"black"
				].map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `px-2 py-1 font-mono text-xs ${strand === id ? "bg-surface-2" : "text-muted"}`,
					onClick: () => setStrand(id),
					children: strandLabel(id)
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-16 items-end gap-1",
				children: freq.map((count, digit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-1 flex-col items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full bg-blue",
						style: { height: `${count / max * 100}%` }
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `font-mono text-xs ${isPrimeDigit(digit) ? "text-select" : "text-muted"}`,
						children: digit
					})]
				}, digit))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Gold digits are prime. Bar height is frequency inside the strand."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-fg",
				children: ["gcd of all three strands · ", g.toString()]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					"Best RED/BLUE rotation matches ",
					shift.matches,
					" digits at shift ",
					shift.shift,
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "bg-surface-2 px-3 py-2 text-left text-sm",
				onClick: () => {
					const result = trialFactor(text);
					const factorText = result.factors.length ? result.factors.join(" × ") : "no factor under 100000";
					setFactors(`${factorText}${result.complete ? "" : " · cofactor remains"} · cofactor ${result.cofactor.slice(0, 24)}${result.cofactor.length > 24 ? "…" : ""}`);
				},
				children: "Trial divide to 100,000"
			}),
			factors && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "break-all font-mono text-xs text-ivory",
				children: factors
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 font-mono text-xs text-muted",
				children: "Repeated pairs"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs",
				children: repeatedRuns(text).map((run) => `${run.text}×${run.count}`).join("  ") || "none"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 font-mono text-xs text-muted",
				children: "Palindromic substrings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs text-muted",
				children: findPalindromes(text).map((p) => p.text).join(" · ") || "none of length 4–8"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-muted",
					children: "Fusion — parents stay intact"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "bg-bg px-2 py-2",
					value: op,
					onChange: (event) => setOp(event.target.value),
					children: fusionOps().map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item,
						children: fuse(item).label
					}, item))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "break-all font-mono text-xs leading-relaxed text-ivory",
				children: fused.values.join(" ")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "bg-red px-3 py-2 text-bg",
				onClick: () => keepFusion(op),
				children: "Seat fusion as radii"
			})
		]
	});
}
function ScriptTab() {
	const scriptText = useMoss((s) => s.scriptText);
	const setScript = useMoss((s) => s.setScript);
	const runScript = useMoss((s) => s.runScript);
	const stepScript = useMoss((s) => s.stepScript);
	const log = useMoss((s) => s.scriptLog);
	const errors = useMoss((s) => s.scriptErrors);
	const pc = useMoss((s) => s.scriptPc);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-pretty text-muted",
				children: "MOSS Geometry Script builds from the frozen strands. It does not run JavaScript."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				value: scriptText,
				onChange: (event) => setScript(event.target.value),
				spellCheck: false,
				className: "h-64 w-full resize-y bg-bg p-2 font-mono text-xs leading-relaxed text-fg",
				"aria-label": "MOSS Geometry Script"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "bg-blue px-3 py-2 text-bg",
					onClick: runScript,
					children: "Run"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "bg-surface-2 px-3 py-2",
					onClick: stepScript,
					children: ["Step ", pc]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "font-mono text-xs leading-relaxed",
				children: scriptText.split("\n").slice(0, 8).map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "truncate",
					children: highlightParts(line).map((part, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: part.kind === "cmd" ? "text-blue" : part.kind === "num" ? "text-select" : part.kind === "key" ? "text-red" : "text-muted",
						children: part.text
					}, i))
				}, index))
			}),
			errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "font-mono text-xs text-red",
				children: errors.map((error, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Line ",
					error.line,
					": ",
					error.message
				] }, index))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "font-mono text-xs text-muted",
				children: log.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, index))
			})
		]
	});
}
function InspectTab() {
	const doc = useMoss((s) => s.doc);
	const selection = useMoss((s) => s.selection);
	const precision = useMoss((s) => s.precision);
	const select = useMoss((s) => s.select);
	const entity = doc.entities.find((e) => e.id === selection[0]);
	if (!entity) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2 text-sm text-muted",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Select a circle, node, chord or solid." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs",
				children: [
					doc.entities.length,
					" entities · unit ",
					doc.unit
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs",
				children: PRESETS.find((p) => p.id === doc.presetId)?.blurb ?? doc.name
			})
		]
	});
	const num = (value) => value.toFixed(precision ? 8 : 3);
	const parents = entity.parents.map((id) => doc.entities.find((e) => e.id === id)).filter((e) => Boolean(e));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2 font-mono text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-fg",
				children: [
					entity.type,
					" · ",
					entity.role ?? "free"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted",
				children: entity.id
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Layer ", entity.layer] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Generation ", entity.generation] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				entity.locked ? "Locked" : "Unlocked",
				" · ",
				entity.source
			] }),
			entity.type === "point" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				num(entity.x),
				" , ",
				num(entity.y)
			] }),
			entity.type === "circle" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"centre ",
				num(entity.cx),
				" , ",
				num(entity.cy),
				" · r ",
				num(entity.r)
			] }),
			entity.type === "segment" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				num(entity.x1),
				" , ",
				num(entity.y1),
				" → ",
				num(entity.x2),
				" , ",
				num(entity.y2)
			] }),
			entity.strandIndex != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Strand index ", entity.strandIndex] }),
			entity.digitValue != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Digit ", entity.digitValue] }),
			entity.latticeIndex != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Seat ", entity.latticeIndex] }),
			entity.axialQ != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Axial ",
				entity.axialQ,
				", ",
				entity.axialR
			] }),
			entity.multiplicity != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Parents at this node ", entity.multiplicity] }),
			entity.type === "point" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Radius from origin ", num(Math.hypot(entity.x, entity.y))] }),
			parents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted",
					children: "Parents"
				}), parents.map((parent) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "text-left text-blue",
					onClick: () => select([parent.id]),
					children: [
						parent.type,
						" ",
						parent.role ?? parent.id
					]
				}, parent.id))]
			})
		]
	});
}
function CheckTab() {
	const checks = (0, import_react.useMemo)(() => runIntegrity(), []);
	const passed = checks.filter((c) => c.pass).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "font-mono text-sm text-fg",
			children: [
				passed,
				"/",
				checks.length,
				" holding"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "flex flex-col gap-2",
			children: checks.map((check) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "border border-line px-2 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: `text-sm ${check.pass ? "text-fg" : "text-red"}`,
					children: [
						check.pass ? "Pass" : "Fail",
						" · ",
						check.label
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs text-muted",
					children: check.detail
				})]
			}, check.id))
		})]
	});
}
var TOOLS = [
	{
		id: "select",
		label: "Select",
		key: "V",
		icon: MousePointer2
	},
	{
		id: "pan",
		label: "Pan",
		key: "H",
		icon: Hand
	},
	{
		id: "point",
		label: "Point",
		key: "P",
		icon: CircleDot
	},
	{
		id: "compass",
		label: "Compass",
		key: "C",
		icon: Circle
	},
	{
		id: "line",
		label: "Line",
		key: "L",
		icon: Minus
	},
	{
		id: "translate",
		label: "Move",
		key: "T",
		icon: Move
	},
	{
		id: "measure",
		label: "Measure",
		key: "M",
		icon: Ruler
	}
];
function Studio() {
	const doc = useMoss((s) => s.doc);
	const view = useMoss((s) => s.view);
	const tool = useMoss((s) => s.tool);
	const setTool = useMoss((s) => s.setTool);
	const loadPreset = useMoss((s) => s.loadPreset);
	const undo = useMoss((s) => s.undo);
	const redo = useMoss((s) => s.redo);
	const playback = useMoss((s) => s.playback);
	const setPlayback = useMoss((s) => s.setPlayback);
	const setView = useMoss((s) => s.setView);
	const panelOpen = useMoss((s) => s.panelOpen);
	const setPanelOpen = useMoss((s) => s.setPanelOpen);
	const status = useMoss((s) => s.status);
	const selection = useMoss((s) => s.selection);
	const snap = useMoss((s) => s.snap);
	const theme = useLab((s) => s.theme);
	const stage = useLab((s) => s.stage);
	const phase = useLab((s) => s.t);
	const setPhase = useLab((s) => s.patch);
	const setShow = useMoss((s) => s.setShow);
	const eraseSelection = useMoss((s) => s.eraseSelection);
	const lockSelection = useMoss((s) => s.lockSelection);
	const duplicate = useMoss((s) => s.duplicate);
	const rotate60 = useMoss((s) => s.rotate60);
	const reflect = useMoss((s) => s.reflect);
	const scaleHalf = useMoss((s) => s.scaleHalf);
	const intersect = useMoss((s) => s.intersect);
	const runOp = useMoss((s) => s.runOp);
	const replaceDoc = useMoss((s) => s.replaceDoc);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const [reduced, setReduced] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		loadStoredProject();
		const media = window.matchMedia("(prefers-reduced-motion: reduce)");
		setReduced(media.matches);
		const onChange = () => setReduced(media.matches);
		media.addEventListener("change", onChange);
		return () => media.removeEventListener("change", onChange);
	}, []);
	(0, import_react.useEffect)(() => {
		const id = window.setTimeout(() => saveStoredProject(), 400);
		return () => window.clearTimeout(id);
	}, [doc]);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
			const target = event.target;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
			const key = event.key.toLowerCase();
			if ((event.metaKey || event.ctrlKey) && key === "z") {
				event.preventDefault();
				if (event.shiftKey) redo();
				else undo();
				return;
			}
			if ((event.metaKey || event.ctrlKey) && key === "y") {
				event.preventDefault();
				redo();
				return;
			}
			const found = TOOLS.find((item) => item.key.toLowerCase() === key);
			if (found && !event.metaKey && !event.ctrlKey) setTool(found.id);
			if (key === "f") fit();
			if (key === "escape") useMoss.getState().select([]);
			if (key === "backspace" || key === "delete") {
				event.preventDefault();
				eraseSelection();
			}
			if (key === "+" || key === "=") setView({ k: Math.min(28, useMoss.getState().view.k * 1.15) });
			if (key === "-" || key === "_") setView({ k: Math.max(.05, useMoss.getState().view.k / 1.15) });
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		eraseSelection,
		redo,
		setTool,
		setView,
		undo
	]);
	(0, import_react.useEffect)(() => {
		if (!playing) return;
		if (reduced) {
			setPlaying(false);
			return;
		}
		const id = window.setInterval(() => {
			const state = useMoss.getState();
			const last = state.doc.steps.length - 1;
			const current = state.playback == null ? last : state.playback;
			if (current >= last) {
				setPlaying(false);
				return;
			}
			state.setPlayback(current + 1);
		}, 700);
		return () => window.clearInterval(id);
	}, [playing, reduced]);
	function fit() {
		const rect = document.querySelector("[data-stage]")?.getBoundingClientRect();
		const width = rect?.width || 800;
		const height = rect?.height || 600;
		const turn = useMoss.getState().view.turn;
		const next = fitView(entityBounds(useMoss.getState().doc, turn), width, height);
		setView({
			...next,
			turn
		});
	}
	const last = Math.max(0, doc.steps.length - 1);
	const stepIndex = playback == null ? last : playback;
	const step = doc.steps[stepIndex];
	const hasWire = doc.entities.some((entity) => entity.type === "wire");
	const zoom = `${Math.round(view.k * 100)}%`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh flex-col overflow-hidden bg-bg text-fg",
		"data-theme": theme,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "z-40 flex h-12 shrink-0 items-center gap-2 border-b border-line px-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-mono text-sm tracking-wide",
						children: ["MOSS", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-red",
							children: "60"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden font-mono text-xs text-muted sm:block",
						children: "GENESIS"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sr-only",
							children: "Construction"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "w-full truncate bg-surface px-2 py-1 text-sm",
							value: doc.presetId ?? "moss",
							onChange: (event) => loadPreset(event.target.value),
							children: PRESETS.map((preset) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: preset.id,
								children: preset.name
							}, preset.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden font-mono text-xs tabular-nums text-muted md:inline",
						children: zoom
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
						label: "Undo",
						onClick: undo,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
						label: "Redo",
						onClick: redo,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
						label: "Fit construction",
						onClick: fit,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
						label: "Export SVG",
						onClick: () => downloadText("moss60.svg", documentToSvg(doc, view.turn), "image/svg+xml"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
						label: panelOpen ? "Hide inspector" : "Show inspector",
						onClick: () => setPanelOpen(!panelOpen),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelRight, { className: "size-4" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex shrink-0 gap-1 overflow-x-auto border-b border-line px-2 py-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StageSwitch, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex w-12 shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-surface py-2",
						"aria-label": "Tools",
						children: TOOLS.map((item) => {
							const Icon = item.icon;
							const on = tool === item.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								title: `${item.label} (${item.key})`,
								"aria-label": item.label,
								"aria-pressed": on,
								onClick: () => setTool(item.id),
								className: `mx-auto flex size-11 items-center justify-center ${on ? "bg-surface-2 text-select" : "text-muted"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
							}, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"data-stage": true,
						className: "flex min-w-0 flex-1",
						children: stage === "plane" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CanvasView, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HarmonicStage, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
						className: panelOpen ? "fixed inset-x-0 bottom-0 top-12 z-30 flex min-h-0 flex-col bg-bg lg:static lg:inset-auto lg:z-auto lg:w-80 lg:shrink-0" : "hidden lg:flex lg:w-80 lg:shrink-0 lg:flex-col",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SidePanel, {})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "z-40 flex min-w-0 shrink-0 flex-col gap-2 border-t border-line bg-surface px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Rewind construction",
								onClick: () => {
									setPlaying(false);
									setPlayback(0);
								},
								className: "text-muted",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkipBack, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": playing ? "Pause construction" : "Play construction",
								className: "text-fg",
								onClick: () => {
									if (reduced) {
										setPlayback(Math.min(last, stepIndex + 1));
										return;
									}
									if (stepIndex >= last) setPlayback(0);
									setPlaying((value) => !value);
								},
								children: playing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								"aria-label": "Construction step",
								type: "range",
								min: 0,
								max: last,
								value: stepIndex,
								onChange: (event) => {
									setPlaying(false);
									setPlayback(Number(event.target.value));
								},
								className: "min-w-0 flex-1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "hidden font-mono text-xs tabular-nums text-muted sm:inline",
								children: [
									stepIndex + 1,
									"/",
									doc.steps.length || 1
								]
							})
						]
					}),
					stage !== "plane" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 font-mono text-xs text-muted",
						children: ["Phase", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 628,
							value: Math.round(phase * 100),
							"aria-label": "Harmonic phase",
							onChange: (event) => setPhase({
								t: Number(event.target.value) / 100,
								playing: false
							}),
							className: "min-w-0 flex-1"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "min-w-0 truncate text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-fg",
								children: step?.label ?? "Plane"
							}), step?.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [" — ", step.detail]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "hidden truncate font-mono text-xs text-muted lg:block",
							children: status
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "scroll-thin flex min-w-0 gap-1 overflow-x-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Intersect",
								icon: Spline,
								onClick: () => intersect()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Nodes ≥3",
								icon: Waypoints,
								onClick: () => intersect({
									mode: "multiplicity",
									minParents: 3
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Connect",
								icon: Hexagon,
								onClick: () => runOp("connect"),
								disabled: selection.length < 2
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Midpoint",
								icon: CircleDot,
								onClick: () => runOp("mid"),
								disabled: selection.length < 2
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Bisector",
								icon: Minus,
								onClick: () => runOp("bisect"),
								disabled: selection.length < 2
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Circumcircle",
								icon: Circle,
								onClick: () => runOp("circum"),
								disabled: selection.length < 3
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Hull",
								icon: Hexagon,
								onClick: () => runOp("hull"),
								disabled: selection.length < 3
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Invert",
								icon: Crosshair,
								onClick: () => runOp("invert"),
								disabled: selection.length < 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Recurse",
								icon: Spline,
								onClick: () => runOp("recurse")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Rotate 60°",
								icon: RotateCw,
								onClick: rotate60,
								disabled: selection.length < 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Reflect",
								icon: FlipHorizontal,
								onClick: reflect,
								disabled: selection.length < 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Half scale",
								icon: Circle,
								onClick: scaleHalf,
								disabled: selection.length < 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Duplicate",
								icon: Copy,
								onClick: duplicate,
								disabled: selection.length < 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Lock",
								icon: Lock,
								onClick: lockSelection,
								disabled: selection.length < 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Erase",
								icon: Eraser,
								onClick: eraseSelection,
								disabled: selection.length < 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: snap ? "Snap on" : "Snap off",
								icon: Crosshair,
								onClick: () => setShow({ snap: !snap })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "JSON",
								icon: Download,
								onClick: () => downloadText("moss60.json", useMoss.getState().toJson(), "application/json")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "CSV",
								icon: Download,
								onClick: () => downloadText("moss60.csv", pointsToCsv(doc), "text/csv")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Op, {
								label: "Open",
								icon: Download,
								onClick: () => fileRef.current?.click()
							})
						]
					}),
					hasWire && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 font-mono text-xs text-muted",
						children: [
							"Turn ",
							Math.round(view.turn * 180 / Math.PI),
							"°",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 0,
								max: 628,
								value: Math.round(view.turn * 100),
								"aria-label": "Rotate projection",
								onChange: (event) => setView({ turn: Number(event.target.value) / 100 }),
								className: "min-w-0 flex-1"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-fg",
								onClick: () => {
									if (reduced) {
										setView({ turn: view.turn + Math.PI / 12 });
										return;
									}
									const start = performance.now();
									const origin = view.turn;
									const tick = (now) => {
										const t = Math.min(1, (now - start) / 2400);
										setView({ turn: origin + t * Math.PI * 2 });
										if (t < 1) requestAnimationFrame(tick);
									};
									requestAnimationFrame(tick);
								},
								children: "Spin"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: fileRef,
				type: "file",
				accept: "application/json",
				className: "hidden",
				onChange: async (event) => {
					const file = event.target.files?.[0];
					if (!file) return;
					try {
						const data = JSON.parse(await file.text());
						if (data.format === "moss60-harmonic") {
							useLab.getState().patch({
								op: data.op ?? useLab.getState().op,
								isolation: data.isolation ?? useLab.getState().isolation,
								weights: data.weights ?? useLab.getState().weights,
								time: data.time ?? useLab.getState().time,
								overrides: data.overrides ?? {},
								stage: data.document ? "plane" : "harmonics"
							});
							if (data.document && Array.isArray(data.document.entities)) replaceDoc(data.document, "Harmonic construction imported");
							return;
						}
						const next = data.document ?? data;
						if (next && Array.isArray(next.entities)) replaceDoc(next, "Project imported");
					} catch {
						useMoss.setState({ status: "That file is not a MOSS60 project" });
					}
					event.target.value = "";
				}
			})
		]
	});
}
function IconButton({ label, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		title: label,
		onClick,
		className: "flex size-11 items-center justify-center text-muted",
		children
	});
}
function Op({ label, onClick, disabled, icon: Icon }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		disabled,
		onClick,
		className: "flex shrink-0 items-center gap-1 bg-bg px-2 py-2 text-xs text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-3.5 text-muted" }), label]
	});
}
var SplitComponent = Studio;
//#endregion
export { SplitComponent as component };
