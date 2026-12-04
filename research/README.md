# MOSS60 Project Axiom

Tom Moss · Blue $nake Studio, Australia · Research candidate v0.1.0.

The baseline is commit `2ec03dd229e8927e5236ad2eb08eade49e9ae9cf` of [Blackcockatoo/moss60](https://github.com/Blackcockatoo/moss60). The study uses the repository's immutable three strand literals. The packaged copy of `src/moss/strands.ts` records that input. Proposed names describe this research programme. No historical priority has been established.

ECPP certificates and all exported 60-digit values are decimal strings. Addresses are zero-based `[start, direction, width, decimal]`. Direction +1 increments the locus and −1 decrements it. Width 60 makes one complete turn. A window with a leading zero is excluded from every tested width. The atlas counts occurrences, while the certificate corpus deduplicates integer values. Matrix products act on column vectors from the left.

## Reproduce

The recorded tools are CPython 3.12.16, PARI/GP 2.17.2 and Lean 4.14.0. GP and Lean are standalone dependencies. The Python engine uses only the standard library. From the archive root or repository root:

```sh
sha256sum -c research/datasets/SHA256SUMS
python -m unittest discover -s research/verification -v
python research/verification/verify.py
lean research/proofs/Moss60.lean
python research/experiments/canonical.py
python research/experiments/controls.py
python research/experiments/base_survey.py
python research/experiments/search.py research/experiments/family.json /tmp/axiom-family.json --samples 5
python research/experiments/search.py research/experiments/family.json /tmp/axiom-family.json --samples 10
python research/experiments/search.py research/experiments/noninvertible.json /tmp/axiom-noninvertible.json --samples 40
```

Set `GP` to a full path if `gp` is outside PATH. The verifier validates all certificate subjects and exact indexed readings, then invokes GP's certificate checker independently of generation. The Python unit suite independently checks complete hit coverage using strong Miller–Rabin screens, which reject composites exactly and leave survivors for certification. The controls verify their surviving values with GP's proving `isprime` routine. Regenerating ECPP certificates with other GP releases can change their byte representation. Validate the archived files before regeneration.

`--steps` bounds joint state advances per seed. `--samples` bounds seed count. Extending a checkpoint keeps prior trials and rejects changed configuration or step budget. A single process should write each checkpoint path. Only full digit cycles of a configured length are scanned by the family-discovery script. A budget timeout is recorded as an unresolved period. Family results are exploratory. Their large Miller–Rabin survivors remain probable.

For manuscript compilation, use `tectonic research/papers/MOSS60_Project_Axiom.tex` or run `pdflatex` twice from `research/papers`.

## Archive contents

- `papers/` contains the manuscript source and print PDF.
- `proofs/` contains kernel-checked finite proofs and general integer transfer identities.
- `certificates/` contains the standalone prime pair and the complete verified corpus.
- `experiments/` contains exact scanning, whole-ring controls and bounded orbit discovery.
- `datasets/` contains canonical results, sampled controls, resumed family results and checksums.
- `conjectures/` contains the evidence registry and retained counterexamples.
- `references/` contains verification and submission references.
- `verification/` contains test and certificate-checking code.
- `publications/` contains draft publication metadata and OEIS entries.
