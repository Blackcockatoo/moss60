import { createHash } from "node:crypto";
import { DIGITS, N } from "../src/core/sequences.ts";

const weekMs = 7 * 24 * 60 * 60 * 1000;

function parameters(cue) {
  const slot = createHash("sha256").update(cue).digest().readUInt32BE(0) % N;
  return {
    slot,
    strengthen: (DIGITS.red[slot] + 2) / 40,
    weaken: (DIGITS.blue[slot] + 2) / 40,
    weeklyRetention: 0.6 + DIGITS.black[slot] / 25,
  };
}

function decay(state, at) {
  return state.weight * state.weeklyRetention ** ((at - state.updatedAt) / weekMs);
}

export function cueWeights(feedback, before) {
  const cutoff = Date.parse(before);
  const states = new Map();
  const ordered = feedback
    .filter((event) => event.recordedAt <= before)
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));

  for (const event of ordered) {
    const at = Date.parse(event.recordedAt);
    const helped = event.result === "helped";
    for (const cue of event.cues) {
      const previous = states.get(cue);
      const settings = previous ?? parameters(cue);
      const weight = previous ? decay(previous, at) : 0;
      const target = helped ? 1 : -1;
      const rate = helped ? settings.strengthen : settings.weaken;
      states.set(cue, { ...settings, weight: weight + rate * (target - weight), updatedAt: at });
    }
  }

  return new Map(
    [...states].map(([cue, state]) => [
      cue,
      {
        cue,
        slot: state.slot,
        strengthen: state.strengthen,
        weaken: state.weaken,
        weeklyRetention: state.weeklyRetention,
        weight: decay(state, cutoff),
      },
    ]),
  );
}
