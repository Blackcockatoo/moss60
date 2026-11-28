import { create } from "zustand";
import { cloneDoc, emptyDoc, registerIntersections, type IntersectFilter } from "./document.ts";
import { documentToJson } from "./export.ts";
import { fuse, type FusionOp } from "./fusion.ts";
import { applyMapping, DEFAULT_MAP, latticeCircles, reindex } from "./mapping.ts";
import {
  addBisector,
  addCircumcircle,
  addHull,
  addMidpoint,
  connectAll,
  duplicateSelection,
  eraseIds,
  invertSelection,
  reflectSelection,
  rotateSelection,
  scaleSelection,
  toggleLock,
  transformSelected,
  recurse,
} from "./ops.ts";
import { buildPreset } from "./presets.ts";
import { executeStatements, parseScript, SAMPLE_SCRIPT, type ScriptError, type Stmt } from "./script.ts";
import type { Entity, LayerId, MapConfig, MossDocument, ToolId, ViewState } from "./types.ts";
import { Builder } from "./document.ts";

const STORAGE_KEY = "moss60.genesis.v1";

export type PanelId = "strand" | "map" | "math" | "script" | "inspect" | "check" | "lab";

interface MossState {
  doc: MossDocument;
  view: ViewState;
  viewEpoch: number;
  tool: ToolId;
  selection: string[];
  showDigits: boolean;
  showCenters: boolean;
  showGrid: boolean;
  layers: Record<LayerId, boolean>;
  mapConfig: MapConfig;
  playback: number | null;
  panel: PanelId;
  panelOpen: boolean;
  scriptText: string;
  scriptLog: string[];
  scriptErrors: ScriptError[];
  scriptPc: number;
  snap: boolean;
  precision: boolean;
  highlight: number | null;
  past: MossDocument[];
  future: MossDocument[];
  status: string;
  gesture: MossDocument | null;
  commit: (recipe: (doc: MossDocument) => MossDocument, status?: string) => void;
  loadPreset: (id: string) => void;
  undo: () => void;
  redo: () => void;
  setTool: (tool: ToolId) => void;
  setView: (patch: Partial<ViewState>) => void;
  select: (ids: string[], additive?: boolean) => void;
  setHighlight: (index: number | null) => void;
  setPanel: (panel: PanelId) => void;
  setPanelOpen: (open: boolean) => void;
  setShow: (patch: Partial<Pick<MossState, "showDigits" | "showCenters" | "showGrid" | "snap" | "precision">>) => void;
  toggleLayer: (layer: LayerId) => void;
  setPlayback: (step: number | null) => void;
  setMap: (patch: Partial<MapConfig>, record?: boolean) => void;
  setIndexMode: (mode: MossDocument["indexMode"]) => void;
  addPoint: (x: number, y: number) => void;
  addCircle: (cx: number, cy: number, r: number) => void;
  addSegment: (x1: number, y1: number, x2: number, y2: number) => void;
  eraseSelection: () => void;
  eraseIds: (ids: string[]) => void;
  lockSelection: () => void;
  duplicate: () => void;
  rotate60: () => void;
  reflect: () => void;
  scaleHalf: () => void;
  translateBy: (dx: number, dy: number) => void;
  beginGesture: () => void;
  previewTranslate: (dx: number, dy: number) => void;
  endGesture: () => void;
  cancelGesture: () => void;
  intersect: (filter?: IntersectFilter) => void;
  runOp: (op: "mid" | "bisect" | "circum" | "hull" | "connect" | "invert" | "recurse") => void;
  keepFusion: (op: FusionOp) => void;
  setScript: (text: string) => void;
  runScript: () => void;
  stepScript: () => void;
  replaceDoc: (doc: MossDocument, status?: string) => void;
  toJson: () => string;
}

function pushPast(past: MossDocument[], doc: MossDocument) {
  return [...past, cloneDoc(doc)].slice(-40);
}

function initialDoc() {
  return applyMapping(buildPreset("moss"), DEFAULT_MAP);
}

