import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { DIGITS } from "../src/core/sequences.ts";

const cli = fileURLToPath(new URL("./moss60.mjs", import.meta.url));
const fixture = JSON.parse(
  readFileSync(new URL("../examples/akashic/metapet-decision.json", import.meta.url), "utf8"),
);
const rules = fileURLToPath(new URL("../examples/akashic/strategies.json", import.meta.url));

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), "moss60-record-"));
  const file = join(dir, "decisions.jsonl");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function run(...args) {
    return spawnSync(process.execPath, [cli, ...args, "--log", file], { encoding: "utf8" });
  }
  function json(...args) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  }
  function input(name, value) {
    const path = join(dir, name);
    writeFileSync(path, JSON.stringify(value));
    return path;
  }
  return { file, run, json, input };
}

test("decision and outcome are separate entries and cutoff readers cannot see the outcome", (t) => {
  const { file, json, run, input } = setup(t);
  const decision = json("record", input("decision.json", fixture));
  const original = readFileSync(file, "utf8");
  const outcome = json(
    "outcome",
    decision.id,
    input("outcome.json", { summary: "Later result", switchedAt: decision.recordedAt }),
  );
  assert.ok(outcome.recordedAt > decision.recordedAt);
  assert.equal(
    JSON.parse(readFileSync(file, "utf8").split("\n")[0]).blue.forecast,
    fixture.blue.forecast,
  );
  assert.ok(readFileSync(file, "utf8").startsWith(original));
  if (process.platform !== "win32") assert.equal(statSync(file).mode & 0o077, 0);

  const query = ["recall", "animation lab main pet stays still", "--project", "MetaPet"];
  assert.equal(json(...query).matches[0].outcomes[0].summary, "Later result");
  assert.deepEqual(json(...query, "--before", decision.recordedAt).matches[0].outcomes, []);
  assert.deepEqual(json(...query, "--before", "2026-11-01T00:00:01Z").matches, []);

  const handover = json("handover", decision.id);
  assert.equal(handover.outcomes[0].switchedAt, decision.recordedAt);
  const brief = run("handover", decision.id, "--format", "markdown");
  assert.equal(brief.status, 0, brief.stderr);
  assert.match(brief.stdout, /Switch trigger/);
  assert.match(brief.stdout, /Illustrative MetaPet reproduction/);
  assert.match(brief.stdout, /Later result/);

  const replay = json("replay", decision.id, "--rules", rules, "--seed", "42");
  assert.equal(replay.cutoff, decision.recordedAt);
  assert.deepEqual(replay.record, decision);
  assert.doesNotMatch(JSON.stringify(replay), /Later result/);
  assert.equal(replay.groups.moss60.scenarios.length, 60);
  assert.equal(replay.groups.random.scenarios.length, 60);
  assert.equal(replay.groups.critical.scenarios.length, 4);
  const first = replay.groups.moss60.scenarios[0];
  assert.equal(first.pairedWith, "moss-30");
  assert.deepEqual(
    [first.timePressure, first.evidenceQuality, first.switchCost],
    [DIGITS.red[0], DIGITS.blue[0], DIGITS.black[0]],
  );
  assert.ok(replay.groups.moss60.changedActions > 0);
  assert.deepEqual(replay.groups.critical.scenarios[2].actions, ["escalate", "escalate"]);
  assert.deepEqual(json("replay", decision.id, "--rules", rules, "--seed", "42"), replay);
  assert.notDeepEqual(
    json("replay", decision.id, "--seed", "43").groups.random.scenarios.map(
      ({ timePressure }) => timePressure,
    ),
    replay.groups.random.scenarios.map(({ timePressure }) => timePressure),
  );
});

test("recall ranks close symptoms and can abstain across ten MetaPet and lookalike queries", (t) => {
  const { json, input } = setup(t);
  const main = json("record", input("main.json", fixture));
  const engine = json(
    "record",
    input("engine.json", {
      ...fixture,
      symptom:
        "Animation sprite jitter occurs in both the lab and preview under timeline playback.",
      red: {
        evidence: [
          {
            observation: "The sprite frame jitters on a timeline interpolation step.",
            source: "Illustrative engine reproduction",
            availableAt: fixture.red.evidence[0].availableAt,
          },
        ],
      },
      black: {
        decision: "Inspect animation timeline interpolation.",
        nextCheck: "Compare consecutive sprite frames in the timeline.",
      },
    }),
  );
  const palette = json(
    "record",
    input("palette.json", {
      ...fixture,
      subsystem: "wardrobe",
      symptom: "Wardrobe shows faded palette colours after a costume change.",
      red: {
        evidence: [
          {
            observation: "Costume palette changes after saving.",
            source: "Illustrative wardrobe reproduction",
            availableAt: fixture.red.evidence[0].availableAt,
          },
        ],
      },
      black: {
        decision: "Inspect the palette mapping.",
        nextCheck: "Compare the saved and loaded palette.",
      },
    }),
  );

  for (const [query, expected] of [
    ["Expression animation runs in the lab but main pet screen stays still", main.id],
    ["Main pet stays idle while same expression plays in lab", main.id],
    ["Main pet screen stays still after expression input", main.id],
    ["Timeline playback produces animation sprite jitter", engine.id],
    ["Sprite frame jitters during timeline interpolation", engine.id],
    ["Wardrobe costume change leaves faded palette colours", palette.id],
    ["Database connection refused during server startup", undefined],
    ["Pet animation", undefined],
    ["Audio stops when the tablet sleeps", undefined],
    ["A loading spinner persists on onboarding", undefined],
  ]) {
    assert.equal(
      json("recall", query, "--project", "MetaPet").matches[0]?.record.id,
      expected,
      query,
    );
  }
  assert.deepEqual(json("recall", fixture.symptom, "--project", "Other project").matches, []);
  assert.deepEqual(
    json("recall", fixture.symptom, "--project", "MetaPet", "--subsystem", "wardrobe").matches,
    [],
  );
});

test("rejects future evidence and invalid outcomes without creating log entries", (t) => {
  const { file, json, run, input } = setup(t);
  assert.equal(json("recall", "animation lab", "--project", "MetaPet").matches.length, 0);
  const recorded = json("record", input("decision.json", fixture));
  const original = readFileSync(file, "utf8");
  const badInput = {
    ...fixture,
    red: { evidence: [{ ...fixture.red.evidence[0], availableAt: "2999-11-01T00:00:00Z" }] },
  };
  const future = run("record", input("future.json", badInput));
  assert.equal(future.status, 2);
  assert.match(future.stderr, /already be available/);
  const earlySwitch = run(
    "outcome",
    recorded.id,
    input("early.json", { summary: "Too early", switchedAt: "2000-01-01T00:00:00Z" }),
  );
  assert.equal(earlySwitch.status, 2);
  assert.match(earlySwitch.stderr, /at or after the decision/);
  assert.equal(readFileSync(file, "utf8"), original);
});
