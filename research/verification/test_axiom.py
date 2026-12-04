"""Ground-truth, edge conditions, and export invariants."""
from itertools import product
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"experiments"))
from canonical import OBSERVED, reconstruct
from engine import block, companion, content, directional, identity, matmul, orbit
from engine import opposition, prime_screen
from search import sample, validate


class AxiomTests(unittest.TestCase):
    def test_canonical(self):
        strands, relations = reconstruct()
        self.assertEqual([strands[k]["seeds"] for k in OBSERVED],[[1,1],[0,1],[0,1]])
        self.assertEqual([strands[k]["phase"] for k in OBSERVED],[1,1,0])
        self.assertEqual([len(strands[k]["symmetry"]) for k in OBSERVED],[2,4,4])
        self.assertEqual([r["bestDihedralMatches"] for r in relations.values()],[18,18,20])

    def test_phase_matrix_and_counterexample(self):
        schedule = [companion((1,p)) for p in (2,3,5,7,1)]
        for base, target in ((10,((9,0),(0,9))),(3,((1,1),(1,2)))):
            mx = block(schedule,base)
            power = identity(2)
            for _ in range(6):
                power = matmul(mx,power,base)
            self.assertEqual(power,target)
        for seed in product(range(10),repeat=2):
            trace, transient, period = orbit(seed,schedule,10)
            self.assertEqual(transient,0)
            self.assertIn(period,(5,10,60))
            self.assertTrue(opposition((trace*(60//period)),10))

    def test_invariants_across_bases(self):
        for b in range(2,13):
            for a,x,p in product(range(b),repeat=3):
                y = (a+p*x)%b
                self.assertEqual((y-p*x)%b,a)
                self.assertEqual(content((a,x),b),content((x,y),b))
                self.assertEqual((-a-p*x)%b,(-y)%b)

    def test_direction_and_leading_zeros(self):
        rows = dict(((i,d,w),n) for i,d,w,n in directional([0,1,7],10,[2,3]))
        self.assertEqual(rows[(1,1,3)],170)
        self.assertEqual(rows[(1,-1,3)],107)
        self.assertEqual(rows[(2,-1,3)],710)
        self.assertEqual(len(rows),8)

    def test_prime_screen_exact_integer_cases(self):
        for n in (0,1,4, 561,341550071728321,2**64+1):
            self.assertFalse(prime_screen(n),n)
        for n in (2,3,97,2**61-1,2**127-1):
            self.assertTrue(prime_screen(n),n)

    def test_full_corpus_coverage(self):
        data = json.loads((ROOT/"datasets/canonical.json").read_text())
        for name, expected in (("red",271),("blue",285),("black",232)):
            digits = list(map(int,OBSERVED[name]))
            rows = list(directional(digits,10,range(2,61)))
            self.assertEqual(len(rows),6608)
            hits = {(i,d,w,str(n)) for i,d,w,n in rows if prime_screen(n)}
            self.assertEqual(len(hits),expected)
            self.assertEqual(hits,{tuple(row) for row in data["windows"][name]})

    def test_noninvertible_and_deterministic_budget(self):
        conf = json.loads((ROOT/"experiments/noninvertible.json").read_text())
        matrices = validate(conf)
        self.assertEqual(orbit((1,1),matrices,10,steps=1),([1],None,None))
        self.assertEqual(orbit((1,1),matrices,10)[1:],(2,4))
        self.assertEqual(sample(conf,matrices,3,480),sample(conf,matrices,3,480))

    def test_control_comparison(self):
        data = json.loads((ROOT/"datasets/controls.json").read_text())
        self.assertEqual(data["observed"],[2,1])
        for model in data["models"].values():
            self.assertEqual(len(model["rows"]),999)
            self.assertEqual(model["exceed"],[sum(row[i]>=n for row in model["rows"])
                                              for i,n in enumerate(data["observed"])])


if __name__ == "__main__":
    unittest.main()