export const useMoss = create<MossState>((set, get) => ({
  doc: initialDoc(),
  view: { cx: 0, cy: 0, k: 0.9, turn: 0.55 },
  viewEpoch: 1,
  tool: "select",
  selection: [],
  showDigits: false,
  showCenters: true,
  showGrid: true,
  layers: { red: true, blue: true, black: true, neutral: true, guide: true },
  mapConfig: { ...DEFAULT_MAP },
  playback: null,
  panel: "strand",
  panelOpen: false,
  scriptText: SAMPLE_SCRIPT,
  scriptLog: [],
  scriptErrors: [],
  scriptPc: 0,
  snap: true,
  precision: false,
  highlight: null,
  past: [],
  future: [],
  status: "Sixty seats. One origin. The strands are frozen.",
  gesture: null,

  commit: (recipe, status) => {
    const current = get().doc;
    set({
      doc: recipe(cloneDoc(current)),
      past: pushPast(get().past, current),
      future: [],
      gesture: null,
      status: status ?? get().status,
      playback: null,
    });
  },

  loadPreset: (id) => {
    const current = get().doc;
    const built = buildPreset(id);
    const doc = id === "moss" ? applyMapping(built, get().mapConfig) : built;
    set({
      doc,
      past: pushPast(get().past, current),
      future: [],
      selection: [],
      highlight: null,
      playback: null,
      viewEpoch: get().viewEpoch + 1,
      status: built.steps[0]?.label ?? id,
    });
  },

  undo: () => {
    const { past, doc, future } = get();
    const prev = past[past.length - 1];
    if (!prev) return;
    set({ doc: prev, past: past.slice(0, -1), future: [doc, ...future].slice(0, 40), selection: [] });
  },

  redo: () => {
    const { past, doc, future } = get();
    const next = future[0];
    if (!next) return;
    set({ doc: next, future: future.slice(1), past: pushPast(past, doc), selection: [] });
  },

  setTool: (tool) => set({ tool, status: toolLabel(tool) }),
  setView: (patch) => set({ view: { ...get().view, ...patch } }),
  select: (ids, additive) =>
    set({
      selection: additive ? [...new Set([...get().selection, ...ids])] : ids,
      highlight: indexOf(get().doc, ids[0]) ?? get().highlight,
    }),
  setHighlight: (highlight) => set({ highlight }),
  setPanel: (panel) => set({ panel, panelOpen: true }),
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  setShow: (patch) => set(patch),
  toggleLayer: (layer) => set({ layers: { ...get().layers, [layer]: !get().layers[layer] } }),
  setPlayback: (playback) => set({ playback }),

  setMap: (patch, record = true) => {
    const mapConfig = { ...get().mapConfig, ...patch };
    const current = get().doc;
    const doc = applyMapping(reindex(current, current.indexMode), mapConfig);
    set({
      mapConfig,
      doc,
      past: record ? pushPast(get().past, current) : get().past,
      future: record ? [] : get().future,
      status: "Mapping updated. Source strands unchanged.",
    });
  },

  setIndexMode: (mode) => {
    const mapConfig = get().mapConfig;
    const current = get().doc;
    const doc = applyMapping(reindex(current, mode), mapConfig);
    set({
      doc,
      past: pushPast(get().past, current),
      future: [],
      status: `Index · ${mode}`,
    });
  },

  addPoint: (x, y) => {
    get().commit((doc) => {
      const b = new Builder(doc);
      b.step("user", "Point");
      b.point(x, y, { layer: "neutral", role: "user", source: "user" });
      return b.doc;
    }, "Point registered");
  },

  addCircle: (cx, cy, r) => {
    get().commit((doc) => {
      const b = new Builder(doc);
      b.step("user", "Compass circle");
      b.point(cx, cy, { layer: "neutral", role: "center", source: "user" });
      b.circle(cx, cy, r, { layer: "red", role: "user", source: "user" });
      return b.doc;
    }, "Circle constructed");
  },

  addSegment: (x1, y1, x2, y2) => {
    get().commit((doc) => {
      const b = new Builder(doc);
      b.step("user", "Straightedge");
      b.point(x1, y1, { layer: "neutral", role: "user", source: "user" });
      b.point(x2, y2, { layer: "neutral", role: "user", source: "user" });
      b.segment(x1, y1, x2, y2, { layer: "blue", role: "user", source: "user" });
      return b.doc;
    }, "Segment constructed");
  },

  eraseSelection: () => {
    const ids = get().selection;
    if (ids.length === 0) return;
    get().commit((doc) => eraseIds(doc, ids), "Erased");
    set({ selection: [] });
  },

  eraseIds: (ids) => {
    get().commit((doc) => eraseIds(doc, ids), "Erased");
    set({ selection: get().selection.filter((id) => !ids.includes(id)) });
  },

  lockSelection: () => get().commit((doc) => toggleLock(doc, get().selection), "Lock toggled"),
  duplicate: () => get().commit((doc) => duplicateSelection(doc, get().selection), "Duplicated"),
  rotate60: () => get().commit((doc) => rotateSelection(doc, get().selection, 60), "Rotated 60°"),
  reflect: () => get().commit((doc) => reflectSelection(doc, get().selection), "Reflected"),
  scaleHalf: () => get().commit((doc) => scaleSelection(doc, get().selection, 0.5), "Scaled by one half"),

  translateBy: (dx, dy) => {
    const ids = get().selection;
    get().commit((doc) => transformSelected(doc, ids, (x, y) => ({ x: x + dx, y: y + dy })), "Translated");
  },

  beginGesture: () => {
    if (!get().gesture) set({ gesture: cloneDoc(get().doc) });
  },

  previewTranslate: (dx, dy) => {
    const base = get().gesture;
    if (!base) return;
    const ids = get().selection;
    set({ doc: transformSelected(base, ids, (x, y) => ({ x: x + dx, y: y + dy })) });
  },

  endGesture: () => {
    const gesture = get().gesture;
    if (!gesture) return;
    set({ gesture: null, past: pushPast(get().past, gesture), future: [], status: "Translated" });
  },

  cancelGesture: () => {
    const gesture = get().gesture;
    if (!gesture) return;
    set({ doc: gesture, gesture: null });
  },

  intersect: (filter) => {
    get().commit((doc) => registerIntersections(doc, filter), "Intersections registered and deduplicated");
  },

  runOp: (op) => {
    const ids = get().selection;
    if (op === "recurse") {
      get().commit((doc) => {
        const seeded = doc.entities.some((e) => e.isIntersection) ? doc : registerIntersections(doc);
        return recurse(seeded, 3, 2500).doc;
      }, "Recursed from intersection nodes");
      return;
    }
    get().commit((doc) => {
      if (op === "mid") return addMidpoint(doc, ids);
      if (op === "bisect") return addBisector(doc, ids);
      if (op === "circum") return addCircumcircle(doc, ids);
      if (op === "hull") return addHull(doc, ids);
      if (op === "connect") return connectAll(doc, ids);
      return invertSelection(doc, ids);
    }, "Derived geometry added");
  },

  keepFusion: (op) => {
    const result = fuse(op, get().mapConfig.phase);
    get().commit((doc) => {
      const next: MossDocument = {
        ...doc,
        derived: [...doc.derived, { id: `f${doc.derived.length + 1}`, label: result.label, op: result.op, values: result.values }],
      };
      const seats = latticeCircles(next);
      if (seats.length === 0) return next;
      const max = Math.max(...result.values.map((v) => Math.abs(v)), 1);
      const b = new Builder(next);
      b.step("fusion", `Fusion · ${result.label}`, "Derived strand. Parents were not overwritten.");
      for (const circle of seats) {
        if (circle.latticeIndex == null) continue;
        const value = result.values[circle.latticeIndex] ?? 0;
        const r = next.unit * (0.08 + (0.85 * Math.abs(value)) / max);
        b.circle(circle.cx, circle.cy, r, {
          layer: "neutral",
          role: "fusion",
          source: "op",
          parents: [circle.id],
          generation: 2,
          strandIndex: circle.latticeIndex,
          digitValue: value,
          label: result.label,
        });
      }
      return b.doc;
    }, `Kept ${result.label}`);
  },

  setScript: (scriptText) => set({ scriptText }),

  runScript: () => {
    const parsed = parseScript(get().scriptText);
    const result = executeStatements(parsed.statements);
    const current = get().doc;
    set({
      doc: result.doc,
      past: pushPast(get().past, current),
      future: [],
      scriptErrors: [...parsed.errors, ...result.errors],
      scriptLog: result.log,
      scriptPc: parsed.statements.length,
      selection: [],
      playback: null,
      viewEpoch: get().viewEpoch + 1,
      status: result.halted ? "Script halted at the entity budget" : "Script finished",
    });
  },

  stepScript: () => {
    const parsed = parseScript(get().scriptText);
    const pc = Math.min(get().scriptPc, parsed.statements.length);
    const slice = parsed.statements.slice(0, pc + 1);
    const result = executeStatements(slice);
    set({
      doc: result.doc,
      scriptErrors: [...parsed.errors, ...result.errors],
      scriptLog: result.log,
      scriptPc: Math.min(parsed.statements.length, pc + 1),
      playback: null,
      viewEpoch: get().viewEpoch + 1,
      status: slice[slice.length - 1]?.raw ?? "Stepped",
    });
  },

  replaceDoc: (doc, status) => {
    const current = get().doc;
    set({
      doc,
      past: pushPast(get().past, current),
      future: [],
      viewEpoch: get().viewEpoch + 1,
      status: status ?? "Project opened",
    });
  },

  toJson: () => documentToJson(get().doc),
}));

