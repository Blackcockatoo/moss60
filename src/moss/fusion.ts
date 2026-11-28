import { DIGITS, digitalRoot, type StrandId } from "./strands.ts";

export type FusionOp = "sum" | "diff" | "product" | "xor" | "root" | "complement" | "phase";

export interface FusionResult {
  op: FusionOp;
  label: string;
  values: number[];
}

const LABELS: Record<FusionOp, string> = {
  sum: "R + B + K",
  diff: "R − B",
  product: "R × B × K",
  xor: "R XOR B XOR K",
  root: "digital root of R+B+K",
  complement: "complement of RED60",
  phase: "RED60 against BLUE60 rotated",
};

export function fuse(op: FusionOp, phase = 0): FusionResult {
  const r = DIGITS.red;
  const b = DIGITS.blue;
  const k = DIGITS.black;
  const values = Array.from({ length: 60 }, (_, i) => {
    const bi = (i + phase) % 60;
    const rv = r[i] ?? 0;
    const bv = b[bi] ?? 0;
    const kv = k[i] ?? 0;
    if (op === "sum") return rv + bv + kv;
    if (op === "diff") return rv - bv;
    if (op === "product") return rv * bv * kv;
    if (op === "xor") return rv ^ bv ^ kv;
    if (op === "root") return digitalRoot([rv + bv + kv]);
    if (op === "phase") return rv === bv ? 1 : 0;
    return rv === 0 ? 0 : 10 - rv;
  });
  return { op, label: LABELS[op], values };
}

export function fusionOps(): FusionOp[] {
  return ["sum", "diff", "product", "xor", "root", "complement", "phase"];
}

export function strandLabel(id: StrandId): string {
  if (id === "red") return "RED60";
  if (id === "blue") return "BLUE60";
  return "BLACK60";
}
