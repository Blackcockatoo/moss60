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

test("feedback changes recall for matching cues and preserves the static and historical rankings", (t) => {
  const { file, json, run, input } = setup(t);
  const evidence = {
    observation: "Keyboard shortcut ignores spacebar input.",
    availableAt: fixture.red.evidence[0].availableAt,
    source: "Illustrative shortcut reproduction",
  };
  const decision = {
    ...fixture,
    symptom: `${fixture.symptom} The keyboard shortcut also ignores spacebar input.`,
    red: { evidence: [...fixture.red.evidence, evidence] },
  };
  const older = json("record", input("older.json", decision));
  const newer = json("record", input("newer.json", decision));
  const query = "animation lab main pet stays still";
  const matching = ["recall", query, "--project", "MetaPet"];
  const other = ["recall", "keyboard shortcut ignores spacebar input", "--project", "MetaPet"];

  assert.equal(json(...matching).matches[0].record.id, newer.id);
  const learned = json("learn", older.id, query, "--result", "helped");
  assert.equal(learned.type, "feedback");
  assert.equal(json(...matching).matches[0].record.id, older.id);
  assert.ok(json(...matching).matches[0].ranking.learned > 0);
  assert.equal(json(...matching, "--static").matches[0].record.id, newer.id);
  assert.equal(json(...matching, "--before", newer.recordedAt).matches[0].record.id, newer.id);
  assert.equal(json(...other).matches[0].record.id, newer.id);
  assert.equal(json("plasticity", older.id, "--before", newer.recordedAt).cues.length, 0);
  assert.equal(json("plasticity", older.id).cues.length, learned.cues.length);

  for (let i = 0; i < 8; i++) json("learn", older.id, query, "--result", "misled");
  assert.equal(json(...matching).matches[0].record.id, newer.id);
  assert.ok(json("plasticity", older.id).cues.every(({ weight }) => weight < 0));
  assert.ok(json(...matching, "--before", learned.recordedAt).matches[0].ranking.learned > 0);
  assert.equal(json("handover", older.id).outcomes.length, 0);
  assert.deepEqual(json("replay", older.id).record, older);

  const original = readFileSync(file, "utf8");
  const unrelated = run("learn", older.id, "server database disconnects", "--result", "helped");
  assert.equal(unrelated.status, 2);
  assert.equal(readFileSync(file, "utf8"), original);
});

test("transfer recall requires both signals, respects the cutoff, and learns across aliases", (t) => {
  const { file, json, input, run } = setup(t);
  const decision = json("record", input("decision.json", fixture));
  const firstQuery = "sync milestone after a session reset";
  const secondQuery = "reload dropped the counter unexpectedly";
  const recall = (query, ...args) => json("recall", query, "--project", "MetaPet", ...args).matches;

  assert.deepEqual(recall(firstQuery), []);
  const transfer = {
    signals: [
      ["milestone", "counter"],
      ["session reset", "reload"],
    ],
    check: "Compare the latest observation with the persisted maximum.",
    ruleOut: "The saved and live values agree.",
  };
  const annotation = json("annotate", decision.id, input("transfer.json", transfer));
  assert.equal(annotation.type, "transfer");
  assert.deepEqual(recall(firstQuery, "--before", decision.recordedAt), []);
  const match = recall(firstQuery)[0];
  assert.equal(match.kind, "analogy");
  assert.deepEqual(match.suggestion, { check: transfer.check, ruleOut: transfer.ruleOut });
  assert.match(match.reason, /milestone, session reset/);
  assert.equal(recall(secondQuery)[0].record.id, decision.id);
  assert.deepEqual(recall("Milestone graph has the wrong colour"), []);
  assert.deepEqual(recall(firstQuery, "--exact"), []);
  assert.deepEqual(recall(firstQuery, "--subsystem", "other"), []);
  assert.equal(recall(fixture.symptom)[0].kind, "direct");

  const feedback = json("learn", decision.id, firstQuery, "--result", "helped");
  assert.deepEqual(feedback.cues, match.cues);
  assert.ok(recall(secondQuery)[0].ranking.learned > 0);
  assert.equal(recall(secondQuery, "--static")[0].ranking.learned, 0);
  assert.equal(recall(secondQuery, "--before", annotation.recordedAt)[0].ranking.learned, 0);
  assert.deepEqual(json("handover", decision.id).transfer, transfer);
  assert.deepEqual(json("replay", decision.id).record, decision);

  // A revised check gets its own feedback history.
  const revised = { ...transfer, check: "Compare the restore event with the saved revision." };
  json("annotate", decision.id, input("changed.json", revised));
  assert.equal(recall(secondQuery)[0].ranking.learned, 0);
  assert.equal(recall(secondQuery)[0].suggestion.check, revised.check);
  assert.ok(recall(secondQuery, "--before", feedback.recordedAt)[0].ranking.learned > 0);

  const original = readFileSync(file, "utf8");
  const bad = { ...transfer, signals: [["counter"], ["Counter"]] };
  assert.equal(run("annotate", decision.id, input("bad.json", bad)).status, 2);
  assert.equal(readFileSync(file, "utf8"), original);
});

test("one phrase occurrence cannot satisfy overlapping transfer signals", (t) => {
  const { json, input } = setup(t);
  const transfer = {
    signals: [["school host"], ["host"]],
    check: "Inspect the route.",
    ruleOut: "The requested page responds normally.",
  };
  json("record", input("decision.json", { ...fixture, transfer }));
  const call = ["recall", "School host redirects visitors", "--project", "MetaPet"];
  assert.deepEqual(json(...call).matches, []);
});
