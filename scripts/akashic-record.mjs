import { createHash, randomUUID } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import {
  applyObservation,
  experimentData,
  selectProbe,
  stressExperiment,
} from "./akashic-experiment.mjs";
import { cueWeights } from "./akashic-plasticity.mjs";
import { strategyReplay } from "./akashic-replay.mjs";
import { matchTransfer, transferData } from "./akashic-transfer.mjs";

export const recordUsage = `  record <decision.json> [--log <file>]
  outcome <id> <outcome.json> [--log <file>]
  recall <query> --project <project> [--subsystem <subsystem>] [--before <timestamp>] [--static] [--exact] [--log <file>]
  probe <experiment.json> [--visibility 0..9] [--stress]
  probe-start <decision-id> <experiment.json> [--visibility 0..9] [--log <file>]
  observe <run-id> <outcome> --source <reference> [--log <file>]
  annotate <id> <transfer.json> [--log <file>]
  learn <id> <query> --result helped|misled [--reason <text>] [--log <file>]
  plasticity <id> [--before <timestamp>] [--log <file>]
  handover <id> [--format json|markdown] [--log <file>]
  replay <id> [--seed <integer>] [--rules <strategies.json>] [--log <file>]`;

const format = "moss60-akashic-record";
const commands = {
  record: { count: 1, options: {} },
  outcome: { count: 2, options: {} },
  recall: {
    count: 1,
    options: {
      project: "string",
      subsystem: "string",
      before: "string",
      static: "boolean",
      exact: "boolean",
    },
  },
  probe: { count: 1, options: { stress: "boolean", visibility: "string" } },
  "probe-start": { count: 2, options: { visibility: "string" } },
  observe: { count: 2, options: { source: "string" } },
  annotate: { count: 2, options: {} },
  learn: { count: 2, options: { result: "string", reason: "string" } },
  plasticity: { count: 1, options: { before: "string" } },
  handover: { count: 1, options: { format: "string" } },
  replay: { count: 1, options: { seed: "string", rules: "string" } },
};

