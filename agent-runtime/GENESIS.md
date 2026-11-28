# PROJECT GENESIS v0.4 — experimental numerical evolution

Genesis extends the v0.3 agent runtime without replacing the studio or changing canonical strands. It is a local research laboratory, not an autonomous self-modifying AI.

## Run

Node 22.13+ from repository root:

    node --experimental-strip-types agent-runtime/genesis-cli.mjs 77 > genesis-report.json
    node --experimental-strip-types --test scripts/moss60-genesis.test.mjs

The output contains a seed, matched synthetic datasets' sizes, five holdout results, validation lineage, complete original and candidate checkpoints, and SHA-256 digests. The digest detects accidental changes when compared with a trusted reference, not malicious tampering. Checkpoint selection returns a detached snapshot for inspection/export; live restoration and production promotion are deliberately not implemented.

## Model

Three strands of 60 loci are imported directly. Every node has two ring neighbors and two cross-strand neighbors. Cross-strand edges pair equal ranks in digit-sorted order; this is a proposed experimental encoding, not recovered original semantics. The conventional control pairs equal locus indices; the shuffled control permutes each strand's digits with a seeded PRNG before rank pairing, preserving the histograms and degree. Edge weights are directed, bounded and reinforced when neighboring predictions agree with observed rewards. Local action estimates update from one observed action per training task. No canonical digit changes.

Genome parameters: learning rate, neighborhood mixing, local decay per update, edge update rate, risk penalty. Candidate mutations are evaluated on a separate validation split. Promotion within the experiment requires a lower mean regret by at least .001 and no constraint violations. The holdout split is not used in selecting mutations. It is synthetic and repeated manual tuning to its results would invalidate it. Reports preserve original and selected snapshots. No write to the v0.3 real-outcome ledger is made.

Five matched controls: no-memory heuristic, conventional graph, shuffled digit graph, canonical MOSS60 graph and evolved canonical graph. They share identical synthetic tasks; graph models use the same training observations. The environment does not use canonical digits to define rewards. Full reward vectors exist only in this synthetic evaluation; no causal inference about actual agent outcomes is possible. Evolved MOSS60 has a tuning advantage over fixed controls; before attributing gains to strand topology, evolve each control with equal budgets over multiple held-out seeds and real tasks. Report uncertainty intervals and compute costs.

## Council

The pure council function computes Red opportunity, Blue objections/risk and Black evidence-adjusted reconciliation. Explicitly blocked, unsupported or unresolved proposals cannot be chosen. Evidence status is caller-attested and is not an independent verification or authenticity guarantee. This is a numerical rubric, not three live model calls.

## Status

Implemented: numerical graph, bounded plasticity, synthetic dream/rehearsal generator, genome mutation, validation selection, held-out comparison, detached checkpoint export, basic three-strand council. Planned separately: live-agent council, memory provenance/authorship, temporal expiry and correction, tamper-evident ledger, executable restoration, live-model benchmarking, UI and MCP exposure. No autonomous code modification, production mutation, or real-memory writes. All numerical roles and coefficients are experimental.
