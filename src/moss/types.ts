export type LayerId = "red" | "blue" | "black" | "neutral" | "guide";
export type StrandId = "red" | "blue" | "black";
export type IndexMode = "ring-cw" | "ring-ccw" | "spiral" | "radial" | "opposite-pairs";
export type ZeroMode = "skip" | "point" | "min" | "marker";
export type Source = "preset" | "user" | "mapping" | "intersection" | "script" | "recursion" | "op";
export type ChordRule = "index+digit" | "opposite" | "mul" | "digit-angle";
export type RadiusRule = "digit/10" | "digit/9" | "unit";
export type ToolId = "select" | "pan" | "point" | "compass" | "line" | "translate" | "measure";

export interface EntityBase {
  id: string;
  layer: LayerId;
  parents: string[];
  generation: number;
  visible: boolean;
  locked: boolean;
  step: number;
  source: Source;
  strand?: StrandId;
  strandIndex?: number;
  digitValue?: number;
  latticeIndex?: number;
  axialQ?: number;
  axialR?: number;
  role?: string;
  label?: string;
  multiplicity?: number;
  isIntersection?: boolean;
}

export interface PointEntity extends EntityBase {
  type: "point";
  x: number;
  y: number;
}

export interface CircleEntity extends EntityBase {
  type: "circle";
  cx: number;
  cy: number;
  r: number;
  dashed?: boolean;
}

export interface SegmentEntity extends EntityBase {
  type: "segment";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  infinite?: boolean;
}

export interface ArcEntity extends EntityBase {
  type: "arc";
  cx: number;
  cy: number;
  r: number;
  a0: number;
  sweep: number;
}

export interface PolygonEntity extends EntityBase {
  type: "polygon";
  points: { x: number; y: number }[];
}

export interface WireEntity extends EntityBase {
  type: "wire";
  dim: 3 | 4;
  vertices: number[][];
  edges: [number, number][];
  scale: number;
  offsetX: number;
  offsetY: number;
}

export type Entity = PointEntity | CircleEntity | SegmentEntity | ArcEntity | PolygonEntity | WireEntity;

export interface Step {
  id: string;
  label: string;
  detail?: string;
}

export interface DerivedStrand {
  id: string;
  label: string;
  op: string;
  values: number[];
}

export interface MossDocument {
  name: string;
  unit: number;
  presetId: string | null;
  indexMode: IndexMode;
  steps: Step[];
  entities: Entity[];
  derived: DerivedStrand[];
}

export interface MapConfig {
  phase: number;
  zeroMode: ZeroMode;
  blueRotation: number;
  blackRotation: number;
  blueMode: "off" | "chords" | "radial";
  blackMode: "off" | "digit-radius";
  chordRule: ChordRule;
  radiusRule: RadiusRule;
}

export interface ViewState {
  cx: number;
  cy: number;
  k: number;
  turn: number;
}
