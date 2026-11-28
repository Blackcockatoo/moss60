# MOSS60

MOSS60 is a browser studio and a command-line toolkit for the RED60, BLUE60 and BLACK60 geometry and Fourier engines.

## Use MOSS60 in scripts

Run these commands from the repository root with Node.js 22.18 or newer. The CLI uses the same mathematical modules as the studio and requires no package installation. Command output goes to stdout. Input errors go to stderr with exit code 2, and failed integrity checks return exit code 1 with a JSON report.

```sh
node scripts/moss60.mjs check
node scripts/moss60.mjs presets
node scripts/moss60.mjs geometry moss --format svg > moss60.svg
node scripts/moss60.mjs geometry seed --intersections > seed.json
node scripts/moss60.mjs coefficients > coefficients.csv
node scripts/moss60.mjs trace --samples 360 --isolation odd > motion.json
```

| Command        | Output and use                                                                                                                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check`        | Run the geometry and harmonic integrity checks before changing the construction or Fourier code.                                                                                                     |
| `presets`      | List available geometry preset IDs, names and descriptions as JSON.                                                                                                                                  |
| `geometry`     | Export a preset as studio-format JSON or SVG. The `moss` preset includes the studio's default red circles, blue chords and black digit radii. Add `--intersections` to register intersection points. |
| `coefficients` | Export all 60 Fourier slots for each strand as CSV, including magnitude, phase, energy and signed frequency.                                                                                         |
| `trace`        | Sample a full harmonic cycle as versioned JSON for animation or procedural paths.                                                                                                                    |

Each trace sample includes a cycle `phase` (from 0 up to, but excluding, 1), coordinates `{ re, im }` for all three strands, and a `mixed` point. Use the real and imaginary components as x and y, scaled to suit the animation. Loop from the last sample to the first. The mix defaults to `R+B+K` (R = red, B = blue, K = black). A division mix can produce `null` for `mixed` where the denominator is near zero. Quote operations such as `'R*B'` in the shell to avoid filename expansion. Run `node scripts/moss60.mjs --help` for the full list of operations.

## Akashic Record

Use the local decision log to carry a handover from one AI session to the next. RED60 holds observations with sources and availability times. BLUE60 holds forecasts, options, and a switch trigger. BLACK60 holds the chosen action and next check. Attach outcomes as separate entries so the original forecast stays intact.

The example below uses an illustrative MetaPet bug and a disposable log. Each run creates its own demo log.

```sh
demo_dir=$(mktemp -d)
log="$demo_dir/decisions.jsonl"
decision=$(node scripts/moss60.mjs record examples/akashic/metapet-decision.json --log "$log")
id=$(printf '%s' "$decision" | node -p 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).id')
node scripts/moss60.mjs outcome "$id" examples/akashic/metapet-outcome.json --log "$log"
node scripts/moss60.mjs recall 'animation runs in the lab but the main pet stays still' --project MetaPet --log "$log"
node scripts/moss60.mjs handover "$id" --format markdown --log "$log"
node scripts/moss60.mjs replay "$id" --rules examples/akashic/strategies.json --seed 60 --log "$log"
```

- **Record and outcome** accept JSON files shaped like the examples. Evidence uses UTC ISO timestamps and must have been available when the decision is recorded. An outcome can include `switchedAt`. The CLI assigns the decision time and ID.
- **Recall** searches within one project and optionally one subsystem. Describe the symptom with at least three distinct words of substance. Strong matches in symptom and evidence rank first. The output includes the matching terms and up to three handovers. Use `--before` to restrict both decisions and outcomes to what the log had recorded by a given UTC timestamp.
- **Handover** returns JSON by default and Markdown on request. Paste it into another session alongside the current task. Treat the handover as past context and check its sources against the current task.
- **Replay** includes the original decision and excludes outcome entries. It generates 60 MOSS60 scenarios, 60 seeded pseudorandom scenarios, and four explicit critical cases. Red controls time pressure, blue evidence quality, and black switch cost. With two rules, it reports their actions in rule-file order. Each rule continues until pressure reaches its threshold or evidence falls below its threshold, then switches if the cost fits its limit or escalates if it does not. `changedActions` counts disagreements on the same inputs. Use observed outcomes or a task-specific score to judge which strategy works better.
- The default log is `~/.moss60/decisions.jsonl`. Override it with `--log` or `MOSS60_RECORD_FILE`. Keep working logs out of Git. The CLI only records the notes explicitly supplied to it and works locally without an external account.

### Choose one observation before editing

Write down competing hypotheses and the outcomes each predicts from the available checks. The CLI ranks checks you have marked reversible and within budget by the fewest hypotheses remaining in the worst predicted outcome, then by lowest cost. When no check guarantees a reduction among the modeled outcomes, the recommendation is empty. Use `--visibility` to specify which instrumentation is available on a scale from 0 to 9.

```sh
node scripts/moss60.mjs probe examples/akashic/metapet-experiment.json --stress
run=$(node scripts/moss60.mjs probe-start "$id" examples/akashic/metapet-experiment.json --log "$log")
run_id=$(printf '%s' "$run" | node -p 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).id')
node scripts/moss60.mjs observe "$run_id" event-only --source 'Local trace reference' --log "$log"
```

Start a run before making the observation. That writes a snapshot of the selected probe, predictions, and parked triggers to the decision log. Run the check yourself and supply the observed outcome against the run ID. The CLI appends the question, remaining hypotheses, source reference, and manifest digest to the decision's history. Observing a run uses the saved snapshot, so later file edits cannot reinterpret it. Multiple observations of a run are kept as separate evidence entries. Existing observations from earlier versions remain readable. Recall and handover include the observation. An unreadable result (`unknown`) or an outcome none of the hypotheses predicted keeps all hypotheses open for review. The example observation above uses an illustrative result.

The [two-tab offline example](examples/akashic/offline-experiment.json) includes a parked plan. If a disposable-profile test shows both edits survive reconnect and reload, start the offline experiment before testing and record `both-retained` against that run. The observation returns the exact plan to revisit in the handover. A parked plan trigger surfaces a decision for review.

`--stress` runs two deterministic policies against 60 modeled worlds. RED60 controls instrument availability, BLUE60 selects the simulated hypothesis and outcome, and BLACK60 scales the configured rollback cost. The immediate policy commits to the manifest's default hypothesis. The one-observation policy commits only if the check leaves a single hypothesis and otherwise defers. The Geometry example produces 36 wrong commitments for the immediate policy and zero wrong commitments with one observation, with 24 deferrals. These are synthetic worlds generated from the declared predictions. The replay shows the trade-off under those assumptions. A separate challenge list checks unreadable and declared but unpredicted outcomes. Those controls are excluded from the 60-case totals.

### Recall a diagnostic analogy

Add a transfer note to a recorded decision when its first check applies beyond the original symptom.

```sh
node scripts/moss60.mjs annotate "$id" examples/akashic/metapet-transfer.json --log "$log"
node scripts/moss60.mjs recall 'family panel opens before the URL hash updates' --project MetaPet --log "$log"
```

The transfer file contains two groups of interchangeable signal phrases, a diagnostic check, and an observation that would rule out the analogy. A decision JSON can also include a `transfer` object when first recorded. Both groups must match different occurrences in the current query. Recall tries direct matches first within the requested project and optional subsystem. When no direct match qualifies, it may return a result marked `kind: "analogy"`. Use its `suggestion.check` as a diagnostic step and `suggestion.ruleOut` to know when to set it aside. Choose the signal groups from observations a user would have before the check.

`--exact` runs recall with the original gate. `--static` keeps both retrieval paths and ignores learned weights. Feedback on an analogy applies across its aliases. Revising the check creates new cue weights, and historical reads can see only the annotation available at the cutoff. The original decision remains available in replay.

### Numerical plasticity

After trying a recalled handover, record whether it helped or misled you. Use the query that surfaced it so the feedback applies to those shared cues.

```sh
node scripts/moss60.mjs learn "$id" 'animation runs in the lab but the main pet stays still' --result helped --log "$log"
node scripts/moss60.mjs plasticity "$id" --log "$log"
node scripts/moss60.mjs recall 'animation runs in the lab but the main pet stays still' --project MetaPet --static --log "$log"
```

Each shared cue has its own weight per decision. A stable hash assigns the cue to one of the 60 positions and reads three parameters from that position. RED60 sets the rate toward +1 after helpful feedback, BLUE60 sets the rate toward −1 after misleading feedback, and BLACK60 sets how much weight remains after a week. For digits `r`, `b` and `k`, the rates are `(r + 2) / 40` and `(b + 2) / 40`, and the weekly retention is `0.6 + k / 25`. Cue weights remain separate even if two words share a slot.

Recall requires a direct match or the two signals of an authored analogy within the requested project and optional subsystem. It adds the mean weight of the matching cues to the baseline score and omits a match if that mean reaches −0.65 or lower. Feedback updates are explicit and append-only. `plasticity` shows the current weights and parameters, `--static` ignores feedback, and `--before` reconstructs the weights without using later feedback. Replay still contains the original decision.

### Measure whether recall helps

Use ten held-out troubleshooting tasks, including lookalikes with different causes. In two fresh sessions per task, give the same task to the same model. Include recall results in one session. Keep the model blind to the expected diagnosis. Score the first check, final diagnosis and number of checks to reach it. The first milestone is at least three more correct first checks with recall and no drop in final diagnosis accuracy. The automated tests cover retrieval, abstention, and cutoff behaviour. The paired sessions measure the effect on the model's choices.

### MetaPet retrieval benchmark

Run `node scripts/akashic-benchmark.mjs` to compare static ranking, adaptive ranking with uniform parameters, and adaptive ranking with MOSS60 parameters. The uniform control uses each strand's mean rate or retention, so the comparison isolates the effect of variation by cue. The report includes first-result accuracy, abstentions, the gap between the first two scores when both are available, and the source PR for each case.

The fixture contains ten troubleshooting cases drawn from eight merged MetaPet PRs. The descriptions and suggested first checks are derived from those PRs. Practice and evaluation queries, timestamps, and feedback are synthetic. Evaluation queries are held-out phrasings of known incidents. The result measures retrieval on those cases.

All three modes retrieved the intended handover first on all ten queries at one, seven, and thirty days, with and without a subsystem filter. At one day, eight queries returned a runner-up. Their mean score gaps were 0.634 (static), 0.669 (uniform), and 0.687 (MOSS60). This set leaves the accuracy advantage of the MOSS60 rates unresolved. The independent paired-model evaluation is still needed to measure the effect on diagnostic choices.

Use `learn --reason "…"` to record why a handover helped or misled you. `plasticity` includes the feedback and its reasons up to the requested cutoff. The reason field is for review and does not affect the numerical update.

### Blind first-check benchmark

The decision benchmark uses ten further incidents drawn from eight merged MetaPet PRs. Their sources are disjoint from the practice set. For each incident, the four comparison conditions expose no memory, static recall, uniform adaptive recall, or MOSS60 adaptive recall. A separate fifth condition includes a fixed lookalike memory for five cases. It tests how a decision-maker handles a plausible handover about a different failure.

```sh
node scripts/akashic-decision-benchmark.mjs prepare > prompts.json
node scripts/akashic-decision-benchmark.mjs score responses.json
node scripts/akashic-decision-benchmark.mjs run -- node /path/to/model-adapter.mjs
```

Each prompt includes the symptom, what can be observed before the fix, and three possible first checks. Option order is fixed across conditions within a case and varied across cases. Prompts omit the source, answer key, and condition label. Supply one response per trial as `{"trialId":"…","choice":"A"}`, using `abstain` when appropriate. The runner starts a fresh adapter subprocess for each prompt, passes one JSON object to stdin, and reads `{"choice":"A"}` from stdout. Use the same model configuration across trials and disable tools, browsing, and cross-trial context.

The score includes paired wins and losses, recall coverage, and the number of identical prompts. Equal prompts cannot isolate the effect of recall, even if a stochastic model answers them differently. This is a first-check comparison. The expected choice is derived from the merged fix and may be one of several reasonable checks in live troubleshooting.

To exercise the runner without a model, run `node scripts/akashic-decision-benchmark.mjs run -- node examples/akashic/lexical-adapter.mjs`. The example adapter ranks choices by term overlap. Before transfer notes, the example adapter scored 9/10 in every main condition because recall supplied identical prompts. On the same cases after adding transfer notes, it scored 10/10 under all three recall modes and 9/10 without recall. Three cases received analogies and seven still had no handover. The five injected lookalikes still tied their no-memory controls. The notes were authored after the first blind run, so this is a regression comparison. A fresh holdout and a live model run would test generalisation and model behaviour.

## Browser studio

Run `npm ci` followed by `npm run dev` to start the studio.
