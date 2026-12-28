"""Reproduce the canonical sequences and certify every surviving prime window."""
import argparse
from collections import Counter
from math import prod
from itertools import combinations
import json
import os
from pathlib import Path
import re
import subprocess

from engine import block, companion, content, directional, identity, matmul, orbit
from engine import opposition, palindromes, prime_screen, symmetry

RESEARCH = Path(__file__).resolve().parents[1]
OBSERVED = {
    "red": "113031491493585389543778774590997079619617525721567332336510",
    "blue": "012776329785893036118967145479098334781325217074992143965631",
    "black": "011235831459437077415617853819099875279651673033695493257291",
}
CLAIMS = {
    "MPP-60-CW": "651011303149149358538954377877459099707961961752572156733233",
    "MPP-60-CCW": "787734598358539419413031101563323376512752571691697079909547",
}
SCHEDULE = (1, 2, 3, 5, 7)


def gp(commands):
    result = subprocess.run([os.environ.get("GP", "gp"), "-fq", "-s", "128M"], input=commands,
                            text=True, capture_output=True, check=True, timeout=180)
    if result.stderr.strip():
        raise RuntimeError(result.stderr)
    return result.stdout.splitlines()


def export(out, value):
    out.write_text(json.dumps(value, separators=(",", ":"), sort_keys=True) + "\n")


def decimal_tree(value):
    return [decimal_tree(x) for x in value] if isinstance(value, list) else str(value)


def reconstruct():
    strands = {}
    for name, text in OBSERVED.items():
        digits = list(map(int, text))
        schedule = (1,) if name == "black" else SCHEDULE
        matrices = tuple(companion((1, p)) for p in schedule)
        errors = [sum((digits[(i+2)%60] - digits[i] -
                       digits[(i+1)%60]*schedule[(i+p)%len(schedule)]) % 10 != 0
                      for i in range(60)) for p in range(len(schedule))]
        assert errors.count(0) == 1
        phase = errors.index(0)
        result, transient, period = orbit(digits[:2], matrices, 10, phase, 60)
        assert result == digits and transient == 0 and period == 60
        assert all(any(digits[i] != digits[(i+k)%60] for i in range(60))
                   for k in range(1,60))
        m = block(matrices, 10, phase)
        power = identity(2)
        for order in range(1, 61):
            power = matmul(m, power, 10)
            if order == 30//len(schedule):
                assert power == ((9,0),(0,9))
            if power == identity(2):
                break
        assert order == 60//len(schedule)
        strands[name] = dict(digits=text, seeds=digits[:2], schedule=schedule,
                             phase=phase, phaseErrors=errors, period=period,
                             matrix=m, blockOrder=order, opposition=opposition(digits, 10),
                             symmetry=symmetry(digits, 10), gcd=content(digits,10),
                             digitSum=sum(digits), palindromes=palindromes(digits))
    relations = {}
    for a, b in combinations(strands, 2):
        x, y = strands[a]["digits"], strands[b]["digits"]
        relations[a+b] = {
            "bestDihedralMatches": max(sum(x[i] == y[(k+sign*i)%60] for i in range(60))
                                       for k in range(60) for sign in (1,-1)),
            "unitDihedralEquivalences": [(sign,k,u) for k in range(60) for sign in (1,-1)
                                        for u in (1,3,7,9)
                                        if all(int(x[i]) == u*int(y[(k+sign*i)%60])%10
                                               for i in range(60))],
        }
    return strands, relations


def run():
    strands, relations = reconstruct()
    source = (RESEARCH.parent / "src/moss/strands.ts").read_text()
    assert dict(re.findall(r'(red|blue|black): "([0-9]{60})"', source)) == OBSERVED
    rows = []
    counts = {}
    for name, strand in strands.items():
        all_rows = list(directional(list(map(int, strand["digits"])), 10, range(2,61)))
        counts[name] = len(all_rows)
        rows.extend((name, start, direction, width, n)
                    for start, direction, width, n in all_rows if prime_screen(n))
    candidates = sorted({r[-1] for r in rows})
    outputs = gp("".join(f"print(primecert({n}));\n" for n in candidates))
    assert len(outputs) == len(candidates)
    certs = dict(zip(map(str,candidates), map(json.loads, outputs)))
    verified = gp("".join(f"print(primecertisvalid({cert}));\n"
                          for cert in certs.values()))
    for n, cert, ok in zip(candidates, certs.values(), verified, strict=True):
        assert ok == "1" and (cert if type(cert) is int else cert[0][0]) == n
    for title, value in CLAIMS.items():
        matching = [r for r in rows if r[0] == "red" and str(r[-1]) == value and r[3] == 60]
        expected = (56, 1) if title.endswith("-CW") else (24, -1)
        assert len(matching) == 1 and matching[0][1:3] == expected
    prime_windows = {name: [[i,d,w,str(n)] for strand,i,d,w,n in rows if name == strand]
                     for name in strands}
    factors = gp("".join(f"print(Str(factor({int(t)})));\n" for t in OBSERVED.values()))
    factor_map = {}
    for key, line in zip(OBSERVED, factors, strict=True):
        pairs = [list(map(int, part.strip().split(",")))
                 for part in line.strip("[]").split(";")]
        assert prod(p**e for p,e in pairs) == int(OBSERVED[key])
        assert gp("".join(f"print(isprime({p}));\n" for p,e in pairs)) == ["1"]*len(pairs)
        factor_map[key] = [[str(p),e] for p,e in pairs]
    export(RESEARCH / "certificates/prime-windows.json",
           {n: decimal_tree(cert) for n, cert in certs.items()})
    export(RESEARCH / "certificates/moss-prime-pair.json",
           {name: {"n": n, "certificate": decimal_tree(certs[n])}
            for name,n in CLAIMS.items()})
    export(RESEARCH / "datasets/canonical.json",
           dict(schema=1, strands=strands, relations=relations, claims=CLAIMS,
                windows=prime_windows, eligibleCounts=counts, factorization=factor_map))
    for name, windows in prime_windows.items():
        print(name, counts[name], len(windows), Counter(d for _,d,w,_ in windows if w==60))
    print("Distinct certified integers:", len(certs), "Factorizations:", factor_map)


if __name__ == "__main__":
    argparse.ArgumentParser(description=__doc__).parse_args()
    run()
