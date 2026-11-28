import { PALETTE, LAYER_COLOR } from "./palette.ts";
import { arcPoints, projectWire } from "./view.ts";
import { MOSS60 } from "./strands.ts";
import type { MossDocument } from "./types.ts";

export function documentToSvg(doc: MossDocument, turn: number): string {
  const parts: string[] = [];
  const stroke = (layer: keyof typeof LAYER_COLOR, width: number, extra = "") =>
    `fill="none" stroke="${LAYER_COLOR[layer]}" stroke-width="${width}" vector-effect="non-scaling-stroke" ${extra}`;

  for (const e of doc.entities) {
    if (!e.visible) continue;
    if (e.type === "circle") {
      const dash = e.dashed ? `stroke-dasharray="5 6"` : "";
      if (e.layer === "black") {
        parts.push(`<circle cx="${e.cx}" cy="${e.cy}" r="${e.r}" ${stroke("guide", 3.2, dash)} />`);
      }
      parts.push(`<circle cx="${e.cx}" cy="${e.cy}" r="${e.r}" ${stroke(e.layer, 1.25, dash)} />`);
    } else if (e.type === "segment") {
      parts.push(`<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" ${stroke(e.layer, e.role === "chord" ? 0.9 : 1.15)} />`);
    } else if (e.type === "polygon") {
      const pts = e.points.map((p) => `${p.x},${p.y}`).join(" ");
      parts.push(`<polygon points="${pts}" ${stroke(e.layer, 1.15)} />`);
    } else if (e.type === "arc") {
      const pts = arcPoints(e.cx, e.cy, e.r, e.a0, e.sweep, 18)
        .map((p) => `${p.x},${p.y}`)
        .join(" ");
      parts.push(`<polyline points="${pts}" ${stroke(e.layer, 1.4)} />`);
    } else if (e.type === "wire") {
      const projected = projectWire(e, turn);
      for (const [a, b] of e.edges) {
        const p = projected[a];
        const q = projected[b];
        if (!p || !q) continue;
        parts.push(`<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" ${stroke(e.layer, 1.15)} />`);
      }
    } else if (e.type === "point") {
      const color = e.isIntersection ? PALETTE.node : LAYER_COLOR[e.layer];
      parts.push(`<circle cx="${e.x}" cy="${e.y}" r="2.4" fill="${color}" stroke="${PALETTE.bg}" stroke-width="0.6" />`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-800 -800 1600 1600" width="1600" height="1600">
  <rect x="-800" y="-800" width="1600" height="1600" fill="${PALETTE.bg}"/>
  <g transform="scale(1,-1)">
    ${parts.join("\n    ")}
  </g>
</svg>`;
}

export function documentToJson(doc: MossDocument): string {
  return JSON.stringify(
    {
      format: "moss60-project",
      version: 1,
      strands: MOSS60,
      document: doc,
    },
    null,
    2,
  );
}

export function pointsToCsv(doc: MossDocument): string {
  const rows = ["id,type,x,y,layer,role,strandIndex,digit,parents"];
  for (const e of doc.entities) {
    if (e.type === "point") {
      rows.push(
        [e.id, "point", e.x, e.y, e.layer, e.role ?? "", e.strandIndex ?? "", e.digitValue ?? "", e.parents.join("|")].join(","),
      );
    } else if (e.type === "circle") {
      rows.push(
        [e.id, "circle", e.cx, e.cy, e.layer, e.role ?? "", e.strandIndex ?? "", e.digitValue ?? "", e.r].join(","),
      );
    }
  }
  return rows.join("\n");
}

export function downloadText(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
