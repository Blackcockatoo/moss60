import { useMemo, useRef, useState } from "react";
import { harmonicChecks } from "@/core/acceptance";
import { downloadBytes } from "@/studio/lab-actions";
import { coefficientsCsv, harmonicWav, intersectionsCsv, provenanceOf, researchReport, trajectoryObj } from "@/core/exchange";
import { spectrumOf, type Isolation, type WaveKind } from "@/core/fourier";
import { analyzeGraph, proximityEdges, type GraphNode } from "@/core/graph";
import { buildGlyph, glyphSvg } from "@/core/glyphs";
import { slotOf, useLab, type LabTab, type StageMode } from "@/core/lab-store";
import { COORD_NAMES } from "@/core/projection";
import { researchFindings } from "@/core/research";
import type { StrandId } from "@/core/sequences";
import { mixVoices, voicesFor } from "@/core/sonification";
import { MIX_OPS, evaluateAt, searchAlignments } from "@/core/synthesis";
import { downloadText } from "@/moss/export";
import { addHarmonicCircles, addPolygonTo, appendHarmonicTraces, buildHarmonicDocument, tagCrossings } from "@/moss/sacred";
import { useMoss } from "@/moss/store";
import { exportHarmonicPng } from "@/studio/HarmonicStage";

const TABS: { id: LabTab; label: string }[] = [
  { id: "field", label: "Field" },
  { id: "spectrum", label: "Spectrum" },
  { id: "build", label: "Build" },
  { id: "proof", label: "Proof" },
];

const STAGES: { id: StageMode; label: string }[] = [
  { id: "plane", label: "Plane" },
  { id: "harmonics", label: "Epicycles" },
  { id: "sectors", label: "Sectors" },
  { id: "projection", label: "13-view" },
  { id: "glyph", label: "Glyph" },
];

export function LabPanel() {
  const tab = useLab((s) => s.tab);
  const setTab = useLab((s) => s.setTab);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-pretty text-muted">
        The strands stay frozen. Circles, intersections and glyphs are derived from them and can be sent back to the plane.
      </p>
      <div className="flex flex-wrap gap-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-11 px-3 font-mono text-xs ${tab === item.id ? "bg-surface-2 text-fg" : "text-muted"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "field" && <FieldTab />}
      {tab === "spectrum" && <SpectrumTab />}
      {tab === "build" && <BuildTab />}
      {tab === "proof" && <ProofTab />}
    </div>
  );
}

