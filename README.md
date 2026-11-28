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

### Numerical plasticity

After trying a recalled handover, record whether it helped or misled you. Use the query that surfaced it so the feedback applies to those shared cues.

```sh
node scripts/moss60.mjs learn "$id" 'animation runs in the lab but the main pet stays still' --result helped --log "$log"
node scripts/moss60.mjs plasticity "$id" --log "$log"
node scripts/moss60.mjs recall 'animation runs in the lab but the main pet stays still' --project MetaPet --static --log "$log"
```

Each shared cue has its own weight per decision. A stable hash assigns the cue to one of the 60 positions and reads three parameters from that position. RED60 sets the rate toward +1 after helpful feedback, BLUE60 sets the rate toward −1 after misleading feedback, and BLACK60 sets how much weight remains after a week. For digits `r`, `b` and `k`, the rates are `(r + 2) / 40` and `(b + 2) / 40`, and the weekly retention is `0.6 + k / 25`. Cue weights remain separate even if two words share a slot.

Recall still requires a lexical match in the requested project and subsystem, when given. It adds the mean weight of the matching cues to the original score and omits a match if that mean reaches −0.65 or lower. Feedback updates are explicit and append-only. `plasticity` shows the current weights and parameters, `--static` runs the original ranking, and `--before` reconstructs the weights without using later feedback. Replay still contains the original decision.

### Measure whether recall helps

Use ten held-out troubleshooting tasks, including lookalikes with different causes. In two fresh sessions per task, give the same task to the same model. Include recall results in one session. Keep the model blind to the expected diagnosis. Score the first check, final diagnosis and number of checks to reach it. The first milestone is at least three more correct first checks with recall and no drop in final diagnosis accuracy. The automated tests cover retrieval, abstention, and cutoff behaviour. The paired sessions measure the effect on the model's choices.

## Browser studio

Run `npm ci` followed by `npm run dev` to start the studio.
