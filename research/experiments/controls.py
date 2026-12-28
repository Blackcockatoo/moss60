"""Whole-ring randomization controls for the exact 60-digit scan."""
from collections import Counter
import random

from canonical import OBSERVED, RESEARCH, export, gp
from engine import directional, prime_screen


def candidates(ring):
    return [(d,n) for _,d,_,n in directional(ring,10,[60]) if prime_screen(n)]


def metrics(candidates, proven):
    counts = Counter(d for d,n in candidates if n in proven)
    return [sum(counts.values()), min(counts[1], counts[-1])]


def main():
    repetitions = 999
    seed = 602026
    randomizer = random.Random(seed)
    observed = list(map(int, OBSERVED["red"]))
    opp, bag = [], []
    for _ in range(repetitions):
        first = observed[:30]
        randomizer.shuffle(first)
        opp.append(candidates(first + [(-d)%10 for d in first]))
        shuffled = observed[:]
        randomizer.shuffle(shuffled)
        bag.append(candidates(shuffled))
    original = candidates(observed)
    universe = sorted({n for trial in [original, *opp, *bag] for _,n in trial})
    flags = gp("".join(f"print(isprime({n}));\n" for n in universe))
    proven = {n for n,f in zip(universe,flags,strict=True) if f=="1"}
    baseline = metrics(original, proven)
    models = {}
    for key, trials in [("opposition",opp), ("permutation",bag)]:
        rows = [metrics(trial, proven) for trial in trials]
        # Total window hits and the smaller directional hit count.
        exceed = [sum(row[i] >= obs for row in rows) for i,obs in enumerate(baseline)]
        raw = [(c+1)/(repetitions+1) for c in exceed]
        models[key] = dict(exceed=exceed, raw=raw, rows=rows)
    hypotheses = sorted((p, key, i) for key, m in models.items()
                        for i,p in enumerate(m["raw"]))
    adjusted = 0
    for rank,(p,key,i) in enumerate(hypotheses):
        adjusted = min(1,max(adjusted,p*(len(hypotheses)-rank)))
        models[key].setdefault("holm",[0,0])[i] = adjusted
    export(RESEARCH / "datasets/controls.json",
           dict(seed=seed,repetitions=repetitions,observed=baseline,models=models,
                metrics=["Total 60-digit prime hits","Smaller directional prime count"]))
    print(baseline,{k:{m:v[m] for m in ("exceed","raw","holm")} for k,v in models.items()})


if __name__ == "__main__":
    main()