function required(value, name) {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${name} must be a nonempty string.`);
  return value.trim();
}

function timestamp(value, name) {
  const iso = required(value, name);
  const parts = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{3}))?Z$/.exec(iso);
  const date = new Date(iso);
  if (
    !parts ||
    !Number.isFinite(+date) ||
    date.toISOString() !== `${parts[1]}.${parts[2] ?? "000"}Z`
  ) {
    throw new Error(`${name} must be a UTC ISO timestamp, e.g. 2026-11-28T00:00:00Z.`);
  }
  return date.toISOString();
}

function decisionData(input, cutoff) {
  const { project, subsystem, symptom, red, blue, black, transfer } = input ?? {};
  if (!Array.isArray(red?.evidence) || !red.evidence.length)
    throw new Error("RED60 needs at least one evidence item.");
  if (!Array.isArray(blue?.options) || !blue.options.length)
    throw new Error("BLUE60 needs at least one option.");
  return {
    project: required(project, "project"),
    subsystem: required(subsystem, "subsystem"),
    symptom: required(symptom, "symptom"),
    ...(transfer === undefined ? {} : { transfer: transferData(transfer) }),
    red: {
      evidence: red.evidence.map((item) => {
        const availableAt = timestamp(item?.availableAt, "evidence availableAt");
        if (availableAt > cutoff)
          throw new Error("Evidence must already be available when recording a decision.");
        return {
          observation: required(item?.observation, "observation"),
          source: required(item?.source, "source"),
          availableAt,
        };
      }),
    },
    blue: {
      forecast: required(blue.forecast, "forecast"),
      options: blue.options.map((item) => required(item, "option")),
      switchTrigger: required(blue.switchTrigger, "switchTrigger"),
    },
    black: {
      decision: required(black?.decision, "decision"),
      nextCheck: required(black?.nextCheck, "nextCheck"),
    },
  };
}

function loadLog(path) {
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  if (raw.length && !raw.endsWith("\n"))
    throw new Error("The record log has an incomplete final line.");
  return raw.split(/\r?\n/).flatMap((line, index) => {
    if (!line.trim()) return [];
    try {
      const entry = JSON.parse(line);
      if (
        entry?.format !== format ||
        entry.version !== 1 ||
        !["decision", "outcome", "feedback", "transfer", "observation", "experiment-run"].includes(
          entry.type,
        )
      ) {
        throw new Error("Unsupported entry");
      }
      if (
        entry.type === "feedback" &&
        (!["helped", "misled"].includes(entry.result) ||
          !Array.isArray(entry.cues) ||
          !entry.cues.length ||
          new Set(entry.cues).size !== entry.cues.length ||
          !entry.cues.every((cue) => typeof cue === "string" && /^[\p{L}\p{N}]{3,}$/u.test(cue)) ||
          timestamp(entry.recordedAt, "feedback timestamp") !== entry.recordedAt)
      ) {
        throw new Error("Invalid feedback entry");
      }
      if (entry.type === "transfer") {
        required(entry.decisionId, "transfer decisionId");
        if (timestamp(entry.recordedAt, "transfer timestamp") !== entry.recordedAt)
          throw new Error("Invalid transfer timestamp.");
      }
      if (entry.type === "transfer" || entry.transfer !== undefined) {
        entry.transfer = transferData(entry.transfer);
      }
      return [entry];
    } catch (error) {
      throw new Error(`Invalid record log at line ${index + 1}: ${error.message}`);
    }
  });
}

function save(path, entry) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  appendFileSync(path, `${JSON.stringify(entry)}\n`, { mode: 0o600, flush: true });
  return entry;
}

const stopWords = new Set([
  "about",
  "after",
  "again",
  "and",
  "are",
  "been",
  "but",
  "does",
  "doing",
  "for",
  "from",
  "have",
  "into",
  "just",
  "only",
  "some",
  "that",
  "the",
  "their",
  "them",
  "there",
  "these",
  "they",
  "this",
  "what",
  "when",
  "where",
  "while",
  "which",
  "with",
  "work",
  "works",
]);

function tokens(value) {
  return new Set(
    (value.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter((word) => !stopWords.has(word)),
  );
}

function matchCues(record, terms) {
  if (terms.size < 3) return null;
  const headline = tokens(record.symptom);
  const sourceTerms = tokens(record.red.evidence.map(({ observation }) => observation).join(" "));
  const matches = [...terms].filter((term) => headline.has(term) || sourceTerms.has(term));
  const headlineMatches = matches.filter((term) => headline.has(term)).length;
  if (matches.length < Math.max(2, Math.ceil(terms.size * 0.45)) || headlineMatches === 0)
    return null;
  return { matches, baseline: (2 * headlineMatches + matches.length) / terms.size };
}

function feedbackByDecision(entries) {
  const index = new Map();
  for (const entry of entries) {
    if (entry.type !== "feedback") continue;
    if (!index.has(entry.decisionId)) index.set(entry.decisionId, []);
    index.get(entry.decisionId).push(entry);
  }
  return index;
}

function transfersByDecision(entries, before) {
  const latest = new Map();
  for (const entry of entries) {
    if (entry.type !== "transfer" || entry.recordedAt > before) continue;
    const previous = latest.get(entry.decisionId);
    if (!previous || entry.recordedAt >= previous.recordedAt) latest.set(entry.decisionId, entry);
  }
  return latest;
}

function transferFor(transfers, record) {
  const entry = transfers.get(record.id);
  return entry && entry.recordedAt >= record.recordedAt ? entry.transfer : record.transfer;
}

export function rankRecall(
  entries,
  query,
  project,
  subsystem,
  before,
  mode = "moss60",
  exact = false,
) {
  const terms = tokens(query);
  if (terms.size < 3) return [];
  const feedback = mode === "static" ? new Map() : feedbackByDecision(entries);
  const transfers = exact ? new Map() : transfersByDecision(entries, before);
  const direct = [];
  const analogies = [];
  let hasDirect = false;
  for (const record of entries) {
    if (
      record.type !== "decision" ||
      record.recordedAt > before ||
      record.project.toLowerCase() !== project
    )
      continue;
    if (subsystem && record.subsystem.toLowerCase() !== subsystem) continue;
    const exactMatch = matchCues(record, terms);
    if (exactMatch) hasDirect = true;
    const match =
      exactMatch ?? (exact ? null : matchTransfer(transferFor(transfers, record), query));
    if (!match) continue;
    const { matches, baseline, kind = "direct", phrases = matches, suggestion } = match;
    const weights = cueWeights(feedback.get(record.id) ?? [], before, mode);
    const learned =
      matches.reduce((sum, cue) => sum + (weights.get(cue)?.weight ?? 0), 0) / matches.length;
    if (learned <= -0.65) continue;
    const results = kind === "direct" ? direct : analogies;
    results.push({
      score: baseline + learned,
      baseline,
      learned,
      matches,
      phrases,
      record,
      kind,
      suggestion,
    });
  }
  return (hasDirect ? direct : analogies)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.record.recordedAt.localeCompare(a.record.recordedAt) ||
        a.record.id.localeCompare(b.record.id),
    )
    .slice(0, 3)
    .map(({ matches, phrases, record, score, baseline, learned, kind, suggestion }) => ({
      kind,
      reason: `Matched ${phrases.join(", ")} in ${record.project} / ${record.subsystem}.`,
      cues: matches,
      ...(suggestion ? { suggestion } : {}),
      ranking: { score, baseline, learned },
      record,
      outcomes: outcomesFor(entries, record.id, before),
      observations: observationsFor(entries, record.id, before),
    }));
}

function outcomesFor(entries, id, before) {
  return entries.filter(
    (entry) => entry.type === "outcome" && entry.decisionId === id && entry.recordedAt <= before,
  );
}

function observationsFor(entries, id, before) {
  return entries.filter(
    (entry) =>
      entry.type === "observation" && entry.decisionId === id && entry.recordedAt <= before,
  );
}

function markdown({ record, outcomes, transfer, observations }) {
  const { id, project, subsystem, symptom, red, blue, black, recordedAt } = record;
  return [
    `# Decision handover · ${project} / ${subsystem}`,
    `Record ${id} · ${recordedAt}`,
    "",
    symptom,
    "",
    "## RED60 · Evidence",
    ...red.evidence.map(
      (item) => `- ${item.observation} (${item.availableAt}). Source — ${item.source}`,
    ),
    "",
    "## BLUE60 · Forecast",
    blue.forecast,
    "",
    ...blue.options.map((option) => `- ${option}`),
    "",
    `**Switch trigger** — ${blue.switchTrigger}`,
    "",
    "## BLACK60 · Decision",
    black.decision,
    "",
    `**Next check** — ${black.nextCheck}`,
    "",
    ...(transfer
      ? [
          "## Diagnostic analogy",
          transfer.check,
          "",
          `**Set it aside if** — ${transfer.ruleOut}`,
          "",
        ]
      : []),
    ...(observations.length
      ? [
          "## Diagnostic observations",
          ...observations.flatMap(({ experiment, question, outcome, status, source, revisit }) => [
            `- ${experiment} · ${question} Result — ${outcome} (${status}). Source — ${source}`,
            ...revisit.map(({ plan }) => `  - Revisit — ${plan}`),
          ]),
          "",
        ]
      : []),
    ...outcomes.map(
      ({ recordedAt: at, summary, switchedAt }) =>
        `- Outcome recorded ${at}${switchedAt ? ` (switched ${switchedAt})` : ""}. ${summary}`,
    ),
  ]
    .join("\n")
    .trimEnd();
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function parseVisibility(value = "9") {
  if (!/^[0-9]$/.test(value)) throw new Error("Visibility must be a digit from 0 to 9.");
  return Number(value);
}

