# AION v0.10 — temporal intelligence and hypothetical interventions

AION adds read-only historical projections, age-sensitive strategy scoring, scenario sensitivity and a deterministic causal-equation sandbox to the protected runtime. Original numerical strands and inherited memory/eligibility rules are unchanged. The module neither learns causal relationships nor predicts actual alternate outcomes.

## Historical cutoffs

Node 22.13+, with the protected ledger configured as in IMMUNE.md:

    node --experimental-strip-types agent-runtime/protected-runtime.mjs timeline - < timeline.json
    node --experimental-strip-types agent-runtime/protected-runtime.mjs compare-time - < decision.json

Timeline example:

    {"domain":"engineering","from":{"at":"2026-01-01T00:00:00.000Z","throughSeq":1},"to":{"at":"2026-01-02T00:00:00.000Z"}}

Each cutoff takes a canonical UTC timestamp and an optional global event sequence. Omission means all events recorded by that timestamp. The sequence cannot exceed the available prefix, and future/reversed intervals are rejected. This permits disambiguating multiple events in the same millisecond. The full current ledger is verified against its HMAC chain and configured external anchor before historical projection; the historical prefix is then verified independently. Expiry is evaluated at the requested timestamp, even if no new event occurred. Optional subject filters within the domain; limit 1–200 defaults to 100. The result contains status counts and endpoint changes, not historical claim values. Transient changes between endpoints may be missed.

A decision comparison accepts domain, decisionId and optional halfLifeDays (default 90). The original decision event determines an exact prefix ending just before the decision, excluding even later events with identical timestamps. It compares that historical projection with current evidence using the same original scenario, and returns the saved recommendation for reference. Historical projections are explicitly labeled; a claim once trusted may be revoked today. Current scoring may include the original decision's own outcome and is not a prospective test. No historical claim is reinstated in active memory.

## Time-sensitive strategy estimates

    node --experimental-strip-types agent-runtime/protected-runtime.mjs temporal - < temporal.json

Input: {"scenario": <existing nine-axis scenario>, "halfLifeDays": 90}. Half-life 1–3650 days. Only outcomes currently trusted in the scenario domain enter this view. Each observed reward r is replaced for the experimental score by r * 0.5^(ageDays/halfLifeDays). The existing bounded adaptation algorithm then runs over these attenuated observations. Ordinary and attenuated scores are returned side by side; the default protected ranking remains unchanged. This is reward-magnitude attenuation, not learned relevance or a statistical estimate of obsolescence. Neither expiry nor eligibility is bypassed.

## Counterfactual sensitivity

    node --experimental-strip-types agent-runtime/protected-runtime.mjs counterfactual - < variants.json

Input: scenario, variants (1–8), optional halfLifeDays. Each variant requires name and can change severity, assumption text and/or existing option fields (benefit, evidence, risk, cost, allowed). Scores must be between zero and one. A previously blocked option cannot be enabled; permitted options may be blocked. Variants are independent clones of the same baseline, not accumulated changes. Assumption text by itself does not alter the numeric rubric. The baseline scenario's eligibility is caller-attested as in the original runtime. Hypothetical results never create decisions, reviews, rewards or memory writes. This is sensitivity analysis, not causal prediction.

## Explicit causal-equation sandbox

    node --experimental-strip-types agent-runtime/protected-runtime.mjs causal - < model.json

Example:

    {"nodes":[{"id":"x","intercept":2,"parents":[]},{"id":"y","intercept":1,"parents":[{"id":"x","coefficient":3}]}],"interventions":[{"id":"x","value":4}]}

Baseline y=7, intervened y=13. A model has at most 24 variables, 12 parents per variable and 12 simultaneous interventions. Each equation is intercept plus weighted parent values. The input graph must be acyclic, and intervention replaces the corresponding equation with a constant. Coefficients, values and computational outputs are bounded; missing parents, repeated variables and cycles are rejected. The result is deterministic and only conditional on supplied equations. No noise model, causal discovery, identification, fitted parameters, empirical validation or real-world effect claim. The sandbox is available locally via CLI/library, not exposed as an MCP tool.

## Protected agent tools

Four read-only tools join the existing thirteen: moss_timeline, moss_compare_time, moss_temporal, moss_counterfactual. The existing local single-ledger trust boundary applies; domain filters are not authentication. Historical status and recommendation metadata may be sensitive; do not expose this service to unauthorized users. No new writes, network calls, live AI connections or production promotion.

## Regression tests

    node --experimental-strip-types --test scripts/moss60-aion.test.mjs

Includes same-timestamp event ordering, future and reversed cutoff rejection, revocation and clock-driven expiry, historical leakage checks, half-life attenuation, hard constraints in hypothetical branches, causal intervention arithmetic and no-write checks. All previous suites run in CI.

Initial pure smoke checks used substitute projection and evaluation callbacks; full integration is exercised by the Node CI suite. The half-life heuristic and sandbox bounds are experimental design choices. Temporal recurrence forecasting, uncertainty-aware time series and causal inference from actual data are not implemented. Next research should evaluate alternate decay schedules against forward-only holdouts and compare explicit hypotheses with independently observed interventions. 
