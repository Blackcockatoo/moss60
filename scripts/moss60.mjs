import { parseArgs } from "node:util";
import { recordUsage, runRecordCommand } from "./akashic-record.mjs";
import { coefficientsCsv } from "../src/core/exchange.ts";
import { N } from "../src/core/sequences.ts";
import { evaluateAt, IDENTITY_TIME, MIX_OPS, UNIT_WEIGHTS } from "../src/core/synthesis.ts";
import { registerIntersections } from "../src/moss/document.ts";
import { documentToJson, documentToSvg } from "../src/moss/export.ts";
import { runIntegrity } from "../src/moss/integrity.ts";
import { applyMapping, DEFAULT_MAP } from "../src/moss/mapping.ts";
import { buildPreset, PRESETS } from "../src/moss/presets.ts";

const usage = `MOSS60 command-line tools

  check
  presets
  geometry <preset> [--format json|svg] [--intersections]
  coefficients
  trace [--samples 60..4096] [--mix <operation>] [--isolation all|odd|even|real|imag]

Akashic Record
${recordUsage}

Mix operations: ${MIX_OPS.join(", ")}
`;

function parse(argv, options = {}) {
  return parseArgs({ args: argv, options, allowPositionals: true });
}

function run([command = "help", ...args]) {
  switch (command) {
    case "help":
    case "--help":
    case "-h":
      requireNoPositionals(parse(args).positionals);
      return usage;
    case "check": {
      requireNoPositionals(parse(args).positionals);
      const checks = runIntegrity().filter((check) => check.id !== "access");
      const pass = checks.every((check) => check.pass);
      if (!pass) process.exitCode = 1;
      return JSON.stringify({ pass, checks }, null, 2);
    }
    case "presets":
      requireNoPositionals(parse(args).positionals);
      return JSON.stringify(PRESETS, null, 2);
    case "geometry": {
      const { positionals, values } = parse(args, {
        format: { type: "string", default: "json" },
        intersections: { type: "boolean" },
      });
      const [preset] = positionals;
      if (positionals.length !== 1 || !PRESETS.some(({ id }) => id === preset)) {
        throw new Error("Expected one geometry preset. Use 'presets' to list IDs.");
      }
      if (values.format !== "json" && values.format !== "svg") {
        throw new Error("Geometry format must be json or svg.");
      }

      let doc = buildPreset(preset);
      if (preset === "moss") doc = applyMapping(doc, DEFAULT_MAP);
      if (values.intersections) doc = registerIntersections(doc);
      return values.format === "svg" ? documentToSvg(doc, 0) : documentToJson(doc);
    }
    case "coefficients":
      requireNoPositionals(parse(args).positionals);
      return coefficientsCsv();
    case "trace": {
      const { positionals, values } = parse(args, {
        samples: { type: "string", default: "360" },
        mix: { type: "string", default: "R+B+K" },
        isolation: { type: "string", default: "all" },
      });
      requireNoPositionals(positionals);
      const count = Number(values.samples);
      if (!/^\d+$/.test(values.samples) || count < N || count > 4096) {
        throw new Error(`Samples must be an integer from ${N} to 4096.`);
      }
      if (!MIX_OPS.includes(values.mix)) {
        throw new Error(`Unknown mix operation: ${values.mix}. Use '--help' to list operations.`);
      }
      if (!["all", "odd", "even", "real", "imag"].includes(values.isolation)) {
        throw new Error("Isolation must be all, odd, even, real or imag.");
      }

      const { mix, isolation } = values;
      const samples = Array.from({ length: count }, (_, index) => {
        const phase = index / count;
        const radians = phase * 2 * Math.PI;
        return { phase, ...evaluateAt(radians, mix, UNIT_WEIGHTS, IDENTITY_TIME, isolation, {}) };
      });
      return JSON.stringify({ format: "moss60-trace", version: 1, mix, isolation, samples });
    }
    default: {
      const result = runRecordCommand(command, args);
      if (result !== undefined) return result;
      throw new Error(`Unknown command: ${command}. Use '--help' for usage.`);
    }
  }
}

function requireNoPositionals(positionals) {
  if (positionals.length > 0) throw new Error(`Unexpected argument: ${positionals[0]}.`);
}

try {
  process.stdout.write(`${run(process.argv.slice(2))}\n`);
} catch (error) {
  process.stderr.write(`moss60: ${error.message}\n`);
  process.exitCode = 2;
}
