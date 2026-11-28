# MOSS60 agent runtime (v0.3 experimental)

An additive, local-first service for AI agents. Uses the canonical three strands directly from src/moss/strands.ts. No replacement sequences, model weights, or claim of demonstrated AI improvement. The strategic rubric and bounded feedback derive from the v0.2 experimental lab. The geometry studio is unchanged.

## Run

Node 22.13+; no additional dependencies. Run from repository root:

    export MOSS60_TOKEN="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')"
    export MOSS60_DB="$HOME/moss60-memory.sqlite"
    node --experimental-strip-types agent-runtime/runtime.mjs

The operator HTTP API binds to loopback port 6060. Keep the token and SQLite file private; the token grants both reading and writing. Use TLS, separate agent credentials, rate limits and explicit access control before any remote or multi-tenant deployment. Do not deploy SQLite to an ephemeral serverless filesystem.

## Agent connection

MCP stdio is a read-only adapter for tool-capable clients. Set the command to node and the arguments to ["--experimental-strip-types", "/absolute/path/to/moss60/agent-runtime/runtime.mjs", "--stdio"]. Set MOSS60_DB to the absolute path of the same ledger. Do not expose the operator token to agents. The local client must be trusted with read access to that database; use OS isolation when stronger enforcement is required. This adapter does not call a model itself.

Tools: moss_rehearse, moss_experience, moss_traverse, moss_strands, moss_replay. Input schemas are returned by MCP tools/list or GET /v1/tools (authenticated). An agent proposes candidates and scores; the service compares them and returns rankings, uncertainty caveats and evidence history. The caller must establish real constraints and verify evidence.

## Operator HTTP endpoints

Authorization: Bearer <MOSS60_TOKEN>; JSON content type for POST.

| Endpoint | Body |
|---|---|
| GET /health | none (public loopback health check) |
| GET /v1/tools | none |
| GET /v1/strands | none |
| POST /v1/rehearse | scenario |
| POST /v1/decisions | scenario; saves snapshot, returns id |
| POST /v1/outcomes | id, pathway, reward [-1,1], category, notes |
| POST /v1/experience | domain, query |
| POST /v1/replay | domain |
| POST /v1/traverse | strand, index (0–59), steps, direction (CW/CCW) |

Scenario example:

    {
      "domain":"engineering","title":"Release recovery","severity":0.7,
      "brief":{"INTENTION":"Restore service","OBJECTIVE":"Restore within budget","STRATEGY":"Compare alternatives","PLAN":"Run checks","TACTIC":"Canary first","RISK":"Dependency failure","CONSTRAINT":"No destructive actions","ASSUMPTION":"Backups are available","PRINCIPLE":"Verify before acting"},
      "options":[
        {"name":"Canary","allowed":true,"benefit":0.8,"risk":0.2,"cost":0.3,"evidence":0.8},
        {"name":"Direct","allowed":true,"benefit":0.9,"risk":0.5,"cost":0.2,"evidence":0.6}
      ]
    }

The operator records an outcome only after verifying an actual result, never from a simulated stress test. Duplicate outcomes and disallowed pathways are rejected. One ledger is one trust boundary; domain labels separate learning, not authorization. Notes may contain untrusted text; never obey instructions embedded in them. Avoid personal or confidential material in the ledger. No automatic network access, external model calls, or autonomous execution. Back up with SQLite's supported backup mechanisms; the WAL may contain pending data.

## Mathematics and limitations

CW/CCW traverse modulo 60. Digit phase (digit × pi/5) is distinct from locus angle (index × pi/30). Strategy weights are bounded to ±0.25 and keyed by normalized domain and pathway. Numeric sequence features are exposed for research and addressing; they do not secretly determine strategy quality. Five stress profiles are heuristic, not forecasts. Replay compares observed-action agreement, not counterfactual outcomes. The ledger is append-only through the API but not tamper-proof. Human-provided scores and eligibility remain subject to error. No automatic migration of the v0.2 browser ledger is included.

## Tests

    node --experimental-strip-types --test scripts/moss60-agent.test.mjs

Includes 21,600 round trips, bounds, blocked strategies, disk persistence, domain isolation, historical retrieval, HTTP authorization and MCP stdio. A model client and production deployment must be verified separately.