function toolLabel(tool: ToolId): string {
  switch (tool) {
    case "select":
      return "Select · drag empty space to pan";
    case "pan":
      return "Pan the plane";
    case "point":
      return "Click to register a point";
    case "compass":
      return "Compass · click centre, then radius";
    case "line":
      return "Straightedge · two points";
    case "translate":
      return "Drag the selection";
    case "measure":
      return "Measure · pick two points";
  }
}

function indexOf(doc: MossDocument, id: string | undefined): number | null {
  if (!id) return null;
  const entity = doc.entities.find((e: Entity) => e.id === id);
  return entity?.strandIndex ?? null;
}

export function loadStoredProject() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw) as { doc?: MossDocument; mapConfig?: MapConfig; scriptText?: string };
    if (!data.doc || !Array.isArray(data.doc.entities) || data.doc.entities.length === 0) return;
    useMoss.setState({
      doc: data.doc,
      mapConfig: data.mapConfig ? { ...DEFAULT_MAP, ...data.mapConfig } : useMoss.getState().mapConfig,
      scriptText: data.scriptText || SAMPLE_SCRIPT,
      viewEpoch: useMoss.getState().viewEpoch + 1,
      past: [],
      future: [],
      status: "Reopened the local construction",
    });
  } catch {
    /* ignore broken local projects */
  }
}

export function saveStoredProject() {
  const { doc, mapConfig, scriptText } = useMoss.getState();
  const payload = JSON.stringify({ doc, mapConfig, scriptText, strands: true });
  localStorage.setItem(STORAGE_KEY, payload);
}

export function blankDocument(): MossDocument {
  return emptyDoc("Untitled", 72);
}

export type { Stmt };
