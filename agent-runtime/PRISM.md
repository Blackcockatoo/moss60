# PRISM v0.8 — reasoning structure compiler

PRISM is an experimental bounded structural representation for explicitly supplied problems. It builds on REFLEX and the canonical Red, Blue and Black strands. It is not a language model, semantic parser, general-purpose code executor, or automatic proof system.

## Graph contract

Supply a JSON object with nodes [{id,glyph}] and edges [{from,to,relation}]. The nine glyph names are INTENTION, OBJECTIVE, STRATEGY, PLAN, TACTIC, RISK, CONSTRAINT, ASSUMPTION and PRINCIPLE. They are symbolic types; the compiler does not infer their content from natural language or execute artwork.

Example:
```json
{"nodes":[{"id":"plan","glyph":"PLAN"},{"id":"risk","glyph":"RISK"}],"edges":[{"from":"plan","to":"risk","relation":"requires"}]}
```

Allowed relations: requires, supports, challenges, limits, precedes. A requires B orders B before A; A precedes B orders A before B. Other relations are descriptive annotations, not executable guards. Ordering is topological; if the ordering subgraph is cyclic, ordering is null and blockedByCycle is true. This is not an authorization or proof of feasibility. Maximum 60 nodes and 240 distinct directed typed edges; self loops, unknown IDs and duplicate edges are rejected.

Compilation uses three rounds of directed edge-typed Weisfeiler–Lehman-style neighborhood refinement, SHA-256 color identifiers, a sorted motif histogram, and a 60-bin normalized hashed vector. Node renaming and input ordering do not change the fingerprint. Nonisomorphic graphs can share fingerprints; hashed vectors also collide. Comparison reports weighted multiset Jaccard similarity of motif counts, not semantic equivalence or exact graph isomorphism. The graph does not include premise truth or text.

## Protected tools

Use the same local protected ledger setup as IMMUNE.md. Node 22.13+:
    
    node --experimental-strip-types agent-runtime/protected-runtime.mjs compile - < graph.json
    node --experimental-strip-types agent-runtime/protected-runtime.mjs compare - < graph-pair.json

Graph pair format: {"a": <graph>, "b": <graph>}. Read-only MCP tools moss_compile and moss_compare are added to the eight prior tools. They verify protected ledger integrity and do not write to the ledger. No real-model adapter is bundled.

## Reversible numerical virtual machine

Import prism from agent-runtime/prism.mjs. Call prism.execute(initial, program), where initial is {red,blue,black,register}, three integer positions in [0,59] and one byte in [0,255]. Up to 256 explicit instructions:

- MOVE: strand and signed steps (-3600 to 3600), modulo 60.
- XOR_DIGIT: strand; XOR register with canonical digit at that strand's position.
- ADD: value (-255 to 255), modulo 256.
- SWAP: a and b, distinct strands; swap positions.

Every instruction has an exact inverse. The returned inverse program, in reverse instruction order, restores the initial numerical state. Trace lists intermediate states. No jumps, recursion, dynamic code, I/O, hidden state, or external actions. The original nine reasoning glyphs are graph node types; the four numerical opcodes are new proposed semantics, not historical glyph definitions.

## Fair Fourier experiment

    node --experimental-strip-types agent-runtime/prism-cli.mjs > prism-report.json
    node --experimental-strip-types agent-runtime/prism-cli.mjs '{"seed":77,"seeds":2,"trainSize":40,"validationSize":20,"holdoutSize":20}'

The synthetic task classifies four graph-generating families with randomized glyph labels, node names and edge perturbations. Some families may overlap structurally; labels are generator IDs, not proof of unique graph structure. Each graph becomes a 60-bin motif vector. Three encoders modulate it with complex digit phases, use the repository DFT, pool 60 spectral coefficients into twelve five-bin energy features per strand and normalize the resulting 36-dimensional vector.

Encoders: conventional deterministic phases, histogram-preserving shuffled canonical phases and original MOSS60 phases. All use identical train/validation/holdout datasets per seed, nearest-centroid classifier, 96 concatenated feature dimensions and five identical candidate mixing weights (raw vs spectral). Each chooses its weight using validation only, then evaluates holdout. Report per-seed results and mean accuracy, plus raw-only control. No automated production promotion or operational writes. Total dataset budget 4,000 graphs across seeds.

This tests the particular encoding on artificial graph-family classification, not reasoning quality. The initial smoke exercise used a noncryptographic digest substitute and a matching DFT implementation; it is not a benchmark of the committed SHA-256 implementation. Full CI tests the actual imports. No claim of advantage is warranted without a preregistered larger experiment and independent real tasks. The experiment uses equal tuning budgets but the conventional phase choice, synthetic graph generator and pooling are experimental design decisions.

## Tests

    node --experimental-strip-types --test scripts/moss60-prism.test.mjs

Covers node renaming, typed edge sensitivity, cycle detection, invalid graph rejection, 2,220 reversible program round trips, canonical digit immutability, shuffle histogram preservation, reproducible matched benchmarks and no-write protected tool calls.

Next: real structured problem datasets, semantic grounding with explicit evidence, stronger isomorphism verification, provenance-linked graph retrieval and measured live-agent utility.
