import { useMemo, useState } from "react";
import {
  bestShiftMatch,
  DIGITS,
  digitSum,
  digitalRoot,
  findPalindromes,
  frequency,
  gcd,
  isPrimeDigit,
  MOSS60,
  oppositePairs,
  repeatedRuns,
  strandBig,
  trialFactor,
  type StrandId,
} from "@/moss/strands";
import { fuse, fusionOps, strandLabel } from "@/moss/fusion";
import { runIntegrity } from "@/moss/integrity";
import { PRESETS } from "@/moss/presets";
import { highlightParts } from "@/moss/script";
import { useMoss, type PanelId } from "@/moss/store";
import { LabPanel } from "@/studio/LabPanel";
import type { Entity, IndexMode, MapConfig } from "@/moss/types";

const TABS: { id: PanelId; label: string }[] = [
  { id: "strand", label: "Strand" },
  { id: "map", label: "Map" },
  { id: "math", label: "Math" },
  { id: "script", label: "Script" },
  { id: "inspect", label: "Inspect" },
  { id: "check", label: "Check" },
  { id: "lab", label: "Lab" },
];

export function SidePanel() {
  const panel = useMoss((s) => s.panel);
  const setPanel = useMoss((s) => s.setPanel);
  const setPanelOpen = useMoss((s) => s.setPanelOpen);
  return (
    <div className="flex h-full min-h-0 flex-col border-line bg-surface lg:border-l">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-line px-2 py-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPanel(tab.id)}
            className={`shrink-0 px-2 py-1 font-mono text-xs ${panel === tab.id ? "bg-surface-2 text-fg" : "text-muted"}`}
            aria-pressed={panel === tab.id}
          >
            {tab.label}
          </button>
        ))}
        <button type="button" className="ml-auto px-2 py-1 font-mono text-xs text-muted lg:hidden" onClick={() => setPanelOpen(false)}>
          Close
        </button>
      </div>
      <LayerStrip />
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {panel === "strand" && <StrandTab />}
        {panel === "map" && <MapTab />}
        {panel === "math" && <MathTab />}
        {panel === "script" && <ScriptTab />}
        {panel === "inspect" && <InspectTab />}
        {panel === "check" && <CheckTab />}
        {panel === "lab" && <LabPanel />}
      </div>
    </div>
  );
}

function LayerStrip() {
  const layers = useMoss((s) => s.layers);
  const toggleLayer = useMoss((s) => s.toggleLayer);
  const showCenters = useMoss((s) => s.showCenters);
  const showDigits = useMoss((s) => s.showDigits);
  const setShow = useMoss((s) => s.setShow);
  const items: { id: "red" | "blue" | "black" | "guide" | "neutral"; label: string; swatch: string }[] = [
    { id: "red", label: "Red", swatch: "bg-red" },
    { id: "blue", label: "Blue", swatch: "bg-blue" },
    { id: "black", label: "Black", swatch: "bg-ivory" },
    { id: "guide", label: "Guide", swatch: "bg-guide" },
    { id: "neutral", label: "Nodes", swatch: "bg-fg" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-line px-3 py-2">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={layers[item.id]}
          onClick={() => toggleLayer(item.id)}
          className={`flex items-center gap-1 px-2 py-1 font-mono text-xs ${layers[item.id] ? "text-fg" : "text-muted line-through"}`}
        >
          <span className={`inline-block size-2 ${item.swatch}`} />
          {item.label}
        </button>
      ))}
      <button type="button" className="px-2 py-1 font-mono text-xs text-muted" onClick={() => setShow({ showCenters: !showCenters })}>
        {showCenters ? "Centres on" : "Centres off"}
      </button>
      <button type="button" className="px-2 py-1 font-mono text-xs text-muted" onClick={() => setShow({ showDigits: !showDigits })}>
        {showDigits ? "Digits on" : "Digits off"}
      </button>
    </div>
  );
}

