import { DIGITS, N } from "../src/core/sequences.ts";

function label(value, field) {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`${field} must be a nonempty string.`);
  return value.trim();
}

function id(value, field) {
  if (typeof value !== "string" || !/^[a-z][a-z0-9-]*$/.test(value) || value === "unknown") {
    throw new Error(`${field} needs a lowercase ID other than unknown.`);
  }
  return value;
}

function integer(value, field, min, max) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error(`${field} must be an integer from ${min} to ${max}.`);
  }
  return value;
}

function indexed(items, name, parse, minimum) {
  if (!Array.isArray(items) || items.length < minimum)
    throw new Error(`${name} needs at least ${minimum} entries.`);
  const values = new Map();
  for (const item of items) {
    const key = id(item?.id, name);
    if (values.has(key)) throw new Error(`Duplicate ${name} ID: ${key}.`);
    values.set(key, parse(item));
  }
  return values;
}

export function experimentData(input) {
  const hypotheses = indexed(
    input?.hypotheses,
    "hypothesis",
    (item) => label(item.statement, "statement"),
    2,
  );
  const budget = integer(input.budget, "budget", 1, 100_000);
  const rollbackCost = integer(input.rollbackCost, "rollbackCost", 0, 100_000);
  const probes = indexed(
    input.probes,
    "probe",
    (item) => {
      if (typeof item.reversible !== "boolean")
        throw new Error("Probe reversible must be true or false.");
      if (!Array.isArray(item.outcomes) || item.outcomes.length < 2)
        throw new Error("Probe needs at least two outcomes.");
      const outcomes = new Set(item.outcomes.map((outcome) => id(outcome, "outcome")));
      if (outcomes.size !== item.outcomes.length)
        throw new Error("Probe outcomes must be distinct.");
      if (!item.predictions || Object.keys(item.predictions).length !== hypotheses.size) {
        throw new Error("Supply predictions for each hypothesis.");
      }
      const predictions = new Map();
      for (const key of hypotheses.keys()) {
        const allowed = Object.hasOwn(item.predictions, key) ? item.predictions[key] : null;
        if (
          !Array.isArray(allowed) ||
          !allowed.length ||
          new Set(allowed).size !== allowed.length ||
          allowed.some((value) => !outcomes.has(value))
        ) {
          throw new Error(`Invalid predicted outcomes for ${key}.`);
        }
        predictions.set(key, allowed);
      }
      return {
        question: label(item.question, "question"),
        cost: integer(item.cost, "probe cost", 0, 100_000),
        visibility: integer(item.visibility ?? 0, "probe visibility", 0, 9),
        reversible: item.reversible,
        outcomes,
        predictions,
      };
    },
    1,
  );
  const parked = indexed(
    input.parked ?? [],
    "parked plan",
    (item) => {
      const { probe, outcome } = item.revisitWhen ?? {};
      if (!probes.get(probe)?.outcomes.has(outcome))
        throw new Error("Parked plan trigger must name a probe and one of its outcomes.");
      return { plan: label(item.plan, "plan"), probe, outcome };
    },
    0,
  );
  const defaultHypothesis = input.defaultHypothesis;
  if (!hypotheses.has(defaultHypothesis))
    throw new Error("Default hypothesis must name an existing hypothesis.");
  return {
    title: label(input.title, "title"),
    hypotheses,
    probes,
    parked,
    budget,
    rollbackCost,
    defaultHypothesis,
  };
}

function survivors(probe, outcome) {
  return [...probe.predictions]
    .filter(([, outcomes]) => outcomes.includes(outcome))
    .map(([key]) => key);
}

