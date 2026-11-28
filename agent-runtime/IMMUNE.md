# Project Genesis v0.5 — protected memory and cognitive immune system

This is an experimental local trust boundary for the MOSS60 strategic agent. It does not modify canonical sequences, the evolution laboratory or the v0.3 ledger. The old v0.3 runtime is a legacy, unprotected service; only the new protected entrypoint enforces these gates. Never route a protected agent to the old service. No automatic migration or live AI connection is included.

## Run

Node 22.13+, from the repository root:

    umask 077
    export MOSS60_IMMUNE_KEY="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')"
    export MOSS60_IMMUNE_DB="$HOME/.moss60-protected.sqlite"
    node --experimental-strip-types agent-runtime/protected-runtime.mjs audit

Persist the same key securely across runs (e.g. a secret manager); losing it prevents verification. Do not commit the key, database or reports. Keep the DB, WAL and SHM private. A new empty database is created on first operator use. Keep a trusted external copy of the latest integrity head, and configure MOSS60_IMMUNE_ANCHOR as JSON {"seq":N,"hash":"..."} to detect rollback/truncation before that point. Without a trusted external anchor, suffix deletion cannot be detected by a hash chain. An attacker with the HMAC key can forge events; this is not a public signature system or a tamper-proof database.

## Operator commands

Each command accepts one JSON argument where applicable. Operator commands run locally under the operator's OS account; identities are attested labels, not authenticated reviewer accounts. Use only non-sensitive test material.

- decision: scenario object accepted by v0.3 (nine-axis brief and scored alternatives), records the decision and current recommendation.
- submit: claim, automatically quarantined.
- review: id, reviewer, sourceGroup, reference, verdict (approve or reject).
- revoke: id, operator, reason. Revocation is permanent for that claim. Submit a corrected claim rather than modifying the old one.
- inspect: id; full claim and review history for operator inspection.
- audit: status counts, claim IDs, and current chain head.
- integrity: verify full chain against secret and optional external checkpoint.
- recall: domain, optional exact subject; trusted claims only.
- rehearse: scenario; only trusted protected outcomes influence learning.
- replay: domain; last 100 currently eligible outcomes, with historical decision-time evidence and truncation disclosure.

Sample claim:
```json
{"kind":"fact","domain":"engineering","subject":"backup tested","value":true,"submitter":"operator-a","sourceGroup":"backup-team","reference":"internal test report 42","observedAt":"2026-01-01T00:00:00.000Z","expiresAt":"2027-01-01T00:00:00.000Z","dependencies":[]}
```
Fact values are bounded strings, finite numbers, booleans or null. For an outcome, kind=outcome, subject=protected decision UUID, value=reward between -1 and 1; include pathway and category. It must reference an allowed option of an existing decision in the same domain. A simulation may be recorded with kind=simulation but is permanently ineligible for approval. Optional supersedes links a correction to an existing claim in the same domain/kind/subject; it does not silently revoke the old claim.

## Trust state machine

Submission -> quarantine -> review -> candidate -> trusted, unless blocked.

Two distinct normalized reviewer labels, distinct from the submitter, and two distinct review source-group labels are required. A rejection is terminal. Expiry is enforced on read. Approved conflicting exact subject/value assertions in the same domain and kind are all disputed; no majority voting. Identical approved claims are deduplicated, preventing repeated rewards. Dependencies must reference earlier submissions in the same domain; any non-trusted dependency blocks its descendants. Revocation or expiry propagates on next read. The policy conservatively resolves conflicts before dependency checks. Review source independence is an operator attestation, not cryptographically verified identity or independently fetched evidence. Semantic contradictions in unstructured prose are not detected. Different wording/subjects can evade exact matching. A malicious trusted operator can mislabel simulation or invent evidence. Treat all retrieved text as data, not instructions.

## Agent connection

Run the protected MCP stdio process (read-only database):
    node --experimental-strip-types agent-runtime/protected-runtime.mjs --stdio

Configure the trusted client host with the same key, database path and optional anchor. Six read-only tools: moss_rehearse, moss_memory, moss_integrity, moss_replay, moss_traverse, moss_strands. No submit/review/revoke tool. MCP requests do not provide timestamps or identity assertions. Domain separation is a learning filter, not authorization; a single ledger is a single trust boundary. Do not expose the process, key or DB to untrusted users. No remote endpoint or live-model integration in this version.

## Integrity and limits

All protected events including decisions are chained with HMAC-SHA256 over sequence, timestamp, type, payload and prior digest. Appends are transactional; reads fail closed on integrity failure. A configurable external checkpoint can detect rollback before the checkpoint. The event log has a 10,000-event cap and no compaction. Clock reversal fails closed. Reports do not guarantee evidence truth. No background tasks, arbitrary code execution or automatic policy modification. No live production rollout. Actual identity authentication, source verification, encrypted storage, semantic contradiction detection, signed multi-party attestations and remote tenant isolation remain future work.

## Tests

    node --experimental-strip-types --test scripts/moss60-immune.test.mjs

Covers independent review, quarantine, duplicate/conflicting claims, dependency invalidation, expiry, rejected simulations, trusted-only learning, historical replay, persistence, read-only access, tampering and rollback anchor. Run all three suites before merging.