function StrandTab() {
  const [strand, setStrand] = useState<StrandId>("red");
  const highlight = useMoss((s) => s.highlight);
  const setHighlight = useMoss((s) => s.setHighlight);
  const doc = useMoss((s) => s.doc);
  const select = useMoss((s) => s.select);
  const digits = DIGITS[strand];
  const pairs = oppositePairs(digits);
  const tens = pairs.filter((p) => p.kind === "ten").length;
  const zeros = pairs.filter((p) => p.kind === "zero").length;
  const focus = (index: number) => {
    setHighlight(index);
    const seat = doc.entities.find((e) => e.type === "circle" && e.role === "lattice" && e.strandIndex === index);
    if (seat) select([seat.id]);
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-pretty text-muted">
        The three strands are frozen. This grid is a view. Nothing here can rewrite a digit.
      </p>
      <div className="flex gap-1">
        {(["red", "blue", "black"] as StrandId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setStrand(id)}
            className={`px-2 py-1 font-mono text-xs ${strand === id ? "bg-surface-2 text-fg" : "text-muted"}`}
          >
            {strandLabel(id)}
          </button>
        ))}
      </div>
      <p className="break-all font-mono text-xs leading-relaxed text-ivory">{MOSS60[strand]}</p>
      <div className="grid grid-cols-10 gap-1">
        {digits.map((digit, index) => {
          const on = highlight === index || highlight === index - 30 || highlight === index + 30;
          return (
            <button
              key={`${strand}-${index}`}
              type="button"
              onClick={() => focus(index)}
              className={`flex h-8 items-center justify-center font-mono text-xs tabular-nums ${on ? "bg-surface-2 text-select" : "bg-bg text-fg"}`}
              title={`Position ${index}`}
            >
              {digit}
            </button>
          );
        })}
      </div>
      <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
        <Stat label="Digits" value="60" />
        <Stat label="Sum" value={String(digitSum(digits))} />
        <Stat label="Root" value={String(digitalRoot(digits))} />
        <Stat label="Pairs to 10" value={String(tens)} />
        <Stat label="Zero pairs" value={String(zeros)} />
        <Stat label="Seats" value={String(doc.entities.filter((e) => e.role === "lattice").length)} />
      </dl>
      <p className="text-xs text-muted">
        Position and position + 30 are the complement pair. On the MOSS60 lattice those seats are diametric when the index mode is opposite-pairs and the phase is zero.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-bg px-2 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="text-sm text-fg tabular-nums">{value}</dd>
    </div>
  );
}

function MapTab() {
  const mapConfig = useMoss((s) => s.mapConfig);
  const setMap = useMoss((s) => s.setMap);
  const doc = useMoss((s) => s.doc);
  const setIndexMode = useMoss((s) => s.setIndexMode);
  const hasLattice = doc.entities.some((e) => e.role === "lattice");
  return (
    <div className="flex flex-col gap-3 text-sm">
      {!hasLattice && <p className="text-muted">Load the MOSS60 lattice to seat digits on sixty centres.</p>}
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Index order</span>
        <select
          className="bg-bg px-2 py-2 text-fg"
          value={doc.indexMode}
          onChange={(event) => setIndexMode(event.target.value as IndexMode)}
        >
          <option value="opposite-pairs">Opposite pairs</option>
          <option value="ring-cw">Ring, clockwise</option>
          <option value="ring-ccw">Ring, counterclockwise</option>
          <option value="spiral">Spiral</option>
          <option value="radial">Radial sectors</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Phase offset {mapConfig.phase} / 59</span>
        <input
          type="range"
          min={0}
          max={59}
          value={mapConfig.phase}
          onChange={(event) => setMap({ phase: Number(event.target.value) }, false)}
        />
      </label>
      <p className="text-xs text-muted">
        Position angle is the seat’s geometric angle. Digit angle is the digit times 36°. They are never the same control.
      </p>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Zero digit</span>
        <select className="bg-bg px-2 py-2" value={mapConfig.zeroMode} onChange={(event) => setMap({ zeroMode: event.target.value as MapConfig["zeroMode"] })}>
          <option value="min">Minimum radius</option>
          <option value="point">Point marker</option>
          <option value="marker">Retained marker</option>
          <option value="skip">Skip the operation</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">BLUE60</span>
        <select className="bg-bg px-2 py-2" value={mapConfig.blueMode} onChange={(event) => setMap({ blueMode: event.target.value as MapConfig["blueMode"] })}>
          <option value="chords">Chords</option>
          <option value="radial">Digit-angle rays</option>
          <option value="off">Off</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Chord destination</span>
        <select className="bg-bg px-2 py-2" value={mapConfig.chordRule} onChange={(event) => setMap({ chordRule: event.target.value as MapConfig["chordRule"] })}>
          <option value="index+digit">(index + digit) mod 60</option>
          <option value="opposite">(index + 30) mod 60</option>
          <option value="mul">(index × digit) mod 60</option>
          <option value="digit-angle">Digit angle, not a chord</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Blue rotation {mapConfig.blueRotation}°</span>
        <input type="range" min={0} max={360} value={mapConfig.blueRotation} onChange={(event) => setMap({ blueRotation: Number(event.target.value) }, false)} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">BLACK60 radius</span>
        <select className="bg-bg px-2 py-2" value={mapConfig.blackMode} onChange={(event) => setMap({ blackMode: event.target.value as MapConfig["blackMode"] })}>
          <option value="digit-radius">Digit radius</option>
          <option value="off">Off</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Radius rule</span>
        <select className="bg-bg px-2 py-2" value={mapConfig.radiusRule} onChange={(event) => setMap({ radiusRule: event.target.value as MapConfig["radiusRule"] })}>
          <option value="digit/10">unit × digit / 10</option>
          <option value="digit/9">unit × digit / 9</option>
          <option value="unit">unit, ignoring the digit</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Black rotation {mapConfig.blackRotation}°</span>
        <input type="range" min={0} max={360} value={mapConfig.blackRotation} onChange={(event) => setMap({ blackRotation: Number(event.target.value) }, false)} />
      </label>
    </div>
  );
}

