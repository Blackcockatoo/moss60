# REFLEX v0.7 — failure recognition and calibration

REFLEX is a read-only extension to the v0.5/v0.6 protected runtime. It uses currently trusted, reviewed outcomes linked to protected decisions, never legacy v0.3 records, synthetic Genesis rewards, quarantined or disputed claims. No new memory, model weights, autonomous actions or changes to the ranking/eligibility policy are made by screening.

## Run

Configure the protected ledger as described in IMMUNE.md and SYNAPSE.md. Node 22.13+:

    node --experimental-strip-types agent-runtime/protected-runtime.mjs reflex - < scenario.json
    node --experimental-strip-types agent-runtime/protected-runtime.mjs calibrate '{"domain":"engineering"}'

The scenario format is identical to the nine-axis v0.3 rehearsal request. Existing protected rehearse results now include a reflex field. The read-only MCP process exposes moss_reflex and moss_calibrate in addition to its existing six tools. The legacy runtime is unchanged.

## Failure fingerprint

Each candidate is represented by:
- ten hand-authored concept families (dependency, evidence, assumption, resources, execution, constraint, recovery, timing, security and coordination);
- normalized lexical tokens from the pre-decision scenario title, objective, strategy, plan, tactic, risk, constraint, assumption and candidate name;
- severity, risk, cost, inverse evidence and inverse benefit scores;
- normalized pathway identity.

Similarity combines concept Jaccard (45%), token Jaccard (25%), numerical similarity (20%) and pathway match (10%). Match threshold 0.42, top 20 neighbors, last 500 currently trusted domain outcomes. Returned provenance is capped at five representative neighbors. No outcome category or reward is used in the feature extraction or similarity calculation. Distinct surface wording may match via the hand-authored concept families. This is not a semantic embedding or an understanding of causal equivalence. Negation, ambiguous terms and lexical overlap can produce false analogies.

## Warning policy

A failure is a reviewed reward below zero; zero is nonfailure. With fewer than five matching outcomes the estimator abstains. Otherwise the analogue estimate is (failures+1)/(matches+2). A failure-pattern warning requires estimate >= 0.65 and at least three failures. The unsmoothed observed frequency and descriptive Wilson interval are provided, but correlated or selectively reported outcomes mean this interval has no guaranteed coverage. The domain baseline is the same Laplace smoothing across trusted domain outcomes. Drift compares the last five same-pathway rewards against the preceding five to ten; a drop greater than 0.30 raises a deterioration flag. These thresholds are experimental, not validated policy. Ineligible options retain blocked status. No warning overrides hard constraints or authorizes an action. Lack of warning is not evidence of safety.

## Chronological calibration

For the last 100 currently eligible observed actions in a domain, replay each decision against the exact earlier event prefix (including same-timestamp ordering). Later submissions/reviews cannot enter the historical predictor. Report evaluated count, scored count, coverage, Brier scores on identical scored cases for REFLEX and domain baseline, baseline Brier across all evaluated cases, false positives, false negatives, warning precision/recall and calibration buckets. Empty denominators return null, not zero. Report truncation of the evaluated window. Current eligibility selection can introduce survivor bias; observed actions are not randomized, and the retrospective benchmark is not a causal estimate or an independent prospective trial. Equal tuning budgets, independent test sets and more diverse real observations are needed before claiming improvement.

## Tests

    node --experimental-strip-types --test scripts/moss60-reflex.test.mjs

Tests cover empty ledger, cross-domain isolation, blocked actions, read-only behavior, alternative wording, quarantine/revocation exclusion, same-timestamp leakage prevention, and drift. All previous suites run in CI.

## Limitations / next research

No live model or production deployment, no semantic embedding, no cross-domain transfer (deliberate trust boundary), no independent evidence authentication beyond the inherited protected policy. The numerical strands are unchanged; REFLEX currently uses a conventional interpretable feature heuristic and makes no claim that MOSS60 digits improve prediction. The next experiment should compare lexical-only, concept-only, conventional graph and canonical/shuffled numerical graph approaches under equal tuning budgets and chronological holdouts. Report abstentions and false-alarm costs. 
