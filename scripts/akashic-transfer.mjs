import { createHash } from "node:crypto";

const words = (value) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu) ?? [];

export function transferData(input) {
  const { signals, check, ruleOut } = input ?? {};
  if (!Array.isArray(signals) || signals.length !== 2) {
    throw new Error("Transfer needs exactly two groups of signal phrases.");
  }

  const seen = new Set();
  const groups = signals.map((group) => {
    if (!Array.isArray(group) || !group.length)
      throw new Error("Each signal group needs a phrase.");
    return group.map((phrase) => {
      const normalized = typeof phrase === "string" ? words(phrase).join(" ") : "";
      if (normalized.length < 2 || seen.has(normalized)) {
        throw new Error("Transfer signal phrases must be non-empty and distinct.");
      }
      seen.add(normalized);
      return normalized;
    });
  });
  if (
    typeof check !== "string" ||
    !check.trim() ||
    typeof ruleOut !== "string" ||
    !ruleOut.trim()
  ) {
    throw new Error("Transfer needs a check and an observation that would rule it out.");
  }
  return { signals: groups, check: check.trim(), ruleOut: ruleOut.trim() };
}

function occurrences(query, phrases) {
  return phrases.flatMap((phrase) => {
    const parts = phrase.split(" ");
    const matches = [];
    for (let start = 0; start + parts.length <= query.length; start++) {
      if (parts.every((word, index) => word === query[start + index])) {
        matches.push({ phrase, start, end: start + parts.length });
      }
    }
    return matches;
  });
}

export function matchTransfer(transfer, query) {
  if (!transfer) return null;
  const tokens = words(query);
  const [left, right] = transfer.signals.map((group) => occurrences(tokens, group));
  let best;
  for (const a of left) {
    for (const b of right) {
      if (a.end > b.start && b.end > a.start) continue;
      const covered = a.end - a.start + b.end - b.start;
      if (!best || covered > best.covered) best = { phrases: [a.phrase, b.phrase], covered };
    }
  }
  if (!best) return null;

  const matches = transfer.signals.map(
    (group) =>
      "analogy" +
      createHash("sha256")
        .update(JSON.stringify([[...group].sort(), transfer.check, transfer.ruleOut]))
        .digest("hex")
        .slice(0, 16),
  );
  return {
    kind: "analogy",
    matches,
    phrases: best.phrases,
    baseline: 1 + best.covered / tokens.length,
    suggestion: { check: transfer.check, ruleOut: transfer.ruleOut },
  };
}
