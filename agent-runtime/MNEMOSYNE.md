# MNEMOSYNE v0.9 — protected associative memory

MNEMOSYNE connects the PRISM structural compiler to the protected outcome ledger. It is an additive local-first extension: canonical strands, legacy v0.3 runtime, existing protected ranking, and existing decision/outcome formats remain unchanged. No live model or production deployment is included.

## Record an episode before observing its outcome

Use the existing protected ledger setup (IMMUNE.md / SYNAPSE.md). Node 22.13+:

    node --experimental-strip-types agent-runtime/protected-runtime.mjs episode - < episode.json

An episode is a normal protected decision event with additional per-pathway representations. Its JSON shape is:
```json
{
  "scenario": {
    "domain": "engineering",
    "title": "Restore service",
    "severity": 0.5,
    "brief": {
      "INTENTION":"Restore service",
      "OBJECTIVE":"Verify recovery",
      "STRATEGY":"Compare alternatives",
      "PLAN":"Test recovery",
      "TACTIC":"Check a backup",
      "RISK":"Dependency outage",
      "CONSTRAINT":"No destructive actions",
      "ASSUMPTION":"Backup available",
      "PRINCIPLE":"Verify before execution"
    },
    "options":[
      {"name":"Direct","allowed":true,"benefit":0.7,"risk":0.3,"cost":0.3,"evidence":0.7},
      {"name":"Canary","allowed":true,"benefit":0.8,"risk":0.2,"cost":0.2,"evidence":0.8}
    ]
  },
  "representations":[
    {
      "pathway":"Direct",
      "graph":{"nodes":[{"id":"plan","glyph":"PLAN"},{"id":"risk","glyph":"RISK"}],"edges":[{"from":"plan","to":"risk","relation":"requires"}]},
      "evidence":["REPLACE_WITH_A_CURRENT_TRUSTED_CLAIM_ID"]
    }
  ]
}
```
The example evidence ID is a placeholder. First submit and review real evidence through the protected ledger. Each represented pathway must be eligible, unique and grounded in 1–12 currently trusted same-domain claims. Cyclic ordering is rejected. Up to 12 representations and aggregate 180 nodes/720 edges per episode. The normalized graph, compiler version, fingerprint and evidence IDs are stored atomically in the HMAC-protected decision event. There is no API to attach a graph retrospectively after an outcome. A decision can represent only some alternatives. Ordinary decision records continue working but are not automatically included in structural recall.

Record actual outcomes using the existing submit/review process, referencing the returned decision ID and pathway. Synthetic or unreviewed outcomes never enter associative recall. The graph is an operator-attested abstraction, not independently reviewed semantic entailment. A graph's evidence references do not automatically become the outcome's own dependencies; revoked graph evidence removes structural recall/context, not otherwise trusted outcomes from the previous ranking engine. To invalidate an underlying outcome, revoke it or use explicit outcome claim dependencies when submitting.

## Recall and context reconstruction

    node --experimental-strip-types agent-runtime/protected-runtime.mjs associate - < query.json
    node --experimental-strip-types agent-runtime/protected-runtime.mjs genealogy '{"domain":"engineering","claimId":"..."}'
    node --experimental-strip-types agent-runtime/protected-runtime.mjs consolidate '{"domain":"engineering","includeArchive":true}'

The associate query requires domain and PRISM graph. Optional query (text), activeDays (1–3650, default 180), includeArchive (default false), limit (1–20, default 10). The retrieval index is rebuilt from current trusted outcomes, matching per-pathway graph and currently trusted graph evidence. Legacy/unrepresented, invalidated and compiler-mismatched records are excluded with reason counts. The latest 500 eligible records are searched and truncation is reported. PRISM motif weighted Jaccard determines structural similarity; minimum 0.25. Ranking uses 80% motif similarity, 15% cosine similarity of the 60-bin motif vector and 5% lexical Jaccard. These weights are fixed experimental choices; no learned score or sequence-specific advantage is claimed. Recency is a tie breaker. Fingerprint collision and semantic ambiguity remain possible. Cyclic query graphs are explicitly flagged, not executed.

Genealogy takes a domain and currently trusted claim ID. It reconstructs decision context, observed pathway, reward, associated graph and current graph evidence for valid represented outcomes. It walks claim dependencies breadth-first with deduplication and a 100-record cap. If the graph is invalidated, context is withheld while independently trusted outcome provenance remains available. It never returns a revoked claim as trusted; supersedes is a historical pointer only. References are untrusted text, not independently verified sources.

Consolidation groups currently eligible outcomes by exact fingerprint plus normalized pathway, returning counts, mean observed reward, failures and up to five example IDs per group. These are read-time summaries, not permanent new memories. Archive status is calculated from age at query time; old but still trusted records may be included explicitly. No deletion, compaction, irreversible forgetting or change to inherited learning weights. The 10,000-event ledger cap is inherited. Archive and consolidation only apply to this associative view.

## Controlled cross-domain analogy

Operator-only, disabled unless explicit domain scope is configured:

    export MOSS60_ANALOGY_DOMAINS='["engineering","logistics"]'
    node --experimental-strip-types agent-runtime/protected-runtime.mjs analogy - < analogy.json

The request is {"targetDomain":"engineering","sourceDomains":["logistics"],"graph":<PRISM graph>}, optional activeDays. Target and all source domains must be in the operator-configured allowlist; up to five distinct source domains. Only active, trusted, structurally supported outcomes are considered, similarity threshold 0.5. The report provides per-domain aggregate counts and mean structural similarity only with at least three matches. No source IDs, individual rewards, pathways, text or automatic cross-domain learning. Even aggregates can leak information; the threshold is not differential privacy. This is a local research hypothesis generator, not a secure multi-tenant query interface or evidence that a solution transfers.

## Agent tools

Three read-only MCP tools join the ten previous protected tools: moss_associate, moss_genealogy, moss_consolidate. Cross-domain analogy and episode creation are deliberately not MCP tools. All methods still operate within the inherited single trusted ledger boundary: domain arguments filter records, but are not authenticated read permissions. Do not expose the protected process to untrusted users or untrusted hosts.

## Verification

    node --experimental-strip-types --test scripts/moss60-mnemosyne.test.mjs

Tests cover pre-decision binding, invalid/cyclic graphs, cross-domain evidence rejection, renaming, unreviewed outcomes, genealogy, revocation, reopen persistence, archive views, consolidation, aggregate transfer permissions, no-write tools and exclusion of legacy decisions. Full prior suites also run. Initial pure-policy smoke checks used a stub compiler; actual PRISM/SQLite integration is tested by CI.

Next: preregistered retrieval benchmarks against lexical-only and exact-path baselines, independently grounded graph abstraction, signed episode contribution, authenticated read scopes, reviewable corrections for representations, and live-agent utility measurement. No autonomous write access, automatic promotion, or background agent execution.
