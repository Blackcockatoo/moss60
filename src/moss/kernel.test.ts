import assert from "node:assert/strict";
import { test } from "node:test";
import { fibonacciSquares, spiralArc } from "./presets.ts";
import { runIntegrity } from "./integrity.ts";
import { collectRings, countThroughRing, orderNodes } from "./lattice.ts";

test("hex rings match 1+3n(n+1)", () => {
  assert.equal(countThroughRing(0), 1);
  assert.equal(countThroughRing(1), 7);
  assert.equal(countThroughRing(2), 19);
  assert.equal(countThroughRing(4), 61);
  assert.equal(collectRings(0, 4, 10).length, 61);
  assert.equal(collectRings(1, 4, 10).length, 60);
  const ring3 = collectRings(3, 3, 1);
  assert.equal(ring3.length, 18);
  assert.equal(new Set(ring3.map((n) => `${n.q},${n.r}`)).size, 18);
});

test("opposite indexing is diametric and complete", () => {
  const nodes = orderNodes(collectRings(1, 4, 80), "opposite-pairs");
  assert.equal(nodes.length, 60);
  for (let i = 0; i < 30; i++) {
    const a = nodes[i]!;
    const b = nodes[i + 30]!;
    assert.ok(Math.abs(a.x + b.x) < 1e-6, `x ${i}`);
    assert.ok(Math.abs(a.y + b.y) < 1e-6, `y ${i}`);
    assert.equal(a.q + b.q, 0);
    assert.equal(a.r + b.r, 0);
  }
});

test("golden spiral arcs meet", () => {
  const squares = fibonacciSquares(8, 1);
  const endOf = (sq: (typeof squares)[number]) => {
    const arc = spiralArc(sq);
    const a = arc.a0 + arc.sweep;
    return { x: arc.cx + sq.s * Math.cos(a), y: arc.cy + sq.s * Math.sin(a) };
  };
  const startOf = (sq: (typeof squares)[number]) => {
    const arc = spiralArc(sq);
    return { x: arc.cx + sq.s * Math.cos(arc.a0), y: arc.cy + sq.s * Math.sin(arc.a0) };
  };
  for (let i = 0; i < squares.length - 1; i++) {
    const end = endOf(squares[i]!);
    const start = startOf(squares[i + 1]!);
    assert.ok(Math.hypot(end.x - start.x, end.y - start.y) < 1e-6, `join ${i}`);
  }
});

test("integrity checklist", () => {
  const checks = runIntegrity();
  const failed = checks.filter((c) => !c.pass);
  assert.deepEqual(
    failed.map((c) => `${c.id}: ${c.detail}`),
    [],
  );
  assert.equal(checks.length, 37);
});
