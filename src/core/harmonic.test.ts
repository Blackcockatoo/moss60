import assert from "node:assert/strict";
import { test } from "node:test";
import { harmonicChecks } from "./acceptance.ts";
import { provenanceOf } from "./exchange.ts";
import { spectrumOf } from "./fourier.ts";
import { buildGlyph } from "./glyphs.ts";
import { IDENTITY_TIME, UNIT_WEIGHTS } from "./synthesis.ts";

test("harmonic acceptance", () => {
  const checks = harmonicChecks();
  const failed = checks.filter((c) => !c.pass);
  assert.deepEqual(
    failed.map((c) => `${c.id}: ${c.detail}`),
    [],
  );
});

test("provenance keeps the strands and a stable glyph", () => {
  const glyph = buildGlyph({ op: "R", isolation: "all", weights: UNIT_WEIGHTS, time: IDENTITY_TIME, overrides: {} });
  const payload = provenanceOf({
    op: "R",
    isolation: "all",
    weights: UNIT_WEIGHTS,
    time: IDENTITY_TIME,
    overrides: {},
  });
  const round = JSON.parse(JSON.stringify(payload));
  assert.equal(round.strands.blue[0], "0");
  assert.equal(round.strands.black[0], "0");
  assert.equal(round.lucas, "213471897639");
  assert.equal(glyph.id, buildGlyph({ op: "R", isolation: "all", weights: UNIT_WEIGHTS, time: IDENTITY_TIME, overrides: {} }).id);
  assert.ok(spectrumOf("black").nonzero === 48);
});
