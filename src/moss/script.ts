import { Builder, emptyDoc, registerIntersections } from "./document.ts";
import { DIGITS, MOSS60, type StrandId } from "./strands.ts";
import { collectRings, orderNodes } from "./lattice.ts";
import { buildPreset } from "./presets.ts";
import { recurse } from "./ops.ts";
import type { IndexMode, LayerId, MossDocument } from "./types.ts";

export const SAMPLE_SCRIPT = `PROJECT "MOSS60 Genesis"
STRAND RED60
STRAND BLUE60
STRAND BLACK60
ORIGIN 0 0
UNIT 100
GUIDE radius=UNIT
LATTICE rings=4 exclude=origin index=opposite-pairs assign=RED60
CIRCLES radius=UNIT layer=red
CHORDS strand=BLUE60 layer=blue dest=index+digit
RADII strand=BLACK60 layer=black
INTERSECT
ANALYSE
`;

export interface ScriptError {
  line: number;
  message: string;
}

export interface Stmt {
  line: number;
  command: string;
  args: string[];
  kv: Record<string, string>;
  raw: string;
}

const COMMANDS = [
  "PROJECT",
  "STRAND",
  "ORIGIN",
  "UNIT",
  "GUIDE",
  "LATTICE",
  "CIRCLES",
  "CHORDS",
  "RADII",
  "INTERSECT",
  "PRESET",
  "ANALYSE",
  "ANALYZE",
  "RECURSE",
  "CONNECT",
];

export function parseScript(source: string): { statements: Stmt[]; errors: ScriptError[] } {
  const statements: Stmt[] = [];
  const errors: ScriptError[] = [];
  const lines = source.split(/\r?\n/);
  lines.forEach((rawLine, idx) => {
    const line = idx + 1;
    const cut = rawLine.replace(/\/\/.*$/, "").replace(/#.*$/, "").trim();
    if (!cut) return;
    const tokens = tokenize(cut);
    if (tokens.length === 0) return;
    const command = tokens[0]!.toUpperCase();
    if (!COMMANDS.includes(command)) {
      errors.push({ line, message: `Unknown command ${tokens[0]}` });
      return;
    }
    const args: string[] = [];
    const kv: Record<string, string> = {};
    for (const token of tokens.slice(1)) {
      const eq = token.indexOf("=");
      if (eq > 0) kv[token.slice(0, eq).toLowerCase()] = token.slice(eq + 1);
      else args.push(token);
    }
    statements.push({ line, command, args, kv, raw: cut });
  });
  return { statements, errors };
}

function tokenize(line: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|[^\s]+/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(line))) out.push(match[1] ?? match[0]!);
  return out;
}

function asNumber(token: string | undefined, unit: number): number | null {
  if (!token) return null;
  if (token === "UNIT") return unit;
  if (token === "half") return unit / 2;
  const mul = /^UNIT\*([0-9.]+)$/.exec(token);
  if (mul) return unit * Number(mul[1]);
  const div = /^UNIT\/([0-9.]+)$/.exec(token);
  if (div) return unit / Number(div[1]);
  const n = Number(token);
  return Number.isFinite(n) ? n : null;
}

function layerOf(token: string | undefined): LayerId {
  if (token === "red" || token === "blue" || token === "black" || token === "guide" || token === "neutral") return token;
  return "neutral";
}

function strandOf(token: string | undefined): StrandId | null {
  const t = token?.toUpperCase();
  if (t === "RED60" || t === "RED") return "red";
  if (t === "BLUE60" || t === "BLUE") return "blue";
  if (t === "BLACK60" || t === "BLACK") return "black";
  return null;
}

export interface RunLimits {
  maxEntities: number;
  maxDepth: number;
}

export interface RunResult {
  doc: MossDocument;
  log: string[];
  errors: ScriptError[];
  halted: boolean;
}