function hashManifest(manifest) {
  return createHash("sha256").update(JSON.stringify(manifest)).digest("hex");
}

function snapshotManifest(experiment) {
  const { title, budget, rollbackCost, defaultHypothesis, hypotheses, probes, parked } = experiment;
  return {
    title,
    budget,
    rollbackCost,
    defaultHypothesis,
    hypotheses: [...hypotheses].map(([id, statement]) => ({ id, statement })),
    probes: [...probes].map(([id, { outcomes, predictions, ...probe }]) => ({
      id,
      ...probe,
      outcomes: [...outcomes],
      predictions: Object.fromEntries(predictions),
    })),
    parked: [...parked].map(([id, { plan, probe, outcome }]) => ({
      id,
      plan,
      revisitWhen: { probe, outcome },
    })),
  };
}

export function runRecordCommand(command, args) {
  if (!Object.hasOwn(commands, command)) return undefined;
  const spec = commands[command];
  const options = Object.fromEntries(
    Object.entries({ log: "string", ...spec.options }).map(([key, type]) => [key, { type }]),
  );
  const { values, positionals } = parseArgs({ args, options, allowPositionals: true });
  if (positionals.length !== spec.count)
    throw new Error(`Wrong number of arguments for ${command}. Use '--help'.`);

  const [first, second] = positionals;
  if (command === "probe") {
    const experiment = experimentData(readJson(first));
    const visibility = parseVisibility(values.visibility);
    const candidates = selectProbe(experiment, visibility);
    const report = {
      format: "moss60-akashic-probe",
      version: 1,
      title: experiment.title,
      budget: experiment.budget,
      visibility,
      hypotheses: Object.fromEntries(experiment.hypotheses),
      recommendation: candidates[0] ?? null,
      candidates,
      ...(values.stress ? { stress: stressExperiment(experiment) } : {}),
    };
    return JSON.stringify(report, null, 2);
  }

  const path = required(
    values.log ?? process.env.MOSS60_RECORD_FILE ?? join(homedir(), ".moss60", "decisions.jsonl"),
    "log",
  );
  const now = new Date().toISOString();
  const event = { format, version: 1, recordedAt: now, id: randomUUID() };
  const entries = loadLog(path);
  if (command === "record") {
    return JSON.stringify(
      save(path, { ...event, type: "decision", ...decisionData(readJson(first), now) }),
      null,
      2,
    );
  }

  if (command === "recall") {
    const project = required(values.project, "--project").toLowerCase();
    const subsystem =
      values.subsystem === undefined
        ? undefined
        : required(values.subsystem, "--subsystem").toLowerCase();
    const before = values.before === undefined ? now : timestamp(values.before, "--before");
    return JSON.stringify(
      {
        format: "moss60-akashic-recall",
        version: 1,
        matches: rankRecall(
          entries,
          first,
          project,
          subsystem,
          before,
          values.static ? "static" : "moss60",
          values.exact ?? false,
        ),
      },
      null,
      2,
    );
  }

  if (command === "observe") {
    const run = entries.find((entry) => entry.type === "experiment-run" && entry.id === first);
    if (!run) throw new Error(`Experiment run ${first} was not found. Start one with probe-start.`);
    if (timestamp(run.recordedAt, "run timestamp") !== run.recordedAt || now < run.recordedAt) {
      throw new Error("Observation cannot predate the experiment run.");
    }
    if (hashManifest(run.manifest) !== run.manifestHash) {
      throw new Error("The saved experiment manifest does not match its digest.");
    }

    if (
      hashManifest([run.manifestHash, run.visibility, run.recommendation]) !== run.planHash ||
      run.recommendation?.id !== run.probeId
    ) {
      throw new Error("The saved experiment plan does not match its digest.");
    }
    const source = required(values.source, "--source");
    const experiment = experimentData(run.manifest);
    const plannedProbe = experiment.probes.get(run.probeId);
    if (!plannedProbe || plannedProbe.visibility > parseVisibility(String(run.visibility))) {
      throw new Error("The saved probe is unavailable at the recorded visibility.");
    }
    const result = applyObservation(experiment, run.probeId, second);
    return JSON.stringify(
      save(path, {
        ...event,
        type: "observation",
        decisionId: run.decisionId,
        runId: run.id,
        experiment: experiment.title,
        manifestHash: run.manifestHash,
        planHash: run.planHash,
        source,
        hypotheses: Object.fromEntries(experiment.hypotheses),
        ...result,
      }),
      null,
      2,
    );
  }

  const record = entries.find((entry) => entry.type === "decision" && entry.id === first);
  if (!record) throw new Error(`Decision ${first} was not found.`);
  if (command === "probe-start") {
    if (now < record.recordedAt) throw new Error("Experiment run cannot predate the decision.");
    const experiment = experimentData(readJson(second));
    const visibility = parseVisibility(values.visibility);
    const [recommendation] = selectProbe(experiment, visibility);
    if (!recommendation) throw new Error("No informative probe is available at this visibility and budget.");
    const manifest = snapshotManifest(experiment);
    const manifestHash = hashManifest(manifest);
    return JSON.stringify(
      save(path, {
        ...event,
        type: "experiment-run",
        decisionId: first,
        visibility,
        probeId: recommendation.id,
        recommendation,
        manifest,
        manifestHash,
        planHash: hashManifest([manifestHash, visibility, recommendation]),
      }),
      null,
      2,
    );
  }
  if (command === "annotate") {
    if (now < record.recordedAt)
      throw new Error("Transfer cannot be recorded before the decision.");
    const transfer = transferData(readJson(second));
    return JSON.stringify(
      save(path, { ...event, type: "transfer", decisionId: first, transfer }),
      null,
      2,
    );
  }
  if (command === "learn") {
    const result = values.result;
    if (!["helped", "misled"].includes(result))
      throw new Error("Use --result helped or --result misled.");
    const terms = tokens(second);
    const match =
      matchCues(record, terms) ??
      (terms.size >= 3
        ? matchTransfer(transferFor(transfersByDecision(entries, now), record), second)
        : null);
    if (!match)
      throw new Error(
        "The query must match the decision or its transfer cues well enough for recall.",
      );
    if (now < record.recordedAt)
      throw new Error("Feedback cannot be recorded before the decision.");
    const reason = values.reason === undefined ? undefined : required(values.reason, "--reason");
    return JSON.stringify(
      save(path, {
        ...event,
        type: "feedback",
        decisionId: first,
        result,
        cues: match.matches,
        reason,
      }),
      null,
      2,
    );
  }

  if (command === "plasticity") {
    const before = values.before === undefined ? now : timestamp(values.before, "--before");
    if (record.recordedAt > before)
      throw new Error(`Decision ${first} was not found at that cutoff.`);
    const feedback = feedbackByDecision(entries).get(first) ?? [];
    const weights = cueWeights(feedback, before);
    const history = feedback.filter((entry) => entry.recordedAt <= before);
    return JSON.stringify(
      {
        format: "moss60-akashic-plasticity",
        version: 1,
        decisionId: first,
        asOf: before,
        cues: [...weights.values()],
        feedback: history,
      },
      null,
      2,
    );
  }

  if (command === "outcome") {
    const input = readJson(second);
    const summary = required(input?.summary, "summary");
    const switchedAt =
      input.switchedAt === undefined ? undefined : timestamp(input.switchedAt, "switchedAt");
    if (
      now < record.recordedAt ||
      (switchedAt && (switchedAt < record.recordedAt || switchedAt > now))
    ) {
      throw new Error(
        "The outcome and any switch must be at or after the decision time, and at or before now.",
      );
    }
    return JSON.stringify(
      save(path, { ...event, type: "outcome", decisionId: first, summary, switchedAt }),
      null,
      2,
    );
  }

  if (command === "handover") {
    if (![undefined, "json", "markdown"].includes(values.format))
      throw new Error("Handover format must be json or markdown.");
    const transfer = transferFor(transfersByDecision(entries, now), record);
    const handover = {
      format: "moss60-akashic-handover",
      version: 1,
      record,
      outcomes: outcomesFor(entries, first, now),
      observations: observationsFor(entries, first, now),
      experimentRuns: entries.filter(
        (entry) =>
          entry.type === "experiment-run" && entry.decisionId === first && entry.recordedAt <= now,
      ),
      ...(transfer ? { transfer } : {}),
    };
    return values.format === "markdown" ? markdown(handover) : JSON.stringify(handover, null, 2);
  }

  const rawSeed = values.seed ?? "60";
  const seed = Number(rawSeed);
  if (!/^\d+$/.test(rawSeed) || seed > 0xffffffff)
    throw new Error("Seed must be an integer from 0 to 4294967295.");
  const rules = values.rules === undefined ? undefined : readJson(values.rules);
  return JSON.stringify(strategyReplay(record, seed, rules), null, 2);
}
