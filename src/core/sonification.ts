import { chainLinks, type Isolation, type SlotOverride, spectrumOf } from "./fourier.ts";
import type { StrandId } from "./sequences.ts";

export interface Voice {
  strand: StrandId;
  k: number;
  frequencyHz: number;
  amplitude: number;
  phase: number;
}

/** Coefficient magnitude → amplitude, argument → phase, signed frequency → oscillator frequency. */
export function voicesFor(
  strand: StrandId,
  isolation: Isolation,
  overrides: Readonly<Record<string, SlotOverride>>,
  baseHz: number,
): Voice[] {
  const local: Record<number, SlotOverride> = {};
  const prefix = `${strand}:`;
  for (const [key, value] of Object.entries(overrides)) {
    if (key.startsWith(prefix)) local[Number(key.slice(prefix.length))] = value;
  }
  const links = chainLinks(spectrumOf(strand), isolation, local);
  return links
    .filter((link) => link.frequency !== 0)
    .map((link) => ({
      strand,
      k: link.k,
      frequencyHz: baseHz * Math.abs(link.frequency) * link.speed,
      amplitude: link.radius,
      phase: link.phase + (link.direction < 0 ? Math.PI : 0),
    }));
}

export function mixVoices(groups: Voice[][], seconds: number, sampleRate: number): Float32Array {
  const length = Math.max(1, Math.floor(seconds * sampleRate));
  const out = new Float32Array(length);
  const all = groups.flat();
  const sum = all.reduce((s, v) => s + v.amplitude, 0) || 1;
  for (const voice of all) {
    const amp = (voice.amplitude / sum) * 0.7;
    const omega = (2 * Math.PI * voice.frequencyHz) / sampleRate;
    for (let i = 0; i < length; i++) out[i] += amp * Math.sin(omega * i + voice.phase);
  }
  let peak = 0;
  for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(out[i]));
  if (peak > 0.85) {
    const scale = 0.85 / peak;
    for (let i = 0; i < length; i++) out[i] *= scale;
  }
  return out;
}

export function encodeWav(samples: Float32Array, sampleRate: number): Uint8Array {
  const bytes = 44 + samples.length * 2;
  const buffer = new ArrayBuffer(bytes);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, bytes - 8, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i] ?? 0));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }
  return new Uint8Array(buffer);
}

export function stereoFrames(left: Float32Array, right: Float32Array, sampleRate: number): Uint8Array {
  const n = Math.min(left.length, right.length);
  const bytes = 44 + n * 4;
  const buffer = new ArrayBuffer(bytes);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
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
