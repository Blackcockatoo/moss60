"""Exhaust the two schedules' seed pairs for bases 2–16."""
from collections import Counter
from itertools import product

from canonical import RESEARCH, export
from engine import block, companion, identity, matmul, orbit


def main():
    rows = []
    for b in range(2,17):
        for name, schedule in (("mixed",(2,3,5,7,1)),("constant",(1,))):
            matrices = [companion((1,p)) for p in schedule]
            m = block(matrices,b)
            half = identity(2)
            for _ in range(30//len(schedule)):
                half = matmul(m,half,b)
            periods = Counter()
            for seed in product(range(b),repeat=2):
                _, transient, period = orbit(seed,matrices,b,steps=len(schedule)*b*b)
                assert transient == 0 and period is not None
                periods[period] += 1
            rows.append(dict(base=b,schedule=name,transfer=m,half=half,
                             universal_opposition=half==((b-1,0),(0,b-1)),
                             phase_state_periods=periods))
    export(RESEARCH/"datasets/base-survey.json",rows)
    print("Universal 30-step opposition:",
          [(row["base"],row["schedule"]) for row in rows if row["universal_opposition"]])


if __name__ == "__main__":
    main()