export function executeStatements(statements: Stmt[], limits: RunLimits = { maxEntities: 5000, maxDepth: 6 }): RunResult {
  const log: string[] = [];
  const errors: ScriptError[] = [];
  let doc = emptyDoc("Script", 100);
  let b = new Builder(doc);
  let lattice: { x: number; y: number; index: number; q: number; r: number }[] = [];
  let halted = false;

  const refresh = () => {
    doc = b.doc;
  };

  for (const stmt of statements) {
    if (b.doc.entities.length > limits.maxEntities) {
      halted = true;
      errors.push({ line: stmt.line, message: `Stopped: entity limit ${limits.maxEntities}` });
      break;
    }
    try {
      if (stmt.command === "PROJECT") {
        b.doc.name = stmt.args[0] || stmt.kv.name || "Script";
        log.push(`Project “${b.doc.name}”`);
      } else if (stmt.command === "STRAND") {
        const id = strandOf(stmt.args[0]);
        if (!id) errors.push({ line: stmt.line, message: "Expected RED60, BLUE60 or BLACK60" });
        else log.push(`${id.toUpperCase()}60 locked · ${MOSS60[id].length} digits`);
      } else if (stmt.command === "UNIT") {
        const n = asNumber(stmt.args[0] ?? stmt.kv.value, b.doc.unit);
        if (n == null || n <= 0) errors.push({ line: stmt.line, message: "UNIT needs a positive number" });
        else {
          b.doc.unit = n;
          log.push(`Unit ${n}`);
        }
      } else if (stmt.command === "ORIGIN") {
        const x = asNumber(stmt.args[0]?.replace("(", ""), b.doc.unit) ?? 0;
        const y = asNumber(stmt.args[1]?.replace(")", "").replace(",", ""), b.doc.unit) ?? 0;
        b.step("origin", "Origin");
        b.point(x, y, { layer: "guide", role: "origin", source: "script" });
        log.push(`Origin (${x}, ${y})`);
      } else if (stmt.command === "GUIDE") {
        const r = asNumber(stmt.kv.radius ?? stmt.args[0], b.doc.unit) ?? b.doc.unit;
        b.step("guide", "Guide circle");
        b.circle(0, 0, r, { layer: "guide", role: "guide", dashed: true, source: "script" });
        log.push(`Guide radius ${r}`);
      } else if (stmt.command === "LATTICE") {
        const rings = Number(stmt.kv.rings ?? 4);
        const exclude = (stmt.kv.exclude ?? "origin") === "origin" || stmt.args.includes("exclude=origin");
        const index = (stmt.kv.index ?? "opposite-pairs") as IndexMode;
        const from = exclude ? 1 : 0;
        const nodes = orderNodes(collectRings(from, rings, b.doc.unit), index);
        b.doc.indexMode = index;
        b.step("lattice", `Lattice · ${nodes.length} seats`, index);
        lattice = nodes.map((n, i) => {
          b.point(n.x, n.y, {
            layer: "red",
            role: "center",
            source: "script",
            axialQ: n.q,
            axialR: n.r,
            latticeIndex: i,
          });
          return { x: n.x, y: n.y, index: i, q: n.q, r: n.r };
        });
        log.push(`Lattice ${lattice.length} nodes · ${index}`);
      } else if (stmt.command === "CIRCLES") {
        if (lattice.length === 0) errors.push({ line: stmt.line, message: "CIRCLES needs a LATTICE" });
        else {
          const r = asNumber(stmt.kv.radius ?? "UNIT", b.doc.unit) ?? b.doc.unit;
          const layer = layerOf(stmt.kv.layer);
          b.step("circles", "Circles on the lattice");
          for (const n of lattice) {
            b.circle(n.x, n.y, r, {
              layer,
              role: "lattice",
              source: "script",
              axialQ: n.q,
              axialR: n.r,
              latticeIndex: n.index,
              strand: "red",
              strandIndex: n.index,
              digitValue: DIGITS.red[n.index] ?? 0,
            });
          }
          log.push(`${lattice.length} circles · r=${r}`);
        }
      } else if (stmt.command === "CHORDS") {
        const strand = strandOf(stmt.kv.strand) ?? "blue";
        const layer = layerOf(stmt.kv.layer ?? "blue");
        const digits = DIGITS[strand];
        b.step("map-blue", `${strand.toUpperCase()}60 chords`);
        let count = 0;
        for (const n of lattice) {
          const digit = digits[n.index] ?? 0;
          if (digit === 0) continue;
          const dest = lattice[(n.index + digit) % lattice.length];
          if (!dest || dest.index === n.index) continue;
          b.segment(n.x, n.y, dest.x, dest.y, {
            layer,
            role: "chord",
            source: "script",
            strand,
            strandIndex: n.index,
            digitValue: digit,
          });
          count += 1;
        }
        log.push(`${count} chords from ${strand.toUpperCase()}60`);
      } else if (stmt.command === "RADII") {
        const strand = strandOf(stmt.kv.strand) ?? "black";
        const layer = layerOf(stmt.kv.layer ?? "black");
        const digits = DIGITS[strand];
        b.step("map-black", `${strand.toUpperCase()}60 radii`);
        for (const n of lattice) {
          const digit = digits[n.index] ?? 0;
          const r = digit === 0 ? b.doc.unit * 0.05 : (b.doc.unit * digit) / 10;
          b.circle(n.x, n.y, r, {
            layer,
            role: "digit-radius",
            source: "script",
            strand,
            strandIndex: n.index,
            digitValue: digit,
          });
        }
        log.push(`Radii from ${strand.toUpperCase()}60`);
      } else if (stmt.command === "INTERSECT") {
        refresh();
        doc = registerIntersections(doc);
        b = new Builder(doc);
        const nodes = doc.entities.filter((e) => e.isIntersection).length;
        log.push(`Registered ${nodes} intersection nodes`);
      } else if (stmt.command === "PRESET") {
        const id = (stmt.args[0] ?? "seed").toLowerCase();
        doc = buildPreset(id, b.doc.unit);
        doc.entities = doc.entities.map((e) => ({ ...e, source: e.source === "preset" ? "script" : e.source }));
        b = new Builder(doc);
        lattice = [];
        log.push(`Preset ${id}`);
      } else if (stmt.command === "ANALYSE" || stmt.command === "ANALYZE") {
        refresh();
        const circles = doc.entities.filter((e) => e.type === "circle").length;
        const segs = doc.entities.filter((e) => e.type === "segment").length;
        const pts = doc.entities.filter((e) => e.type === "point").length;
        log.push(`Analyse · ${pts} points · ${circles} circles · ${segs} segments · ${doc.entities.length} entities`);
      } else if (stmt.command === "RECURSE") {
        refresh();
        const depth = Math.min(limits.maxDepth, Number(stmt.kv.depth ?? stmt.args[0] ?? 2));
        const max = Math.min(limits.maxEntities, Number(stmt.kv.max ?? limits.maxEntities));
        const result = recurse(doc, depth, max);
        doc = result.doc;
        b = new Builder(doc);
        halted = result.halted || halted;
        log.push(result.halted ? `Recurse halted at the entity budget` : `Recurse depth ${depth}`);
      } else if (stmt.command === "CONNECT") {
        refresh();
        const centers = doc.entities.filter((e) => e.type === "point" && (e.role === "fruit-center" || e.role === "center"));
        const use = centers.length >= 2 && centers.length <= 16 ? centers : [];
        b.step("connect", "Connections");
        if (use.length === 0) errors.push({ line: stmt.line, message: "CONNECT needs 2–16 centre points" });
        for (let i = 0; i < use.length; i++) {
          for (let j = i + 1; j < use.length; j++) {
            const a = use[i];
            const c = use[j];
            if (a?.type !== "point" || c?.type !== "point") continue;
            b.segment(a.x, a.y, c.x, c.y, { layer: "blue", role: "connection", source: "script", parents: [a.id, c.id] });
          }
        }
        log.push(`Connected ${use.length} centres`);
      }
    } catch (err) {
      errors.push({ line: stmt.line, message: err instanceof Error ? err.message : "Failed" });
    }
  }
  refresh();
  return { doc, log, errors, halted };
}

export function highlightParts(line: string): { text: string; kind: "cmt" | "cmd" | "key" | "num" | "str" | "plain" }[] {
  if (/^\s*(#|\/\/)/.test(line) || /^\s*$/.test(line)) return [{ text: line, kind: "cmt" }];
  const parts: { text: string; kind: "cmt" | "cmd" | "key" | "num" | "str" | "plain" }[] = [];
  const tokens = line.split(/(\s+)/);
  let first = true;
  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      parts.push({ text: token, kind: "plain" });
      continue;
    }
    if (first) {
      parts.push({ text: token, kind: "cmd" });
      first = false;
      continue;
    }
    if (token.startsWith('"')) parts.push({ text: token, kind: "str" });
    else if (token.includes("=")) parts.push({ text: token, kind: "key" });
    else if (/^-?[0-9.]+$/.test(token) || token === "UNIT") parts.push({ text: token, kind: "num" });
    else parts.push({ text: token, kind: "plain" });
  }
  return parts;
}
