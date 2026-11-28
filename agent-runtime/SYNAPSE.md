# SYNAPSE v0.6 — signed inter-agent exchange

SYNAPSE extends the v0.5 protected runtime, not the legacy v0.3 service. It introduces a local, operator-mediated exchange. It does not launch or contact an LLM or perform decisions. All underlying protected-memory gates remain mandatory.

## Trust model

Agents hold Ed25519 private keys; the operator holds a trusted public-key registry and the protected ledger HMAC key. Registration, role assignment, allowed domains, permissions and source-group labels are operator decisions. Public-key fingerprints must be unique. An agent cannot claim another submitter or source group in its request. A valid signature authenticates a key, not a human identity, model vendor, source independence, or truth. The gateway accepts signed envelopes for at most five minutes, tolerates 30 seconds of forward clock skew, checks an audience identifier and rejects reused agent/nonce combinations transactionally in the same ledger as the contribution. The complete signed envelope and key fingerprint are preserved in the protected event. The HMAC key is never required to sign a contribution.

Use a unique audience per protected ledger; use distinct keys per agent. Do not expose private keys to models or put keys into prompts. The model proposes structured JSON; a trusted host validates and signs on its behalf. The CLI and key holder, not a model, enforce the signing boundary. The registry is a trusted local configuration file: protect it from modification. Disabling an identity blocks future contributions and removes its eligibility for council recommendations. Previously reviewed memories are **not** automatically revoked; the operator must inspect/revoke compromised claims or affected dependencies using v0.5. Do not reuse old identity labels for unrelated actors. This is not tenant isolation or a remotely hosted service.

## Setup (Node 22.13+)

Follow IMMUNE.md to create the protected ledger and persist its secret. Generate each agent key pair separately, e.g. with OpenSSL:
    
    umask 077
    openssl genpkey -algorithm ED25519 -out red-private.pem
    openssl pkey -in red-private.pem -pubout -out red-public.pem

Create registry.json (public PEM text includes newline escapes in JSON):
    
    {
      "audience": "my-unique-ledger",
      "agents": [
        {
          "id": "red-agent",
          "role": "red",
          "sourceGroup": "source-red",
          "publicKey": "-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----",
          "domains": ["engineering"],
          "permissions": ["submit", "propose"]
        }
      ]
    }

The PEM above is a placeholder, not a usable key. Register separate Blue and Black agents with unique keys, source groups and appropriate permissions (review/challenge and review/resolve). Optional enabled=false disables a key. The gateway checks role, permission and domain. Do not commit private keys, registry, ledger or signed evidence containing sensitive material. Configure operator environment:

    export MOSS60_AGENT_REGISTRY=/secure/registry.json
    # Also configure MOSS60_IMMUNE_DB and MOSS60_IMMUNE_KEY as documented in IMMUNE.md.

## Submit signed contributions

Agent host, with private-key file accessible only to that host:
    
    export MOSS60_AGENT_PRIVATE_KEY_FILE=/secure/red-private.pem
    node agent-runtime/synapse-sign.mjs my-unique-ledger red-agent submit claim.json > envelope.json

Transfer envelope through a trusted channel to the operator. On the operator host:
    
    node --experimental-strip-types agent-runtime/protected-runtime.mjs signed - < envelope.json

This is explicit file/stdin ingestion, not network transport. Never pass a private key or the protected HMAC key between agents. The agent-side signer uses canonical sorted JSON keys (project-specific encoding, not a claim of RFC 8785 compliance). Envelopes are limited to 32 KiB canonical bytes, nesting depth 16; registry max 100 identities; council max 100 messages per protected decision.

## Body schemas

- submit: kind, domain, subject, value, reference, observedAt, expiresAt; optional dependencies, supersedes, pathway, category. Same claim constraints as IMMUNE.md. No submitter/sourceGroup fields accepted; those come from the verified registry. Claims still begin quarantined. Simulation cannot be approved.
- review: id, reference, verdict (approve or reject). Target claim determines authorized domain. Reviewer identity/source group derived from registry. Two independent review labels/groups remain required by v0.5. An unsigned operator review is still possible and visibly lacks a signed proof.
- propose (Red): decisionId, pathway, rationale, evidence (array of currently trusted claim IDs).
- challenge (Blue): decisionId, proposalId, verdict (accept or object), rationale, evidence.
- resolve (Black): decisionId, proposalId, rationale, evidence. A challenge must exist first.

Open a protected decision with the existing operator decision command. Each council proposal must reference a permitted alternative. All supplied evidence IDs must belong to the decision domain and be trusted. No direct council contribution creates an outcome or affects learning.

Inspect council advice:
    
    node --experimental-strip-types agent-runtime/protected-runtime.mjs council '{"decisionId":"..."}'

The deterministic report requires a Red proposal, a Blue acceptance and a Black resolution, with three distinct agents and source-group labels, current trusted evidence for each, and a Black resolution covering the current challenges. An objection blocks the proposal, even if the objecting identity is later disabled; start a fresh protected decision to revisit unresolved objections. A late challenge invalidates a prior resolution; agents can submit a new resolution under a different authorized Black identity or use a fresh decision. If eligible proposals recommend different pathways, the council abstains. The report is advice, not authorization. It does not validate semantic entailment between cited evidence and a rationale. No automated majority voting, trust scoring or consensus-as-truth. Operator can inspect stored signed claim provenance through inspect; council summary does not expose full message bodies.

## Verification and next work

    node --experimental-strip-types --test scripts/moss60-synapse.test.mjs

Test coverage includes signature tampering, audience mismatch, stale envelopes, duplicate keys, replay across reopen, unauthorized scopes, impersonation, quarantined submissions, independent reviews, blocked pathways, untrusted evidence, missing challenges, objections, identity disable and evidence revocation. Existing v0.3–0.5 regression suites continue to run.

Next: independently verified reviewer identities and evidence, a scoped read gateway, signed registry changes and key rotation, reliability/calibration measurements grounded in outcomes, live model adapters and matched benchmarks. No production deployment or autonomous agent activity is implied.
