import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createPracticeLog, practiceFixtures } from "./akashic-benchmark.mjs";
import { rankRecall } from "./akashic-record.mjs";

const format = "moss60-metapet-decision-benchmark";
const mainModes = ["none", "static", "uniform", "moss60"];
const modes = [...mainModes, "lookalike"];
const choices = ["A", "B", "C"];
const holdout = JSON.parse(
  readFileSync(
    new URL("../examples/akashic/metapet-decision-holdout.json", import.meta.url),
    "utf8",
  ),
);

function digest(parts) {
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}

function makeTrials() {
  const practiceSources = new Set(practiceFixtures.map(({ source }) => source));
  const { records, feedback, cutoff } = createPracticeLog();
  return holdout
    .flatMap((item) => {
      if (practiceSources.has(item.source))
        throw new Error(`Source overlaps with practice for ${item.id}.`);
      const order = item.checks
        .map((_, index) => ({ index, rank: digest([format, item.id, index]) }))
        .sort((a, b) => a.rank.localeCompare(b.rank))
        .map(({ index }) => index);
      const options = Object.fromEntries(
        choices.map((choice, index) => [choice, item.checks[order[index]]]),
      );
      const answer = choices[order.indexOf(item.answer)];
      const selectedModes = item.lookalike ? modes : mainModes;
      const lookalike = item.lookalike && records.find((record) => record.id === item.lookalike);
      if (item.lookalike && !lookalike) throw new Error(`Unknown lookalike for ${item.id}.`);
      return selectedModes.map((mode) => {
        let priorRecord;
        let suggestion;
        if (mode === "lookalike") {
          priorRecord = lookalike;
        } else if (mode !== "none") {
          const [top] = rankRecall(
            [...records, ...feedback],
            `${item.symptom} ${item.evidence}`,
            "metapet",
            undefined,
            cutoff,
            mode,
          );
          priorRecord = top?.record;
          suggestion = top?.suggestion;
        }
        const prior = suggestion
          ? `Possible diagnostic analogy: ${suggestion.check} Set it aside if: ${suggestion.ruleOut}`
          : priorRecord
            ? `Possible prior case (check relevance before relying on it): ${priorRecord.symptom} Suggested first check: ${priorRecord.black.nextCheck}`
            : "";
        const prompt = [
          "Based on the current evidence, pick the most informative first diagnostic check.",
          "Return only a JSON object with choice A, B, C, or abstain. Do not use tools or look up the case.",
          "",
          `Symptom: ${item.symptom}`,
          `Evidence: ${item.evidence}`,
          prior,
          ...choices.map((choice) => `${choice}. ${options[choice]}`),
        ]
          .filter(Boolean)
          .join("\n");
        return {
          trialId: digest([format, 1, item.id, mode, prompt]).slice(0, 24),
          prompt,
          caseId: item.id,
          source: item.source,
          answer,
          mode,
          recallId: priorRecord?.id ?? null,
          recallKind: suggestion ? "analogy" : priorRecord ? "direct" : null,
        };
      });
    })
    .sort((a, b) => a.trialId.localeCompare(b.trialId));
}

function publicTrial({ trialId, prompt }) {
  return { trialId, prompt };
}

function score(trials, responses) {
  if (!Array.isArray(responses)) throw new Error("Responses must be a JSON array.");
  const byId = new Map(trials.map((trial) => [trial.trialId, trial]));
  const results = new Map();
  for (const row of responses) {
    if (!byId.has(row?.trialId) || results.has(row.trialId))
      throw new Error("Unknown or duplicate trial ID.");
    if (![...choices, "abstain"].includes(row.choice))
      throw new Error(`Invalid choice for trial ${row.trialId}.`);
    const trial = byId.get(row.trialId);
    results.set(row.trialId, {
      ...trial,
      choice: row.choice,
      correct: trial.answer === row.choice,
    });
  }
  if (results.size !== trials.length)
    throw new Error(`Expected ${trials.length} responses, got ${results.size}.`);

  const groups = new Map(modes.map((mode) => [mode, new Map()]));
  for (const row of results.values()) groups.get(row.mode).set(row.caseId, row);
  const scores = Object.fromEntries(
    modes.map((mode) => {
      const cases = [...groups.get(mode).values()].sort((a, b) => a.caseId.localeCompare(b.caseId));
      return [
        mode,
        {
          trials: cases.length,
          correct: cases.filter((row) => row.correct).length,
          abstained: cases.filter((row) => row.choice === "abstain").length,
          recallShown: cases.filter((row) => row.recallId !== null).length,
        },
      ];
    }),
  );
  const comparisons = [
    ["static", "none"],
    ["uniform", "static"],
    ["moss60", "uniform"],
    ["moss60", "none"],
    ["lookalike", "none"],
  ];
  return {
    format,
    version: 1,
    caseCount: holdout.length,
    scores,
    paired: comparisons.map(([mode, control]) => {
      const counts = { mode, control, wins: 0, losses: 0, ties: 0, samePrompt: 0 };
      for (const [caseId, row] of groups.get(mode)) {
        const other = groups.get(control).get(caseId);
        if (row.prompt === other.prompt) counts.samePrompt++;
        if (row.correct === other.correct) counts.ties++;
        else if (row.correct) counts.wins++;
        else counts.losses++;
      }
      return counts;
    }),
    cases: trials.map(({ trialId }) => {
      const { prompt: _prompt, ...result } = results.get(trialId);
      return result;
    }),
  };
}

function runAdapter(trials, [adapter, ...args]) {
  return trials.map((trial) => {
    const result = spawnSync(adapter, args, {
      input: JSON.stringify(publicTrial(trial)),
      encoding: "utf8",
      timeout: 120_000,
      maxBuffer: 128 * 1024,
    });
    if (result.error)
      throw new Error(`Adapter failed on ${trial.trialId}: ${result.error.message}`);
    if (result.status !== 0)
      throw new Error(`Adapter exited with ${result.status ?? result.signal} on ${trial.trialId}.`);
    const { choice } = JSON.parse(result.stdout);
    if (![...choices, "abstain"].includes(choice))
      throw new Error(`Invalid adapter choice for ${trial.trialId}.`);
    return { trialId: trial.trialId, choice };
  });
}

function run([command, ...args]) {
  const trials = makeTrials();
  if (command === "prepare" && args.length === 0) return trials.map(publicTrial);
  if (command === "score" && args.length === 1)
    return score(trials, JSON.parse(readFileSync(args[0], "utf8")));
  if (command === "run" && args[0] === "--" && args.length >= 2)
    return score(trials, runAdapter(trials, args.slice(1)));
  throw new Error("Use prepare, score <responses.json>, or run -- <adapter> [arguments].");
}

try {
  process.stdout.write(`${JSON.stringify(run(process.argv.slice(2)), null, 2)}\n`);
} catch (error) {
  process.stderr.write(`akashic-decision-benchmark: ${error.message}\n`);
  process.exitCode = 2;
}
