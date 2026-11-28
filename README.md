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

## Browser studio

Run `npm ci` followed by `npm run dev` to start the studio.
