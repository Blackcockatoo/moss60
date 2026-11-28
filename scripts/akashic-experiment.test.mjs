import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { DIGITS } from "../src/core/sequences.ts";
import {
  applyObservation,
  experimentData,
  selectProbe,
  stressExperiment,
} from "./akashic-experiment.mjs";

const cli = fileURLToPath(new URL("./moss60.mjs", import.meta.url));
const geometryUrl = new URL("../examples/akashic/metapet-experiment.json", import.meta.url);
const offlineUrl = new URL("../examples/akashic/offline-experiment.json", import.meta.url);
const decisionUrl = new URL("../examples/akashic/metapet-decision.json", import.meta.url);
const sample = JSON.parse(readFileSync(geometryUrl, "utf8"));

function cliRun(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
}

function cliJson(...args) {
  const result = cliRun(...args);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("one-observation policy picks the cheapest equally informative safe probe", () => {
  const [visual, trace, profile] = sample.probes;
  const experiment = experimentData({
    ...sample,
    probes: [
      visual,
      trace,
      profile,
      { ...trace, id: "irreversible", cost: 0, reversible: false },
      { ...trace, id: "over-budget", cost: sample.budget + 1 },
    ],
  });
  assert.deepEqual(
    selectProbe(experiment).map(({ id }) => id),
    ["trace-event-and-frame", "playback-profile"],
  );
  assert.deepEqual(selectProbe(experiment, 3), []);
  assert.throws(() => applyObservation(experiment, "irreversible", "no-event"), /reversible probe/);
  assert.throws(() => applyObservation(experiment, "over-budget", "no-event"), /within budget/);
});

test("ambiguous, unreadable and unpredicted observations preserve uncertainty", () => {
  const experiment = experimentData(sample);
  const probe = "trace-event-and-frame";
  const outcomes = {
    "event-only": ["one-supported", "frame-stalled"],
    "event-and-frame": ["model-mismatch", "dispatch-missing", "frame-stalled"],
    unknown: ["inconclusive", "dispatch-missing", "frame-stalled"],
  };
  for (const [outcome, expected] of Object.entries(outcomes)) {
    const result = applyObservation(experiment, probe, outcome);
    assert.deepEqual([result.status, ...result.remaining], expected);
    assert.deepEqual(result.revisit, []);
  }
  assert.throws(() => applyObservation(experiment, probe, "typo"), /not declared/);
  const ambiguous = applyObservation(experiment, "visual-check", "still");
  assert.equal(ambiguous.status, "multiple-supported");
  assert.equal(ambiguous.remaining.length, 2);
});

test("strand stress is reproducible and records deferrals separately", () => {
  const experiment = experimentData(sample);
  const summary = stressExperiment(experiment);
  assert.equal(summary.scenarioCount, 60);
  assert.equal(summary.challengeCases.length, 4);
  for (const entry of summary.challengeCases) {
    assert.ok(["inconclusive", "model-mismatch"].includes(entry.status));
    assert.equal(entry.remaining.length, 2);
  }
  assert.deepEqual(summary, stressExperiment(experiment));
  assert.deepEqual(summary.immediate, { correct: 24, wrong: 36, deferred: 0, modeledCost: 1728 });
  assert.deepEqual(summary.oneObservation, {
    correct: 36,
    wrong: 0,
    deferred: 24,
    modeledCost: 72,
  });
  for (const [index, scenario] of summary.cases.entries()) {
    assert.equal(scenario.visibility, DIGITS.red[index]);
    assert.equal(scenario.rollbackMultiplier, 1 + DIGITS.black[index]);
  }
  assert.equal(
    cliJson("probe", fileURLToPath(geometryUrl), "--visibility", "3").recommendation,
    null,
  );
});

test("the CLI appends evidence and surfaces parked plans only when their trigger is observed", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "moss60-experiment-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, "decisions.jsonl");
  const original = cliJson("record", fileURLToPath(decisionUrl), "--log", path);
  const run = cliJson("probe-start", original.id, fileURLToPath(offlineUrl), "--log", path);
  assert.equal(run.probeId, "two-tab-restore");
  assert.equal(run.recommendation.cost, 4);
  assert.equal(
    cliRun("observe", original.id, "both-retained", "--source", "test", "--log", path).status,
    2,
  );
  const observe = ["observe", run.id];
  assert.equal(cliRun(...observe, "both-retained", "--log", path).status, 2);

  const uncertain = cliJson(
    ...observe,
    "unknown",
    "--source",
    "Incomplete local trace",
    "--log",
    path,
  );
  assert.deepEqual(uncertain.revisit, []);
  const observed = cliJson(
    ...observe,
    "both-retained",
    "--source",
    "Disposable-profile trace",
    "--log",
    path,
  );
  assert.equal(observed.revisit[0].id, "offline-edits");
  assert.equal(observed.runId, run.id);
  assert.equal(observed.manifestHash, run.manifestHash);
  assert.equal(observed.planHash, run.planHash);
  assert.match(observed.manifestHash, /^[a-f0-9]{64}$/);
  assert.equal(observed.source, "Disposable-profile trace");
  assert.match(observed.question, /disposable profile/);
  assert.equal(typeof observed.hypotheses["last-write-wins"], "string");

  const handover = cliJson("handover", original.id, "--log", path);
  assert.deepEqual(handover.record, original);
  assert.deepEqual(handover.observations, [uncertain, observed]);
  assert.deepEqual(handover.experimentRuns, [run]);
  const query = ["recall", original.symptom, "--project", original.project, "--log", path];
  assert.deepEqual(cliJson(...query).matches[0].observations, [uncertain, observed]);
  assert.deepEqual(cliJson(...query, "--before", original.recordedAt).matches[0].observations, []);
  assert.deepEqual(cliJson("replay", original.id, "--log", path).record, original);
  const markdown = cliRun("handover", original.id, "--format", "markdown", "--log", path);
  assert.equal(markdown.status, 0, markdown.stderr);
  assert.match(markdown.stdout, /Reconsider enabling offline edits/);
});

test("observing a run uses the saved predictions after the source manifest changes", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "moss60-snapshot-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, "decisions.jsonl");
  const manifestPath = join(dir, "manifest.json");
  const manifest = structuredClone(sample);
  writeFileSync(manifestPath, JSON.stringify(manifest));
  const decision = cliJson("record", fileURLToPath(decisionUrl), "--log", path);
  assert.equal(
    cliRun("probe-start", decision.id, manifestPath, "--visibility", "3", "--log", path).status,
    2,
  );
  const run = cliJson("probe-start", decision.id, manifestPath, "--log", path);
  const trace = manifest.probes.find(({ id }) => id === run.probeId);
  trace.predictions["dispatch-missing"] = ["event-only"];
  trace.predictions["frame-stalled"] = ["no-event"];
  writeFileSync(manifestPath, JSON.stringify(manifest));

  const observe = ["observe", run.id, "no-event", "--source", "Test trace", "--log", path];
  const result = cliJson(...observe);
  assert.deepEqual(result.remaining, ["dispatch-missing"]);

  const log = readFileSync(path, "utf8")
    .trimEnd()
    .split("\n")
    .map((line) => JSON.parse(line));
  log[1].manifest = manifest;
  writeFileSync(path, log.map((entry) => JSON.stringify(entry)).join("\n") + "\n");
  const changed = cliRun(...observe);
  assert.equal(changed.status, 2);
  assert.match(changed.stderr, /does not match its digest/);
});
