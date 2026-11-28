import { create } from "zustand";
import type { InkTheme } from "../moss/palette.ts";
import type { Isolation, SlotOverride, WaveKind } from "./fourier.ts";
import { DEFAULT_SLOT } from "./fourier.ts";
import type { Alignment, MixOp, TimeMap, Weights } from "./synthesis.ts";
import type { StrandId } from "./sequences.ts";
import type { GraphReport } from "./graph.ts";

export type StageMode = "plane" | "harmonics" | "sectors" | "projection" | "glyph";
export type LabTab = "field" | "spectrum" | "build" | "proof";

export interface LabState {
  theme: InkTheme;
  stage: StageMode;
  tab: LabTab;
  show: Record<StrandId, boolean>;
  isolation: Isolation;
  mirror: boolean;
  op: MixOp;
  weights: Weights;
  time: TimeMap;
  overrides: Record<string, SlotOverride>;
  t: number;
  playing: boolean;
  speed: number;
  selected: { strand: StrandId; k: number } | null;
  compare: boolean;
  wave: WaveKind;
  waveHarmonics: number;
  showCircles: boolean;
  nested: boolean;
  sectorTurn: number;
  tolerance: number;
  perStrand: number;
  sides: number;
  starStep: number;
  baseHz: number;
  audioOn: boolean;
  alignments: Alignment[];
  graph: GraphReport | null;
  note: string;
  axisA: number;
  axisB: number;
  projection: "pca" | "axes";
  setTheme: (theme: InkTheme) => void;
  setStage: (stage: StageMode) => void;
  setTab: (tab: LabTab) => void;
  patch: (partial: Partial<LabState>) => void;
  setWeight: (id: StrandId, value: number) => void;
  setTime: (partial: Partial<TimeMap>) => void;
  setSlot: (strand: StrandId, k: number, partial: Partial<SlotOverride>) => void;
  advance: (dt: number) => void;
}

export const useLab = create<LabState>((set, get) => ({
  theme: "observatory",
  stage: "plane",
  tab: "field",
  show: { red: true, blue: true, black: true },
  isolation: "all",
  mirror: false,
  op: "R+B+K",
  weights: { red: 1, blue: 1, black: 1 },
  time: { a: 1, b: 1, c: 1, alpha: 0, beta: 0, gamma: 0 },
  overrides: {},
  t: 0,
  playing: false,
  speed: 0.35,
  selected: null,
  compare: false,
  wave: "square",
  waveHarmonics: 8,
  showCircles: true,
  nested: false,
  sectorTurn: 0,
  tolerance: 0.08,
  perStrand: 8,
  sides: 5,
  starStep: 2,
  baseHz: 55,
  audioOn: false,
  alignments: [],
  graph: null,
  note: "Three strands. Sixty loci. Twelve sectors.",
  axisA: 0,
  axisB: 1,
  projection: "pca",
  setTheme: (theme) => set({ theme }),
  setStage: (stage) => set({ stage }),
  setTab: (tab) => set({ tab }),
  patch: (partial) => set(partial),
  setWeight: (id, value) => set({ weights: { ...get().weights, [id]: value } }),
  setTime: (partial) => set({ time: { ...get().time, ...partial } }),
  setSlot: (strand, k, partial) => {
    if (Object.keys(partial).length === 0) {
      set({ selected: { strand, k } });
      return;
    }
    const key = `${strand}:${k}`;
    const prev = get().overrides[key] ?? DEFAULT_SLOT;
    set({ overrides: { ...get().overrides, [key]: { ...prev, ...partial } }, selected: { strand, k } });
  },
  advance: (dt) => set({ t: (get().t + dt * get().speed) % (Math.PI * 2) }),
}));

export function slotOf(overrides: Record<string, SlotOverride>, strand: StrandId, k: number): SlotOverride {
  return overrides[`${strand}:${k}`] ?? DEFAULT_SLOT;
}