function MathTab() {
  const [strand, setStrand] = useState<StrandId>("red");
  const [factors, setFactors] = useState<string>("");
  const [op, setOp] = useState(fusionOps()[0]!);
  const keepFusion = useMoss((s) => s.keepFusion);
  const phase = useMoss((s) => s.mapConfig.phase);
  const text = MOSS60[strand];
  const freq = frequency(DIGITS[strand]);
  const max = Math.max(...freq, 1);
  const shift = bestShiftMatch(MOSS60.red, MOSS60.blue);
  const g = gcd(gcd(strandBig("red"), strandBig("blue")), strandBig("black"));
  const fused = fuse(op, phase);
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex gap-1">
        {(["red", "blue", "black"] as StrandId[]).map((id) => (
          <button key={id} type="button" className={`px-2 py-1 font-mono text-xs ${strand === id ? "bg-surface-2" : "text-muted"}`} onClick={() => setStrand(id)}>
            {strandLabel(id)}
          </button>
        ))}
      </div>
      <div className="flex h-16 items-end gap-1">
        {freq.map((count, digit) => (
          <div key={digit} className="flex flex-1 flex-col items-center gap-1">
            <div className="w-full bg-blue" style={{ height: `${(count / max) * 100}%` }} />
            <span className={`font-mono text-xs ${isPrimeDigit(digit) ? "text-select" : "text-muted"}`}>{digit}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">Gold digits are prime. Bar height is frequency inside the strand.</p>
      <p className="font-mono text-xs text-fg">gcd of all three strands · {g.toString()}</p>
      <p className="font-mono text-xs text-muted">
        Best RED/BLUE rotation matches {shift.matches} digits at shift {shift.shift}.
      </p>
      <button
        type="button"
        className="bg-surface-2 px-3 py-2 text-left text-sm"
        onClick={() => {
          const result = trialFactor(text);
          const factorText = result.factors.length ? result.factors.join(" × ") : "no factor under 100000";
          setFactors(`${factorText}${result.complete ? "" : " · cofactor remains"} · cofactor ${result.cofactor.slice(0, 24)}${result.cofactor.length > 24 ? "…" : ""}`);
        }}
      >
        Trial divide to 100,000
      </button>
      {factors && <p className="break-all font-mono text-xs text-ivory">{factors}</p>}
      <div>
        <p className="mb-1 font-mono text-xs text-muted">Repeated pairs</p>
        <p className="font-mono text-xs">{repeatedRuns(text).map((run) => `${run.text}×${run.count}`).join("  ") || "none"}</p>
      </div>
      <div>
        <p className="mb-1 font-mono text-xs text-muted">Palindromic substrings</p>
        <p className="font-mono text-xs text-muted">{findPalindromes(text).map((p) => p.text).join(" · ") || "none of length 4–8"}</p>
      </div>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-xs text-muted">Fusion — parents stay intact</span>
        <select className="bg-bg px-2 py-2" value={op} onChange={(event) => setOp(event.target.value as typeof op)}>
          {fusionOps().map((item) => (
            <option key={item} value={item}>
              {fuse(item).label}
            </option>
          ))}
        </select>
      </label>
      <p className="break-all font-mono text-xs leading-relaxed text-ivory">{fused.values.join(" ")}</p>
      <button type="button" className="bg-red px-3 py-2 text-bg" onClick={() => keepFusion(op)}>
        Seat fusion as radii
      </button>
    </div>
  );
}

function ScriptTab() {
  const scriptText = useMoss((s) => s.scriptText);
  const setScript = useMoss((s) => s.setScript);
  const runScript = useMoss((s) => s.runScript);
  const stepScript = useMoss((s) => s.stepScript);
  const log = useMoss((s) => s.scriptLog);
  const errors = useMoss((s) => s.scriptErrors);
  const pc = useMoss((s) => s.scriptPc);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-pretty text-muted">
        MOSS Geometry Script builds from the frozen strands. It does not run JavaScript.
      </p>
      <textarea
        value={scriptText}
        onChange={(event) => setScript(event.target.value)}
        spellCheck={false}
        className="h-64 w-full resize-y bg-bg p-2 font-mono text-xs leading-relaxed text-fg"
        aria-label="MOSS Geometry Script"
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="bg-blue px-3 py-2 text-bg" onClick={runScript}>
          Run
        </button>
        <button type="button" className="bg-surface-2 px-3 py-2" onClick={stepScript}>
          Step {pc}
        </button>
      </div>
      <div className="font-mono text-xs leading-relaxed">
        {scriptText.split("\n").slice(0, 8).map((line, index) => (
          <div key={index} className="truncate">
            {highlightParts(line).map((part, i) => (
              <span key={i} className={part.kind === "cmd" ? "text-blue" : part.kind === "num" ? "text-select" : part.kind === "key" ? "text-red" : "text-muted"}>
                {part.text}
              </span>
            ))}
          </div>
        ))}
      </div>
      {errors.length > 0 && (
        <ul className="font-mono text-xs text-red">
          {errors.map((error, index) => (
            <li key={index}>
              Line {error.line}: {error.message}
            </li>
          ))}
        </ul>
      )}
      <ul className="font-mono text-xs text-muted">
        {log.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

function InspectTab() {
  const doc = useMoss((s) => s.doc);
  const selection = useMoss((s) => s.selection);
  const precision = useMoss((s) => s.precision);
  const select = useMoss((s) => s.select);
  const entity = doc.entities.find((e) => e.id === selection[0]);
  if (!entity) {
    return (
      <div className="flex flex-col gap-2 text-sm text-muted">
        <p>Select a circle, node, chord or solid.</p>
        <p className="font-mono text-xs">{doc.entities.length} entities · unit {doc.unit}</p>
        <p className="font-mono text-xs">{PRESETS.find((p) => p.id === doc.presetId)?.blurb ?? doc.name}</p>
      </div>
    );
  }
  const num = (value: number) => value.toFixed(precision ? 8 : 3);
  const parents = entity.parents
    .map((id) => doc.entities.find((e) => e.id === id))
    .filter((e): e is Entity => Boolean(e));
  return (
    <div className="flex flex-col gap-2 font-mono text-xs">
      <p className="text-sm text-fg">{entity.type} · {entity.role ?? "free"}</p>
      <p className="text-muted">{entity.id}</p>
      <p>Layer {entity.layer}</p>
      <p>Generation {entity.generation}</p>
      <p>{entity.locked ? "Locked" : "Unlocked"} · {entity.source}</p>
      {entity.type === "point" && <p>{num(entity.x)} , {num(entity.y)}</p>}
      {entity.type === "circle" && (
        <p>
          centre {num(entity.cx)} , {num(entity.cy)} · r {num(entity.r)}
        </p>
      )}
      {entity.type === "segment" && (
        <p>
          {num(entity.x1)} , {num(entity.y1)} → {num(entity.x2)} , {num(entity.y2)}
        </p>
      )}
      {entity.strandIndex != null && <p>Strand index {entity.strandIndex}</p>}
      {entity.digitValue != null && <p>Digit {entity.digitValue}</p>}
      {entity.latticeIndex != null && <p>Seat {entity.latticeIndex}</p>}
      {entity.axialQ != null && <p>Axial {entity.axialQ}, {entity.axialR}</p>}
      {entity.multiplicity != null && <p>Parents at this node {entity.multiplicity}</p>}
      {entity.type === "point" && <p>Radius from origin {num(Math.hypot(entity.x, entity.y))}</p>}
      {parents.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-muted">Parents</p>
          {parents.map((parent) => (
            <button key={parent.id} type="button" className="text-left text-blue" onClick={() => select([parent.id])}>
              {parent.type} {parent.role ?? parent.id}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CheckTab() {
  const checks = useMemo(() => runIntegrity(), []);
  const passed = checks.filter((c) => c.pass).length;
  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-sm text-fg">
        {passed}/{checks.length} holding
      </p>
      <ul className="flex flex-col gap-2">
        {checks.map((check) => (
          <li key={check.id} className="border border-line px-2 py-2">
            <p className={`text-sm ${check.pass ? "text-fg" : "text-red"}`}>{check.pass ? "Pass" : "Fail"} · {check.label}</p>
            <p className="font-mono text-xs text-muted">{check.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
