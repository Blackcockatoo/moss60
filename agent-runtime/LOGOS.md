# LOGOS v0.11 — metacognitive orchestration and model evaluation

LOGOS integrates the protected cognitive stack without giving a model execution authority or memory writes. It uses one HMAC-verified ledger projection per orchestration, with the exact chain head and timestamp included in the result. It is a deterministic finite workflow, not an autonomous recursive agent.

## Run

Configure the existing protected ledger (IMMUNE.md / SYNAPSE.md), then run Node 22.13+:

    node --experimental-strip-types agent-runtime/protected-runtime.mjs logos - < request.json

Input: {"scenario": <nine-axis scenario>, "mode":"deep", "budget":16}. Optional graph (PRISM graph), halfLifeDays (default 90), and decisionId for existing signed council advice. The decision's normalized scenario must exactly match the supplied scenario. The same request is available as the read-only MCP tool moss_logos, the eighteenth protected tool.

## Routing and budgets

Modes: quick (default 3 units), standard (10), deep (16); explicit budget 2–20. The stage schedule is fixed, bounded, nonrecursive, and cannot repeat a stage. Units are static admission weights, not wall-clock limits or token prices.

| Stage | Units | Role |
|---|---:|---|
| Protected rehearsal / IMMUNE | 2 | Always: only currently trusted outcome history; inherited hard constraints |
| REFLEX | 2 | Standard/deep: failure recognition for eligible alternatives |
| PRISM | 2 | When graph supplied: compile and detect ordering cycles |
| MNEMOSYNE | 3 | Standard/deep: structural recall after successful acyclic compilation |
| AION | 2 | Deep: compare ordinary and age-attenuated rankings |
| SYNAPSE | 2 | Standard/deep: consult existing signed council if requested and configured |

GENESIS remains the isolated offline research environment (genesis-cli.mjs); it is not executed per decision or automatically promoted. LOGOS does not choose new graph abstractions, discover causality, sign agent messages or mutate its own policy. Actual AI-generated proposals remain a separate operator-mediated workflow.

Every stage is completed, skipped or budget-exhausted with a reason. An integrity or stage error aborts the request. The ordinary rehearsal result remains visible as baseline. The advisory recommendation is withheld for no eligible pathway, a supplied graph left unchecked, an ordering cycle, an explicitly requested council left unchecked, historical failure warnings, deterioration, temporal ranking disagreement, council disagreement/abstention, or budget exhaustion. Insufficient analogues is a nonblocking limited-evidence flag; quick mode deliberately omits historical screening. These are conservative initial policy decisions, not validated optimal routes. Structural analogues are returned for inspection but do not override the inherited ranking. No path is ever enabled by LOGOS. No recommendation authorizes action.

## Model host adapter

logos-client.mjs implements a small explicit chat-completions-compatible HTTP adapter. It accepts an operator-selected endpoint and model identifier; local loopback is allowed by default, remote HTTPS requires explicit opt-in. Redirects are denied. Requests use a 30-second timeout by default, a 128-token output request (configurable 16–512), bounded input and response sizes, no automatic retries, and optional bearer API credentials. Provider support for parameters varies; an actual provider has not been verified in this change. Credentials are never sent in prompts, returned in reports or committed. The adapter gives models no database, MCP write access or action tools. Strict JSON output validation accepts an exact named option or null; blocked choices cannot become accepted advice.

A trusted host can use modelRequest with a validated scenario and optional graph plus compact LOGOS report. Compact reporting omits claim IDs, evidence text, raw history, ledger hashes and keys. It still contains scenario-derived information and aggregate history-derived scores. Do not send real scenarios or history-derived data to an external endpoint without explicit authorization and an appropriate privacy review. The bundled benchmark only sends public synthetic fixtures and an empty temporary ledger.

## Opt-in paired model benchmark

    export MOSS60_MODEL_ENDPOINT='http://127.0.0.1:11434/v1/chat/completions'
    export MOSS60_MODEL_NAME='YOUR_INSTALLED_MODEL'
    node --experimental-strip-types agent-runtime/logos-benchmark-cli.mjs --run

The endpoint and model above are placeholders for an actually available compatible host. For a remote HTTPS provider configure its endpoint, model and optionally MOSS60_MODEL_API_KEY through a secret manager, and add --allow-remote. This performs 12 explicit model requests for six bundled synthetic cases and may incur costs. No operational ledger is opened. The benchmark library accepts at most 20 cases (40 calls). The CLI refuses to run without --run and without endpoint/model configuration. No keys are included.

Both arms see the same original scenario and graph and use the same model, requested temperature and output limits. Assisted receives compact LOGOS advice, baseline does not. Calls alternate arm order by case. Expected labels are separate from prompts. Both arms enforce hard eligibility; assisted additionally respects LOGOS abstention. Reports include raw and post-gate correctness, invalid/blocked answers, errors, abstentions, latency, token usage (null if unavailable), and paired discordant case counts. A model error is counted, not silently replaced by a mock. The CLI's simple fixture labels are illustrative, not a held-out real-world dataset. Empty memory deliberately isolates routing and constraint behavior. Added context and abstention are confounded in the assisted arm; future experiments should ablate them, use equal total token budgets and independent tasks. No statistical superiority, live-model accuracy or cost savings are claimed.

## Tests

    node --experimental-strip-types --test scripts/moss60-logos.test.mjs

Includes bounded routing, single snapshot/no-write checks, blocked/cyclic decisions, unavailable council abstention, endpoint opt-in, output validation and paired evaluation via a deterministic test double. All previous suites are included in CI. Pure orchestration smoke checks passed with stubbed dependencies; the full Node integration suite is required before merge.

## Remaining work

Authenticated per-agent read scopes and independent evidence verification remain unimplemented. No remote gateway, live model connection, production rollout, autonomous execution or automated policy modification is included. Next: run the real paired benchmark on independently labeled tasks, verify cost/latency and calibrate routing against held-out outcomes. Integrate only after review of all stacked branches.
