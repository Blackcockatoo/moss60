import assert from "node:assert/strict";
import { test } from "node:test";
import { DIGITS, N } from "../src/core/sequences.ts";
import { cueWeights } from "./akashic-plasticity.mjs";

const start = "2026-11-01T00:00:00.000Z";
const later = "2026-11-08T00:00:00.000Z";

function signal(result, recordedAt = start, cues = ["animation"]) {
  return { result, recordedAt, cues };
}

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, `Expected ${expected}, got ${actual}`);
}

test("MOSS60 digits control strengthening, weakening and retention", () => {
  const event = signal("helped");
  const initial = cueWeights([event], start).get("animation");
  const { slot, strengthen, weaken, weeklyRetention } = initial;
  assert.ok(slot >= 0 && slot < N);
  near(strengthen, (DIGITS.red[slot] + 2) / 40);
  near(weaken, (DIGITS.blue[slot] + 2) / 40);
  near(weeklyRetention, 0.6 + DIGITS.black[slot] / 25);
  near(initial.weight, strengthen);

  const feedback = [signal("misled", later), event];
  near(cueWeights(feedback, start).get("animation").weight, strengthen);
  const decayed = cueWeights([event], later).get("animation").weight;
  near(decayed, strengthen * weeklyRetention);
  near(cueWeights(feedback, later).get("animation").weight, decayed + weaken * (-1 - decayed));
});

test("repetition saturates at bounded weights and fresh feedback can reverse them", () => {
  const helpful = Array.from({ length: 500 }, () => signal("helped"));
  const misleading = Array.from({ length: 500 }, () => signal("misled", later));
  near(cueWeights(helpful, start).get("animation").weight, 1);
  const weight = cueWeights([...helpful, ...misleading], later).get("animation").weight;
  near(weight, -1);
  assert.ok(weight >= -1);
});

test("two distinct cues in the same slot retain separate weights", () => {
  const cues = Array.from({ length: N + 1 }, (_, i) => `cue${i}`);
  const weights = cueWeights([signal("helped", start, cues)], start);
  const bySlot = new Map();
  for (const weight of weights.values()) {
    if (!bySlot.has(weight.slot)) bySlot.set(weight.slot, []);
    bySlot.get(weight.slot).push(weight.cue);
  }
  const [first, second] = [...bySlot.values()].find((group) => group.length > 1);
  const trained = cueWeights([signal("helped", start, [first])], start);
  assert.ok(trained.has(first));
  assert.ok(!trained.has(second));
});
