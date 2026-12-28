"""Bounded deterministic recurrence-family discovery with atomic checkpoints."""
import argparse
import hashlib
import json
from pathlib import Path
import random

from engine import content, directional, opposition, orbit, palindromes, prime_screen
from engine import symmetry, companion


def validate(config):
    b, d = config["base"], config["dimension"]
    if not 2 <= b <= 36 or not 2 <= d <= 8:
        raise ValueError("base must be 2–36 and dimension 2–8")
    matrices = config.get("matrices")
    if matrices is None:
        matrices = [companion((1, *([0]*(d-2)), p))
                    for p in config["multipliers"]]
    if not 1 <= len(matrices) <= 32 or any(
            len(m) != d or any(len(row) != d or any(type(x) is not int for x in row)
                               for row in m) for m in matrices):
        raise ValueError("provide 1–32 integral square matrices matching the dimension")
    lengths = config["lengths"]
    if not lengths or any(type(n) is not int or not 2 <= n <= 480 for n in lengths):
        raise ValueError("provide cycle lengths in 2–480")
    directions = config.get("directions", [1,-1])
    if not directions or not set(directions) <= {1,-1} or len(set(directions)) != len(directions):
        raise ValueError("directions must be a nonempty subset of [+1,-1]")
    if config.get("seeds") is not None and (
            not config["seeds"] or any(len(s)!=d or any(type(x) is not int for x in s)
                                       for s in config["seeds"])):
        raise ValueError("provide nonempty list of integral dimension-matched seeds")
    if not 0 <= config.get("phase",0) < len(matrices):
        raise ValueError("phase must index the matrix schedule")
    return matrices


def sample(config, matrices, index, steps):
    b, d = config["base"], config["dimension"]
    seed = (config["seeds"][index] if config.get("seeds")
            else random.Random(f'{config["random_seed"]}/{index}').choices(range(b),k=d))
    trace, transient, period = orbit(seed,matrices,b,config.get("phase",0),steps)
    result = dict(seed=seed, transient=transient, joint_period=period, visited=len(trace))
    if period is None:
        return result
    ring = trace[transient:]
    period = next(s for s in range(1,period+1) if period%s==0 and
                  all(x == ring[i%s] for i,x in enumerate(ring)))
    result["digit_period"] = period
    ring = ring[:period]
    matched = period in config["lengths"] and (
        not config.get("require_opposition") or opposition(ring,b))
    result.update(opposition=opposition(ring,b), matched=matched,
                  content=content(ring,b), terminal_cycle=ring)
    if not matched:
        return result
    hit_counts = {str(t):0 for t in config.get("directions",[1,-1])}
    eligible = 0
    for i,d,w,n in directional(ring,b,[period],config.get("directions",[1,-1])):
        eligible += 1
        if prime_screen(n):
            hit_counts[str(d)] += 1
    group = symmetry(ring,b)
    result.update(symmetry=group, palindrome_count=len(palindromes(ring)),
                  reflection=any(s == -1 and u == 1 for s,k,u in group),
                  modular_content_preserved=content(seed,b) == content(ring,b),
                  probable_or_proven_hits=hit_counts,
                  eligible=eligible, bidirectional=min(hit_counts.get("1",0),
                                                       hit_counts.get("-1",0))>0,
                  hit_fraction=sum(hit_counts.values())/max(1,eligible))
    return result


def save(path, payload):
    temporary = path.with_suffix(path.suffix+".part")
    temporary.write_text(json.dumps(payload,sort_keys=True,separators=(",",":"))+"\n")
    temporary.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("configuration",type=Path)
    parser.add_argument("checkpoint",type=Path)
    parser.add_argument("--samples",type=int,default=100)
    parser.add_argument("--steps",type=int,default=480)
    args = parser.parse_args()
    if not 1 <= args.samples <= 10000 or not 1 <= args.steps <= 10000:
        parser.error("computational budgets must be between 1 and 10,000")
    config = json.loads(args.configuration.read_text())
    matrices = validate(config)
    target = min(args.samples,len(config["seeds"])) if config.get("seeds") else args.samples
    signature = hashlib.sha256(json.dumps([1,config,args.steps],sort_keys=True).encode()).hexdigest()
    checkpoint = dict(signature=signature, configuration=config, max_steps=args.steps, rows=[])
    if args.checkpoint.exists():
        checkpoint = json.loads(args.checkpoint.read_text())
        if checkpoint["signature"] != signature:
            parser.error("checkpoint parameters differ")
    for i in range(len(checkpoint["rows"]),target):
        checkpoint["rows"].append(sample(config,matrices,i,args.steps))
        if (i+1)%10==0:
            save(args.checkpoint,checkpoint)
    save(args.checkpoint,checkpoint)
    rows = checkpoint["rows"]
    print("Samples:",len(rows),"Matched:",sum(row.get("matched",False) for row in rows),
          "Attracted:",sum(bool(row["transient"]) for row in rows),
          "Bidirectional:",sum(row.get("bidirectional",False) for row in rows))


if __name__ == "__main__":
    main()