export function StageSwitch() {
  const stage = useLab((s) => s.stage);
  const setStage = useLab((s) => s.setStage);
  return (
    <div className="flex items-center gap-1" aria-label="Stage">
      {STAGES.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={stage === item.id}
          onClick={() => setStage(item.id)}
          className={`px-2 py-1 font-mono text-xs ${stage === item.id ? "bg-surface-2 text-fg" : "text-muted"}`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function FieldTab() {
  const show = useLab((s) => s.show);
  const isolation = useLab((s) => s.isolation);
  const op = useLab((s) => s.op);
  const weights = useLab((s) => s.weights);
  const time = useLab((s) => s.time);
  const playing = useLab((s) => s.playing);
  const speed = useLab((s) => s.speed);
  const t = useLab((s) => s.t);
  const mirror = useLab((s) => s.mirror);
  const compare = useLab((s) => s.compare);
  const wave = useLab((s) => s.wave);
  const waveHarmonics = useLab((s) => s.waveHarmonics);
  const patch = useLab((s) => s.patch);
  const setWeight = useLab((s) => s.setWeight);
  const setTime = useLab((s) => s.setTime);
  const theme = useLab((s) => s.theme);
  const audioOn = useLab((s) => s.audioOn);
  const baseHz = useLab((s) => s.baseHz);
  const nested = useLab((s) => s.nested);
  const sectorTurn = useLab((s) => s.sectorTurn);
  const tolerance = useLab((s) => s.tolerance);
  const alignments = useLab((s) => s.alignments);
  const audio = useRef<AudioHold>({ ctx: null, src: null });

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex flex-wrap gap-1">
        {(["red", "blue", "black"] as StrandId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={show[id]}
            onClick={() => patch({ show: { ...show, [id]: !show[id] } })}
            className={`min-h-11 px-3 font-mono text-xs ${show[id] ? "bg-surface-2 text-fg" : "text-muted line-through"}`}
          >
            {id}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Synthesis</span>
        <select className="min-h-11 bg-bg px-2 text-fg" value={op} onChange={(e) => patch({ op: e.target.value as typeof op })}>
          {MIX_OPS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Component isolation</span>
        <select
          className="min-h-11 bg-bg px-2 text-fg"
          value={isolation}
          onChange={(e) => patch({ isolation: e.target.value as Isolation })}
        >
          <option value="all">All harmonics</option>
          <option value="odd">Odd only — imaginary component</option>
          <option value="even">Even only — real component</option>
          <option value="real">Real part of each coefficient</option>
          <option value="imag">Imaginary part of each coefficient</option>
        </select>
      </label>
      {(["red", "blue", "black"] as StrandId[]).map((id) => (
        <Slider key={id} label={`${id} weight`} value={weights[id]} min={-2} max={2} step={0.05} onChange={(value) => setWeight(id, value)} />
      ))}
      <Slider label="RED rate" value={time.a} min={-3} max={3} step={0.1} onChange={(a) => setTime({ a })} />
      <Slider label="BLUE rate" value={time.b} min={-3} max={3} step={0.1} onChange={(b) => setTime({ b })} />
      <Slider label="BLACK rate" value={time.c} min={-3} max={3} step={0.1} onChange={(c) => setTime({ c })} />
      <Slider label="Phase" value={t} min={0} max={Math.PI * 2} step={0.01} onChange={(next) => patch({ t: next, playing: false })} />
      <Slider label="Speed" value={speed} min={0} max={2} step={0.05} onChange={(next) => patch({ speed: next })} />
      <div className="flex flex-wrap gap-1">
        <button type="button" className="min-h-11 bg-surface-2 px-3 font-mono text-xs" onClick={() => patch({ playing: !playing })}>
          {playing ? "Pause" : "Rotate"}
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => patch({ t: (t + Math.PI / 30) % (Math.PI * 2), playing: false })}>
          Step
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => patch({ mirror: !mirror })}>
          {mirror ? "Mirror on" : "Mirror off"}
        </button>
      </div>
      <p className="font-mono text-xs text-muted">
        Nyquist bin k = 30 turns at frequency −30. It matches +30 only on the 60 sample instants.
      </p>
      <div className="flex flex-wrap gap-1">
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => patch({ compare: !compare })}>
          {compare ? "Square compare on" : "Compare a classical wave"}
        </button>
      </div>
      {compare && (
        <>
          <select className="min-h-11 bg-bg px-2" value={wave} onChange={(e) => patch({ wave: e.target.value as WaveKind })}>
            <option value="square">Square</option>
            <option value="triangle">Triangle</option>
            <option value="sawtooth">Sawtooth</option>
            <option value="sine">Sine</option>
          </select>
          <Slider label="Classical terms" value={waveHarmonics} min={1} max={60} step={1} onChange={(value) => patch({ waveHarmonics: value })} />
        </>
      )}
      <Slider label="Alignment tolerance" value={tolerance} min={0.01} max={0.4} step={0.01} onChange={(value) => patch({ tolerance: value })} />
      <button
        type="button"
        className="min-h-11 bg-bg px-3 text-left font-mono text-xs"
        onClick={() => {
          const state = useLab.getState();
          const found = searchAlignments(720, state.tolerance, state.op, state.weights, state.time, state.isolation, state.overrides);
          patch({ alignments: found, note: `${found.length} alignments within ${state.tolerance}` });
        }}
      >
        Search alignments
      </button>
      {alignments.slice(0, 6).map((hit) => (
        <button
          key={`${hit.kind}-${hit.t}`}
          type="button"
          className="text-left font-mono text-xs text-muted"
          onClick={() => patch({ t: hit.t, playing: false })}
        >
          {hit.kind} at t={(hit.t).toFixed(3)} · d={hit.distance.toFixed(4)}
        </button>
      ))}
      <Slider label="Sector rotation" value={sectorTurn} min={-Math.PI} max={Math.PI} step={0.01} onChange={(value) => patch({ sectorTurn: value })} />
      <button type="button" className="min-h-11 px-3 text-left font-mono text-xs text-muted" onClick={() => patch({ nested: !nested })}>
        {nested ? "Nested 60-locus copies on" : "Nested sector copies off"}
      </button>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Sheet</span>
        <select className="min-h-11 bg-bg px-2" value={theme} onChange={(e) => patch({ theme: e.target.value as typeof theme })}>
          <option value="observatory">Dark observatory</option>
          <option value="paper">Black ink on white</option>
          <option value="drafting">Red and blue drafting</option>
          <option value="vector">Vector sheet</option>
          <option value="glyph">Minimal glyph</option>
          <option value="instrument">Instrument</option>
        </select>
      </label>
      <Slider label="Audio base Hz" value={baseHz} min={20} max={120} step={1} onChange={(value) => patch({ baseHz: value })} />
      <button type="button" className="min-h-11 bg-surface-2 px-3 text-left font-mono text-xs" onClick={() => void toggleAudio(audio)}>
        {audioOn ? "Stop audio" : "Enable audio"}
      </button>
      <p className="text-xs text-muted">Audio stays off until this control is used. Levels are normalised below clipping.</p>
    </div>
  );
}

function SpectrumTab() {
  const [strand, setStrand] = useState<StrandId>("red");
  const [all, setAll] = useState(false);
  const selected = useLab((s) => s.selected);
  const overrides = useLab((s) => s.overrides);
  const setSlot = useLab((s) => s.setSlot);
  const spec = spectrumOf(strand);
  const rows = useMemo(() => {
    const sorted = spec.slots.slice().sort((a, b) => b.magnitude - a.magnitude || a.k - b.k);
    return all ? sorted : sorted.slice(0, 12);
  }, [all, spec]);
  const slot = selected && selected.strand === strand ? slotOf(overrides, strand, selected.k) : null;
  const current = selected && selected.strand === strand ? spec.slots[selected.k] : rows[0];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-1">
        {(["red", "blue", "black"] as StrandId[]).map((id) => (
          <button key={id} type="button" className={`min-h-11 px-3 font-mono text-xs ${strand === id ? "bg-surface-2 text-fg" : "text-muted"}`} onClick={() => setStrand(id)}>
            {id}
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-muted">
        Error {spec.reconstructionError.toExponential(1)} · nonzero {spec.nonzero} · energy {spec.totalEnergy.toFixed(4)}
      </p>
      <div className="flex flex-col">
        {rows.map((row) => {
          const on = selected?.strand === strand && selected.k === row.k;
          const share = spec.totalEnergy > 0 ? (100 * row.energy) / spec.totalEnergy : 0;
          return (
            <button
              key={row.k}
              type="button"
              onClick={() => setSlot(strand, row.k, {})}
              className={`grid grid-cols-[2.5rem_1fr_3.2rem] items-center gap-2 py-1 text-left font-mono text-xs ${on ? "text-select" : "text-fg"}`}
            >
              <span>f{row.frequency}</span>
              <span className="h-1 bg-line">
                <span className={`block h-1 ${strand === "red" ? "bg-red" : strand === "blue" ? "bg-blue" : "bg-ivory"}`} style={{ width: `${Math.min(100, share * 4)}%` }} />
              </span>
              <span className="tabular-nums text-muted">{row.magnitude.toFixed(3)}</span>
            </button>
          );
        })}
      </div>
      <button type="button" className="font-mono text-xs text-muted" onClick={() => setAll((v) => !v)}>
        {all ? "Top magnitudes" : "All 60 bins"}
      </button>
      {current && (
        <div className="flex flex-col gap-2 bg-bg p-2 font-mono text-xs">
          <p>
            k={current.k} · {current.parity} · {current.re.toFixed(5)} {current.im >= 0 ? "+" : "−"} {Math.abs(current.im).toFixed(5)}i
          </p>
          <p className="text-muted">
            phase {current.phase.toFixed(3)} · share {((100 * current.energy) / (spec.totalEnergy || 1)).toFixed(2)}%
          </p>
          <Slider
            label="Radius scale"
            value={(slot ?? slotOf(overrides, strand, current.k)).radiusScale}
            min={0}
            max={2}
            step={0.05}
            onChange={(radiusScale) => setSlot(strand, current.k, { radiusScale })}
          />
          <Slider
            label="Phase offset"
            value={(slot ?? slotOf(overrides, strand, current.k)).phase}
            min={-Math.PI}
            max={Math.PI}
            step={0.05}
            onChange={(phase) => setSlot(strand, current.k, { phase })}
          />
          <Slider
            label="Angular rate"
            value={(slot ?? slotOf(overrides, strand, current.k)).speed}
            min={0}
            max={3}
            step={0.1}
            onChange={(speed) => setSlot(strand, current.k, { speed })}
          />
          <div className="flex gap-1">
            <button type="button" className="min-h-11 px-2" onClick={() => setSlot(strand, current.k, { visible: !(slot ?? slotOf(overrides, strand, current.k)).visible })}>
              {(slot ?? slotOf(overrides, strand, current.k)).visible ? "Hide bin" : "Show bin"}
            </button>
            <button
              type="button"
              className="min-h-11 px-2"
              onClick={() =>
                setSlot(strand, current.k, { direction: (slot ?? slotOf(overrides, strand, current.k)).direction === 1 ? -1 : 1 })
              }
            >
              Direction {(slot ?? slotOf(overrides, strand, current.k)).direction === 1 ? "+" : "−"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BuildTab() {
  const perStrand = useLab((s) => s.perStrand);
  const sides = useLab((s) => s.sides);
  const starStep = useLab((s) => s.starStep);
  const showCircles = useLab((s) => s.showCircles);
  const patch = useLab((s) => s.patch);
  const projection = useLab((s) => s.projection);
  const axisA = useLab((s) => s.axisA);
  const axisB = useLab((s) => s.axisB);
  const graph = useLab((s) => s.graph);
  const note = useLab((s) => s.note);
  const glyph = useGlyph();
  return (
    <div className="flex flex-col gap-2 text-sm">
      <button type="button" className="min-h-11 bg-surface-2 px-3 text-left font-mono text-xs" onClick={() => openPlane(true)}>
        Open harmonic plane
      </button>
      <button type="button" className="min-h-11 bg-bg px-3 text-left font-mono text-xs" onClick={() => openPlane(false)}>
        Add traces to this plane
      </button>
      <Slider label="Circles per strand" value={perStrand} min={1} max={20} step={1} onChange={(value) => patch({ perStrand: value })} />
      <button type="button" className="min-h-11 bg-bg px-3 text-left font-mono text-xs" onClick={placeCircles}>
        Place harmonic circles
      </button>
      <button type="button" className="min-h-11 bg-bg px-3 text-left font-mono text-xs" onClick={() => { useMoss.getState().intersect(); useMoss.getState().commit(tagCrossings, "Crossings tagged"); }}>
        Collect intersections
      </button>
      <button type="button" className="min-h-11 px-3 text-left font-mono text-xs text-muted" onClick={() => useMoss.getState().runOp("recurse")}>
        Expand from intersections
      </button>
      <button type="button" className="min-h-11 px-3 text-left font-mono text-xs text-muted" onClick={() => patch({ showCircles: !showCircles })}>
        {showCircles ? "Epicycle guides on" : "Epicycle guides off"}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <Slider label="Sides" value={sides} min={3} max={60} step={1} onChange={(value) => patch({ sides: value })} />
        <Slider label="Star step" value={starStep} min={1} max={29} step={1} onChange={(value) => patch({ starStep: value })} />
      </div>
      <button
        type="button"
        className="min-h-11 bg-bg px-3 text-left font-mono text-xs"
        onClick={() => {
          const state = useLab.getState();
          useMoss.getState().commit((doc) => addPolygonTo(doc, state.sides, state.starStep, "blue"), "Polygon added");
          useLab.getState().setStage("plane");
        }}
      >
        Add polygon or star
      </button>
      <button type="button" className="min-h-11 bg-bg px-3 text-left font-mono text-xs" onClick={() => void runGraph()}>
        Analyse intersection graph
      </button>
      {graph && (
        <p className="font-mono text-xs text-muted">
          {graph.nodes} vertices · {graph.edges} edges · {graph.components} components · degree {graph.maxDegree}
          {graph.eigenvalues.length > 0 ? ` · λ0 ${graph.eigenvalues[0]?.toFixed(3)}` : ""}
          <br />
          {Object.entries(graph.crossings).map(([k, v]) => `${k} ${v}`).join(" · ") || "No strand crossings yet"}
          <br />
          {graph.note}
        </p>
      )}
      <p className="font-mono text-xs text-muted">{note}</p>
      <label className="flex flex-col gap-1 font-mono text-xs text-muted">
        Projection
        <select className="min-h-11 bg-bg px-2 text-fg" value={projection} onChange={(e) => patch({ projection: e.target.value as "pca" | "axes" })}>
          <option value="pca">Principal components</option>
          <option value="axes">Chosen coordinates</option>
        </select>
      </label>
      {projection === "axes" && (
        <div className="grid grid-cols-2 gap-2">
          <Axis value={axisA} onChange={(axisA) => patch({ axisA })} />
          <Axis value={axisB} onChange={(axisB) => patch({ axisB })} />
        </div>
      )}
      <p className="text-xs text-muted">
        Thirteen coordinates are derived. A projection keeps a shadow and drops the rest. The caption on the 13-view names what was lost.
      </p>
      <p className="break-all font-mono text-xs text-ivory">{glyph.id}</p>
      <div className="flex flex-wrap gap-1">
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => downloadText(`${glyph.id}.svg`, glyphSvg(glyph), "image/svg+xml")}>
          Glyph SVG
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => downloadText("moss60-coefficients.csv", coefficientsCsv(), "text/csv")}>
          Coefficient CSV
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => downloadText("moss60-intersections.csv", intersectionsCsv(useMoss.getState().doc), "text/csv")}>
          Intersection CSV
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => exportState(false)}>
          JSON recipe
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => exportState(true)}>
          JSON with plane
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => downloadText("moss60-notes.txt", researchReport(), "text/plain")}>
          Research notes
        </button>
        <button
          type="button"
          className="min-h-11 px-3 font-mono text-xs text-muted"
          onClick={() => downloadBytes("moss60-harmonic.wav", harmonicWav(useLab.getState().isolation, useLab.getState().overrides, useLab.getState().baseHz), "audio/wav")}
        >
          WAV
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => void savePng(false)}>
          PNG
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={() => void savePng(true)}>
          Transparent PNG
        </button>
        <button type="button" className="min-h-11 px-3 font-mono text-xs text-muted" onClick={exportObj}>
          OBJ
        </button>
      </div>
    </div>
  );
}

function ProofTab() {
  const findings = useMemo(() => researchFindings(), []);
  const checks = useMemo(() => harmonicChecks(), []);
  const passed = checks.filter((c) => c.pass).length;
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-muted">
        {passed}/{checks.length} harmonic checks
      </p>
      {findings.map((finding) => (
        <article key={finding.id} className="border-t border-line pt-2">
          <p className="font-mono text-xs text-select">{finding.verdict}</p>
          <h3 className="text-sm text-fg">{finding.title}</h3>
          <p className="text-xs text-pretty text-muted">{finding.detail}</p>
        </article>
      ))}
    </div>
  );
}

function Axis({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <select className="min-h-11 bg-bg px-1 text-xs" value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {COORD_NAMES.map((name, index) => (
        <option key={name} value={index}>
          {index + 1}. {name}
        </option>
      ))}
    </select>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 font-mono text-xs text-muted">
      <span className="flex justify-between">
        {label}
        <span className="tabular-nums text-fg">{Number(value.toFixed(2))}</span>
      </span>
      <input className="min-h-11" type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function useGlyph() {
  const op = useLab((s) => s.op);
  const isolation = useLab((s) => s.isolation);
  const weights = useLab((s) => s.weights);
  const time = useLab((s) => s.time);
  const overrides = useLab((s) => s.overrides);
  return useMemo(
    () => buildGlyph({ op, isolation, weights, time, overrides }),
    [op, isolation, weights, time, overrides],
  );
}

function openPlane(replace: boolean) {
  const state = useLab.getState();
  if (replace) {
    useMoss.getState().replaceDoc(buildHarmonicDocument(168, state.isolation, state.overrides), "Harmonic plane");
  } else {
    useMoss.getState().commit((doc) => appendHarmonicTraces(doc, state.isolation, state.overrides), "Traces added");
  }
  useLab.getState().setStage("plane");
}

function placeCircles() {
  const state = useLab.getState();
  useMoss.getState().commit(
    (doc) => addHarmonicCircles(doc, state.t, state.perStrand, state.isolation, state.overrides),
    "Harmonic circles placed",
  );
  useLab.getState().setStage("plane");
}

function exportState(withPlane: boolean) {
  const state = useLab.getState();
  const payload = provenanceOf({
    op: state.op,
    isolation: state.isolation,
    weights: state.weights,
    time: state.time,
    overrides: state.overrides,
    document: withPlane ? useMoss.getState().doc : undefined,
  });
  downloadText("moss60-harmonic.json", JSON.stringify(payload, null, 2), "application/json");
}

async function savePng(transparent: boolean) {
  const blob = await exportHarmonicPng(transparent);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = transparent ? "moss60-transparent.png" : "moss60-harmonic.png";
  a.click();
  URL.revokeObjectURL(url);
}

function exportObj() {
  const state = useLab.getState();
  const path = Array.from({ length: 180 }, (_, i) => {
    const t = (2 * Math.PI * i) / 180;
    const ev = evaluateAt(t, state.op, state.weights, state.time, state.isolation, state.overrides, state.show);
    const p = ev.mixed ?? { re: 0, im: 0 };
    return { x: p.re, y: p.im, z: i / 180 };
  });
  downloadText("moss60-trajectory.obj", trajectoryObj(path), "text/plain");
}

interface AudioHold {
  ctx: AudioContext | null;
  src: AudioBufferSourceNode | null;
}

async function toggleAudio(audio: { current: AudioHold }) {
  const state = useLab.getState();
  if (state.audioOn) {
    audio.current.src?.stop();
    audio.current.src = null;
    useLab.getState().patch({ audioOn: false, note: "Audio off" });
    return;
  }
  const Ctx = window.AudioContext;
  const ctx = audio.current.ctx ?? new Ctx();
  audio.current.ctx = ctx;
  await ctx.resume();
  const samples = mixVoices(
    (["red", "blue", "black"] as StrandId[]).filter((id) => state.show[id]).map((id) => voicesFor(id, state.isolation, state.overrides, state.baseHz)),
    2,
    22050,
  );
  const buffer = ctx.createBuffer(1, samples.length, 22050);
  const channel = buffer.getChannelData(0);
  channel.set(samples);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const gain = ctx.createGain();
  gain.gain.value = 0.8;
  src.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  audio.current.src = src;
  useLab.getState().patch({ audioOn: true, note: "Three strands, one normalised buffer" });
}

async function runGraph() {
  const doc = useMoss.getState().doc;
  const nodes: GraphNode[] = [];
  for (const entity of doc.entities) {
    if (entity.type !== "point") continue;
    if (!(entity.isIntersection || entity.role === "locus" || entity.role === "vertex")) continue;
    nodes.push({ id: entity.id, x: entity.x, y: entity.y, layer: entity.layer, role: entity.role ?? "" });
    if (nodes.length >= 240) break;
  }
  if (nodes.length < 2) {
    useLab.getState().patch({ note: "Need at least two points. Place circles, then collect intersections." });
    return;
  }
  const edges = proximityEdges(nodes, Math.max(8, doc.unit * 0.35)).slice(0, 2000);
  try {
    const worker = new Worker(new URL("../core/graph.worker.ts", import.meta.url), { type: "module" });
    const report = await new Promise<ReturnType<typeof analyzeGraph>>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error("timeout")), 4000);
      worker.onmessage = (event: MessageEvent<ReturnType<typeof analyzeGraph>>) => {
        window.clearTimeout(timer);
        resolve(event.data);
        worker.terminate();
      };
      worker.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error("worker"));
      };
      worker.postMessage({ nodes, edges });
    });
    useLab.getState().patch({ graph: report, note: "Graph computed off the drawing thread" });
  } catch {
    useLab.getState().patch({ graph: analyzeGraph(nodes, edges), note: "Graph computed on the main thread" });
  }
}
