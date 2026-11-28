import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./akashic-decision-benchmark.mjs", import.meta.url));
function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
}

function json(...args) {
  const result = run(...args);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("decision prompts are deterministic and expose only the trial ID and the blinded prompt", () => {
  const trials = json("prepare");
  assert.deepEqual(json("prepare"), trials);
  assert.equal(trials.length, 45);
  assert.equal(new Set(trials.map((trial) => trial.trialId)).size, trials.length);
  for (const trial of trials) {
    assert.deepEqual(Object.keys(trial), ["trialId", "prompt"]);
    assert.match(trial.trialId, /^[a-f0-9]{24}$/);
    assert.equal([...trial.prompt.matchAll(/^[ABC]\. .+/gm)].length, 3);
    assert.doesNotMatch(trial.prompt, /https?:\/\/|answer key|correct choice/i);
  }
});

test("scoring rejects missing and duplicated trial responses and reports paired results", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "moss60-decision-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, "responses.json");
  const responses = json("prepare").map(({ trialId }) => ({ trialId, choice: "abstain" }));
  writeFileSync(path, JSON.stringify(responses.slice(1)));
  assert.match(run("score", path).stderr, /Expected 45 responses, got 44/);

  writeFileSync(path, JSON.stringify([...responses, responses[0]]));
  assert.match(run("score", path).stderr, /Unknown or duplicate trial ID/);

  writeFileSync(path, JSON.stringify(responses));
  const report = json("score", path);
  assert.equal(report.scores.none.abstained, 10);
  assert.equal(report.scores.lookalike.recallShown, 5);
  assert.deepEqual(
    report.paired.find(({ mode }) => mode === "lookalike"),
    {
      mode: "lookalike",
      control: "none",
      wins: 0,
      losses: 0,
      ties: 5,
      samePrompt: 0,
    },
  );
});