export function selectProbe(experiment, visibility = 9) {
  const ranked = [];
  for (const [id, probe] of experiment.probes) {
    if (!probe.reversible || probe.cost > experiment.budget || probe.visibility > visibility)
      continue;
    const branches = [...probe.outcomes].map((outcome) => ({
      outcome,
      hypotheses: survivors(probe, outcome),
    }));
    const worstRemaining = Math.max(...branches.map(({ hypotheses }) => hypotheses.length));
    if (worstRemaining === experiment.hypotheses.size) continue;
    ranked.push({ id, question: probe.question, cost: probe.cost, worstRemaining, branches });
  }
  return ranked.sort(
    (a, b) => a.worstRemaining - b.worstRemaining || a.cost - b.cost || a.id.localeCompare(b.id),
  );
}

export function applyObservation(experiment, probeId, outcome) {
  const probe = experiment.probes.get(probeId);
  if (!probe || !probe.reversible || probe.cost > experiment.budget) {
    throw new Error("Observation must use a declared, reversible probe within budget.");
  }
  if (outcome !== "unknown" && !probe.outcomes.has(outcome))
    throw new Error(
      "Outcome is not declared for this probe. Use unknown if the result is unreadable.",
    );
  const supported = survivors(probe, outcome);
  const status =
    outcome === "unknown"
      ? "inconclusive"
      : supported.length === 0
        ? "model-mismatch"
        : supported.length === 1
          ? "one-supported"
          : "multiple-supported";
  return {
    probe: probeId,
    question: probe.question,
    outcome,
    status,
    remaining: supported.length ? supported : [...experiment.hypotheses.keys()],
    revisit: [...experiment.parked]
      .filter(([, plan]) => plan.probe === probeId && plan.outcome === outcome)
      .map(([id, { plan }]) => ({ id, plan })),
  };
}

export function stressExperiment(experiment) {
  const hypotheses = [...experiment.hypotheses.keys()];
  const cases = Array.from({ length: N }, (_, index) => {
    const visibility = DIGITS.red[index];
    const variation = DIGITS.blue[index];
    const rollbackMultiplier = 1 + DIGITS.black[index];
    const truth = hypotheses[variation % hypotheses.length];
    const [choice] = selectProbe(experiment, visibility);
    let observed = null;
    let discovered = null;
    if (choice) {
      const possibilities = experiment.probes.get(choice.id).predictions.get(truth);
      observed = possibilities[Math.floor(variation / hypotheses.length) % possibilities.length];
      const result = applyObservation(experiment, choice.id, observed);
      if (result.status === "one-supported") discovered = result.remaining[0];
    }

    const guessWrong = experiment.defaultHypothesis !== truth;
    return {
      index,
      visibility,
      truth,
      rollbackMultiplier,
      immediate: {
        selected: experiment.defaultHypothesis,
        speculativeRollback: guessWrong ? experiment.rollbackCost * rollbackMultiplier : 0,
      },
      oneObservation: {
        probe: choice?.id ?? null,
        outcome: observed,
        selected: discovered,
        probeCost: choice?.cost ?? 0,
        speculativeRollback:
          discovered !== null && discovered !== truth
            ? experiment.rollbackCost * rollbackMultiplier
            : 0,
      },
    };
  });
  function summarize(key) {
    return {
      correct: cases.filter((entry) => entry[key].selected === entry.truth).length,
      wrong: cases.filter(
        (entry) => entry[key].selected !== null && entry[key].selected !== entry.truth,
      ).length,
      deferred: cases.filter((entry) => entry[key].selected === null).length,
      modeledCost: cases.reduce(
        (sum, entry) => sum + entry[key].speculativeRollback + (entry[key].probeCost ?? 0),
        0,
      ),
    };
  }
  return {
    scenarioCount: N,
    challengeCases: selectProbe(experiment).flatMap(({ id, branches }) => [
      applyObservation(experiment, id, "unknown"),
      ...branches
        .filter(({ hypotheses }) => hypotheses.length === 0)
        .map(({ outcome }) => applyObservation(experiment, id, outcome)),
    ]),
    immediate: summarize("immediate"),
    oneObservation: summarize("oneObservation"),
    cases,
  };
}
