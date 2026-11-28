import { jacobi } from "./projection.ts";

export interface GraphNode {
  id: string;
  x: number;
  y: number;
  layer: string;
  role: string;
}

export interface GraphEdge {
  a: number;
  b: number;
  kind: string;
  weight: number;
}

export interface GraphReport {
  nodes: number;
  edges: number;
  components: number;
  degrees: number[];
  maxDegree: number;
  cycles: number[][];
  eigenvalues: number[];
  adjacency: number[][] | null;
  laplacian: number[][] | null;
  crossings: Record<string, number>;
  note: string;
}

function keyOf(a: string, b: string): string {
  const left = a === "black" ? "BLACK" : a.toUpperCase();
  const right = b === "black" ? "BLACK" : b.toUpperCase();
  return [left, right].sort().join("–");
}

export function analyzeGraph(nodes: GraphNode[], edges: GraphEdge[]): GraphReport {
  const n = nodes.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    let v = x;
    while (parent[v] !== v) v = parent[v];
    let c = x;
    while (parent[c] !== v) {
      const next = parent[c];
      parent[c] = v;
      c = next;
    }
    return v;
  };
  const degrees = new Array(n).fill(0);
  const adj: number[][] = Array.from({ length: n }, () => []);
  const crossings: Record<string, number> = {};
  for (const edge of edges) {
    parent[find(edge.a)] = find(edge.b);
    degrees[edge.a] += 1;
    degrees[edge.b] += 1;
    adj[edge.a].push(edge.b);
    adj[edge.b].push(edge.a);
    const kind = keyOf(nodes[edge.a]?.layer ?? "?", nodes[edge.b]?.layer ?? "?");
    crossings[kind] = (crossings[kind] ?? 0) + 1;
  }
  const components = new Set(parent.map((_, i) => find(i))).size;
  const cycles = boundedCycles(adj, 5, 12);
  let adjacency: number[][] | null = null;
  let laplacian: number[][] | null = null;
  let eigenvalues: number[] = [];
  let note = "Eigenvalues omitted above 28 vertices.";
  if (n > 0 && n <= 28) {
    adjacency = Array.from({ length: n }, () => new Array(n).fill(0));
    laplacian = Array.from({ length: n }, () => new Array(n).fill(0));
    for (const edge of edges) {
      adjacency[edge.a][edge.b] = 1;
      adjacency[edge.b][edge.a] = 1;
      laplacian[edge.a][edge.a] += 1;
      laplacian[edge.b][edge.b] += 1;
      laplacian[edge.a][edge.b] -= 1;
      laplacian[edge.b][edge.a] -= 1;
    }
    eigenvalues = jacobi(laplacian).values.sort((a, b) => a - b);
    note = "Laplacian eigenvalues of the bounded construction graph.";
  }
  return {
    nodes: n,
    edges: edges.length,
    components,
    degrees,
    maxDegree: degrees.reduce((m, d) => Math.max(m, d), 0),
    cycles,
    eigenvalues,
    adjacency,
    laplacian,
    crossings,
    note,
  };
}

function boundedCycles(adj: number[][], maxLen: number, cap: number): number[][] {
  const found: number[][] = [];
  const n = adj.length;
  const limit = Math.min(n, 40);
  for (let start = 0; start < limit && found.length < cap; start++) {
    const stack: number[] = [start];
    const walk = (node: number) => {
      if (found.length >= cap) return;
      for (const next of adj[node] ?? []) {
        if (next === start && stack.length >= 3) {
          const cycle = stack.slice().sort((a, b) => a - b);
          const id = cycle.join(",");
          if (!found.some((c) => c.join(",") === id)) found.push(cycle);
          continue;
        }
        if (next < start || stack.includes(next) || stack.length >= maxLen) continue;
        stack.push(next);
        walk(next);
        stack.pop();
      }
    };
    walk(start);
  }
  return found;
}

export function proximityEdges(nodes: GraphNode[], maxDistance: number): GraphEdge[] {
  const edges: GraphEdge[] = [];
  const cell = Math.max(maxDistance, 1e-6);
  const buckets = new Map<string, number[]>();
  const key = (ix: number, iy: number) => `${ix},${iy}`;
  nodes.forEach((node, index) => {
    const k = key(Math.floor(node.x / cell), Math.floor(node.y / cell));
    const bucket = buckets.get(k);
    if (bucket) bucket.push(index);
    else buckets.set(k, [index]);
  });
  nodes.forEach((node, index) => {
    const ix = Math.floor(node.x / cell);
    const iy = Math.floor(node.y / cell);
    for (let dx = 0; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (dx === 0 && dy < 0) continue;
        const bucket = buckets.get(key(ix + dx, iy + dy));
        if (!bucket) continue;
        for (const other of bucket) {
          if (other <= index) continue;
          const mate = nodes[other];
          if (!mate) continue;
          const d = Math.hypot(node.x - mate.x, node.y - mate.y);
          if (d <= maxDistance && d > 1e-9) {
            edges.push({ a: index, b: other, kind: "proximity", weight: d });
          }
        }
      }
    }
  });
  return edges;
}

export function shortestPath(adj: number[][], start: number, goal: number): number[] | null {
  const n = adj.length;
  const prev = new Array(n).fill(-1);
  const seen = new Array(n).fill(false);
  const queue = [start];
  seen[start] = true;
  for (let q = 0; q < queue.length; q++) {
    const node = queue[q]!;
    if (node === goal) break;
    for (const next of adj[node] ?? []) {
      if (seen[next]) continue;
      seen[next] = true;
      prev[next] = node;
      queue.push(next);
    }
  }
  if (!seen[goal]) return null;
  const path = [goal];
  let cursor = goal;
  while (cursor !== start) {
    cursor = prev[cursor];
    if (cursor < 0) return null;
    path.push(cursor);
  }
  return path.reverse();
}
