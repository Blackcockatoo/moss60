import { DIGITS, N } from "../src/core/sequences.ts";

function scenario(timePressure, evidenceQuality, switchCost) {
  return { timePressure, evidenceQuality, switchCost };
}

const critical = [
  { id: "deadline", ...scenario(9, 5, 0) },
  { id: "source-lost", ...scenario(5, 0, 0) },
  { id: "fallback-blocked", ...scenario(9, 0, 9) },
  { id: "stable", ...scenario(0, 9, 0) },
];

function validateRules(rules) {
  if (rules === undefined) return undefined;
  if (!Array.isArray(rules) || rules.length !== 2)
    throw new Error("Rules must contain two strategies.");
  const names = new Set();
  return rules.map((rule) => {
    if (
      typeof rule?.name !== "string" ||
      !rule.name.trim() ||
      names.has(rule.name) ||
      ![rule.switchAtPressure, rule.switchBelowEvidence, rule.maxSwitchCost].every(
        (value) => Number.isInteger(value) && value >= 0 && value <= 9,
      )
    ) {
      throw new Error(
        "Each strategy needs a distinct name and three integer thresholds from 0 to 9.",
      );
    }
    names.add(rule.name);
    const { name, switchAtPressure, switchBelowEvidence, maxSwitchCost } = rule;
    return { name, switchAtPressure, switchBelowEvidence, maxSwitchCost };
  });
}

function action(rule, input) {
  const pressured = input.timePressure >= rule.switchAtPressure;
  const weakEvidence = input.evidenceQuality < rule.switchBelowEvidence;
  if (!pressured && !weakEvidence) return "continue";
  return input.switchCost <= rule.maxSwitchCost ? "switch" : "escalate";
}

export function strategyReplay(record, seed, rules) {
  rules = validateRules(rules);
  let state = seed;
  function randomDigit() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * 10);
  }

  const moss60 = Array.from({ length: N }, (_, i) => ({
    id: `moss-${i}`,
    pairedWith: `moss-${(i + N / 2) % N}`,
    ...scenario(DIGITS.red[i], DIGITS.blue[i], DIGITS.black[i]),
  }));
  const random = Array.from({ length: N }, (_, i) => ({
    id: `random-${i}`,
    ...scenario(randomDigit(), randomDigit(), randomDigit()),
  }));

  const groups = { moss60, random, critical };
  return {
    format: "moss60-akashic-replay",
    version: 1,
    cutoff: record.recordedAt,
    record,
    seed,
    axes: {
      timePressure: "0 = ample time, 9 = immediate deadline",
      evidenceQuality: "0 = no usable evidence, 9 = strong evidence",
      switchCost: "0 = inexpensive, 9 = costly",
    },
    rules: rules ?? null,
    groups: Object.fromEntries(
      Object.entries(groups).map(([name, cases]) => {
        const scenarios = cases.map((input) => ({
          ...input,
          ...(rules ? { actions: rules.map((rule) => action(rule, input)) } : {}),
        }));
        const uniqueInputs = new Set(
          cases.map(
            ({ timePressure, evidenceQuality, switchCost }) =>
              `${timePressure},${evidenceQuality},${switchCost}`,
          ),
        ).size;
        return [
          name,
          {
            uniqueInputs,
            ...(rules
              ? {
                  changedActions: scenarios.filter(({ actions }) => actions[0] !== actions[1])
                    .length,
                }
              : {}),
            scenarios,
          },
        ];
      }),
    ),
  };
}
