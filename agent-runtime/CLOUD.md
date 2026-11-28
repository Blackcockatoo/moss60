# MOSS60 CLOUD v0.12 — Vercel integration

The existing TanStack Start/Nitro geometry studio remains the homepage. The local SQLite runtime remains supported for CLI/MCP users; the hosted route imports only the shared pure policy/kernel and PostgreSQL adapter. No persistent function filesystem, long-running HTTP listener, or background process is required. Original strands and protected memory rules remain unchanged.

## Deployment

Connect the GitHub repository to the intended Vercel project, select the repository root and Node.js 22.x, and use the existing Vite/Nitro Vercel preset. Build command: npm run build. The new cloud schema is deliberately separate from the existing app migrations; preview builds cannot automatically mutate the protected production ledger.

Configure a durable PostgreSQL database (e.g. Neon) and a separate least-privilege database role. Initialize the schema once using a trusted operator shell, with MOSS60_DATABASE_URL pointing at the intended database:

    node agent-runtime/cloud-init.mjs

Grant the runtime database role only SELECT and INSERT on moss60_cloud_events; use a separate schema owner for initialization. Do not use the production database or production keys in preview environments. Do not use SQLite, PGLite or /tmp for hosted persistence. No automatic migration of local SQLite data is performed. A new cloud ledger starts empty.

Set these server-only environment variables in the intended Vercel environment:

| Variable | Requirement |
|---|---|
| MOSS60_DATABASE_URL | Durable PostgreSQL connection string |
| MOSS60_IMMUNE_KEY | Stable random 32-byte hex HMAC key |
| MOSS60_READ_TOKEN | Random bearer token, at least 32 characters |
| MOSS60_OPERATOR_TOKEN | Separate random bearer token for operator writes; optional |
| MOSS60_INGRESS_TOKEN | Separate random bearer token for signed submissions; optional |
| MOSS60_AGENT_REGISTRY_JSON | Existing SYNAPSE public-key registry serialized as JSON; optional |
| MOSS60_IMMUNE_ANCHOR | Independently retained trusted checkpoint JSON; optional |

Generate each secret independently using a secure secret manager. Never use VITE_ prefixes for these values, commit them, paste them into chat, or expose them to a browser. Keep the HMAC key and independent checkpoints protected; do not rotate the HMAC key on an existing ledger without a reviewed migration. Operator and ingress tokens may be omitted to disable those write paths. Domain filters are not multi-tenant authorization; read token holders have access to all protected read tools within this ledger. Do not distribute them to untrusted clients. Agent signatures and the scoped registry still constrain signed writes; the operator token is privileged and must not be given to agents.

## HTTP API

GET /api/moss60 returns public version and configuration status, not database health. POST /api/moss60 requires Authorization: Bearer <role token> and Content-Type: application/json.

Read actions:
    
    {"action":"tools/list"}
    {"action":"tools/call","name":"moss_integrity","arguments":{}}
    {"action":"tools/call","name":"moss_logos","arguments":{"scenario":<nine-axis scenario>,"mode":"deep"}}

All 18 read-only tools are supported. This is a JSON HTTP bridge, not MCP Streamable HTTP; the existing local MCP stdio interface remains available. External clients can adapt the listed schemas to their native tool calling. No model API is called by the hosted route.

Operator writes (operator token only):
    
    {"action":"operator/write","name":"decision","input":<scenario>}
    {"action":"operator/write","name":"episode","input":<episode>}
    {"action":"operator/write","name":"submit","input":<claim>}
    {"action":"operator/write","name":"review","input":<review>}
    {"action":"operator/write","name":"revoke","input":<revocation>}

Signed ingress (ingress or operator token):
    
    {"action":"signed","input":<Ed25519 signed envelope>}

Signed writes still require an enabled registered agent, correct audience, valid signature, timestamp, permission, domain and unique nonce. No arbitrary writes or direct promotion are exposed. The cloud bridge does not expose the local operator-only causal or cross-domain analogy functions.

## Serverless correctness and limitations

Each request gets its own transaction, using a shared small pool per warm instance. Writes are serialized with a transaction-scoped PostgreSQL advisory lock. Reads use repeatable-read snapshots. The database clock orders events. HMAC verification and trusted anchor checks occur before policy execution; signed replay checks happen in the same write transaction as the append. Payload is TEXT, not JSONB, to preserve serialization order. The route caps request bodies at 64 KiB, payload history at 16 MiB / 10,000 events, responses at 2 MiB, and database statement time at eight seconds. These are initial experimental bounds, not a complete denial-of-service defense. Use Vercel rate limits/firewall and monitor database usage before public operation. There is no automatic retention/compaction or idempotency for unsigned operator writes; do not blindly retry uncertain writes. Back up the DB and external checkpoints. HMACs cannot detect all truncations without an independent checkpoint. No automatic public AI calls, no autonomous deployment/promotion, and no model credentials in browser code.

## Verification

CI includes all historical agent regression suites, hosted request auth and limits, PostgreSQL concurrency/persistence/replay/tamper tests against a disposable database, and the existing Vercel-targeted build. A production deployment still needs verification of the actual Vercel project, runtime configuration, health route, authenticated moss_integrity, and studio rendering. Never run the destructive PostgreSQL test against a real ledger.
