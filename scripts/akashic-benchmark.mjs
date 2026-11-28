import { readFileSync } from "node:fs";
import { rankRecall } from "./akashic-record.mjs";

import { pathToFileURL } from "node:url";

export const practiceFixtures = JSON.parse(
  readFileSync(new URL("../examples/akashic/metapet-benchmark.json", import.meta.url), "utf8"),
);
const evidenceAt = "2026-01-01T00:00:00.000Z";
const practiceAt = "2026-01-02T00:00:00.000Z";
const project = "metapet";

export function createPracticeLog(cases = practiceFixtures) {
  const records = cases.map((entry, index) => ({
    id: entry.id,
    type: "decision",
    project,
    subsystem: entry.subsystem,
    recordedAt: new Date(Date.parse(evidenceAt) + index * 1000).toISOString(),
    symptom: entry.symptom,
    red: {
      evidence: [{ observation: entry.observation, source: entry.source, availableAt: evidenceAt }],
    },
    black: { nextCheck: entry.firstCheck },
    transfer: entry.transfer,
  }));

  // Only practice queries produce feedback. Both adaptive modes receive the same events.
  const feedback = cases.flatMap((entry) => {
    const candidates = rankRecall(
      records,
      entry.practiceQuery,
      project,
      entry.subsystem,
      practiceAt,
      "static",
    );
    if (!candidates.some(({ record }) => record.id === entry.id)) {
      throw new Error(`Practice query failed to retrieve ${entry.id}.`);
    }
    return candidates.map(({ record, cues }) => ({
      type: "feedback",
      decisionId: record.id,
      recordedAt: practiceAt,
      result: record.id === entry.id ? "helped" : "misled",
      cues,
    }));
  });

  return { records, feedback, cutoff: new Date(Date.parse(practiceAt) + 86400000).toISOString() };
}

function benchmark(cases) {
  const { records, feedback } = createPracticeLog(cases);
  const entries = [...records, ...feedback];
  const modes = ["static", "uniform", "moss60"];
  const ages = [1, 7, 30];
  return {
    format: "moss60-metapet-retrieval-benchmark",
    version: 1,
    caseCount: cases.length,
    feedbackCount: feedback.length,
    results: ["subsystem", "project"].flatMap((scope) =>
      ages.map((days) => {
        const cutoff = new Date(Date.parse(practiceAt) + days * 86400000).toISOString();
        const scores = {};
        for (const mode of modes) {
          const results = cases.map((entry) => {
            const subsystem = scope === "subsystem" ? entry.subsystem : undefined;
            const [match, runnerUp] = rankRecall(
              entries,
              entry.holdoutQuery,
              project,
              subsystem,
              cutoff,
              mode,
            );
            return {
              id: entry.id,
              source: entry.source,
              topResult: match?.record.id ?? null,
              correct: match?.record.id === entry.id,
              margin: runnerUp ? match.ranking.score - runnerUp.ranking.score : null,
            };
          });
          scores[mode] = {
            correct: results.filter((row) => row.correct).length,
            abstained: results.filter((row) => row.topResult === null).length,
            cases: results,
          };
        }
        return { scope, daysAfterFeedback: days, scores };
      }),
    ),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(`${JSON.stringify(benchmark(practiceFixtures), null, 2)}\n`);
}
