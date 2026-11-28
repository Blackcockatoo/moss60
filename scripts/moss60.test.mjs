import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { phasors } from "../src/core/sequences.ts";

const cli = fileURLToPath(new URL("./moss60.mjs", import.meta.url));

function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
}

test("MOSS60 geometry export includes all three default mappings and optional intersections", () => {
  const project = run("geometry", "moss");
  assert.equal(project.status, 0, project.stderr);
  const { document, strands } = JSON.parse(project.stdout);
  assert.equal(strands.blue.length, 60);
  assert.equal(strands.blue[0], "0");
  for (const [layer, role] of [
    ["red", "lattice"],
    ["blue", "chord"],
    ["black", "digit-radius"],
  ]) {
    assert.ok(document.entities.some((entity) => entity.layer === layer && entity.role === role));
  }

  const seed = run("geometry", "seed", "--intersections");
  assert.equal(seed.status, 0, seed.stderr);
  assert.ok(JSON.parse(seed.stdout).document.entities.some((entity) => entity.isIntersection));

  const svg = run("geometry", "seed", "--format", "svg");
  assert.equal(svg.status, 0, svg.stderr);
  assert.match(svg.stdout, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
});

test("60 equal trace samples reconstruct the source phasors and wrap without a duplicate endpoint", () => {
  const trace = run("trace", "--samples", "60", "--mix", "K");
  assert.equal(trace.status, 0, trace.stderr);
  const { format, version, samples } = JSON.parse(trace.stdout);
  assert.equal(format, "moss60-trace");
  assert.equal(version, 1);
  assert.equal(samples.length, 60);
  const expected = { red: phasors("red"), blue: phasors("blue"), black: phasors("black") };
  for (const [index, sample] of samples.entries()) {
    assert.equal(sample.phase, index / 60);
    assert.deepEqual(sample.mixed, sample.black);
    for (const strand of Object.keys(expected)) {
      const actual = sample[strand];
      const target = expected[strand][index];
      assert.ok(Math.hypot(actual.re - target.re, actual.im - target.im) < 1e-10);
    }
  }
});

test("the CLI reports input errors on stderr and leaves stdout empty", () => {
  for (const args of [
    ["geometry", "typo"],
    ["geometry", "seed", "--format", "pdf"],
    ["trace", "--samples", "4e2"],
    ["trace", "--samples", "59"],
    ["trace", "--mix", "invalid"],
    ["trace", "--isolation", "invalid"],
    ["check", "--unsupported"],
  ]) {
    const result = run(...args);
    assert.equal(result.status, 2, args.join(" "));
    assert.equal(result.stdout, "");
    assert.match(result.stderr, /^moss60:/);
  }
});
