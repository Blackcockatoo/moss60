import { readFileSync } from "node:fs";
const { prompt } = JSON.parse(readFileSync(0, "utf8"));
const vocabulary = (value) => new Set(value.toLowerCase().match(/[a-z]{4,}/g) ?? []);
const evidence = [
  ...vocabulary(
    prompt
      .split("\n")
      .filter((line) => line.startsWith("Symptom:") || line.startsWith("Evidence:"))
      .join(" "),
  ),
];
const prior = vocabulary(
  prompt
    .split("\n")
    .find(
      (line) =>
        line.startsWith("Possible prior case") || line.startsWith("Possible diagnostic analogy"),
    ) ?? "",
);
const options = [...prompt.matchAll(/^([ABC])\. (.+)$/gm)].map(([, choice, description]) => {
  const terms = vocabulary(description);
  return {
    choice,
    score:
      evidence.filter((term) => terms.has(term)).length +
      [...prior].filter((term) => terms.has(term)).length,
  };
});
options.sort((a, b) => b.score - a.score);
process.stdout.write(JSON.stringify({ choice: options[0].choice }));
