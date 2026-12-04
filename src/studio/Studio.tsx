import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Circle,
  CircleDot,
  Copy,
  Crosshair,
  Download,
  Eraser,
  FlipHorizontal,
  Hand,
  Hexagon,
  Lock,
  Minus,
  MousePointer2,
  Move,
  PanelRight,
  Pause,
  Play,
  Redo2,
  RotateCw,
  Ruler,
  SkipBack,
  Spline,
  Undo2,
  Waypoints,
} from "lucide-react";
import { CanvasView } from "@/studio/CanvasView";
import { HarmonicStage } from "@/studio/HarmonicStage";
import { StageSwitch } from "@/studio/LabPanel";
import { SidePanel } from "@/studio/SidePanel";
import { documentToSvg, downloadText, pointsToCsv } from "@/moss/export";
import { PRESETS } from "@/moss/presets";
import { loadStoredProject, saveStoredProject, useMoss } from "@/moss/store";
import { useLab } from "@/core/lab-store";
import type { ToolId } from "@/moss/types";
import { entityBounds, fitView } from "@/moss/view";

const TOOLS: { id: ToolId; label: string; key: string; icon: typeof MousePointer2 }[] = [
  { id: "select", label: "Select", key: "V", icon: MousePointer2 },
  { id: "pan", label: "Pan", key: "H", icon: Hand },
  { id: "point", label: "Point", key: "P", icon: CircleDot },
  { id: "compass", label: "Compass", key: "C", icon: Circle },
  { id: "line", label: "Line", key: "L", icon: Minus },
  { id: "translate", label: "Move", key: "T", icon: Move },
  { id: "measure", label: "Measure", key: "M", icon: Ruler },
];

export function Studio() {
  const doc = useMoss((s) => s.doc);
  const view = useMoss((s) => s.view);
  const tool = useMoss((s) => s.tool);
  const setTool = useMoss((s) => s.setTool);
  const loadPreset = useMoss((s) => s.loadPreset);
  const undo = useMoss((s) => s.undo);
  const redo = useMoss((s) => s.redo);
  const playback = useMoss((s) => s.playback);
  const setPlayback = useMoss((s) => s.setPlayback);
  const setView = useMoss((s) => s.setView);
  const panelOpen = useMoss((s) => s.panelOpen);
  const setPanelOpen = useMoss((s) => s.setPanelOpen);
  const status = useMoss((s) => s.status);
  const selection = useMoss((s) => s.selection);
  const snap = useMoss((s) => s.snap);
  const theme = useLab((s) => s.theme);
  const stage = useLab((s) => s.stage);
  const phase = useLab((s) => s.t);
  const setPhase = useLab((s) => s.patch);
  const setShow = useMoss((s) => s.setShow);
  const eraseSelection = useMoss((s) => s.eraseSelection);
  const lockSelection = useMoss((s) => s.lockSelection);
  const duplicate = useMoss((s) => s.duplicate);
  const rotate60 = useMoss((s) => s.rotate60);
  const reflect = useMoss((s) => s.reflect);
  const scaleHalf = useMoss((s) => s.scaleHalf);
  const intersect = useMoss((s) => s.intersect);
  const runOp = useMoss((s) => s.runOp);
  const replaceDoc = useMoss((s) => s.replaceDoc);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadStoredProject();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => saveStoredProject(), 400);
    return () => window.clearTimeout(id);
  }, [doc]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if ((event.metaKey || event.ctrlKey) && key === "y") {
        event.preventDefault();
        redo();
        return;
      }
      const found = TOOLS.find((item) => item.key.toLowerCase() === key);
      if (found && !event.metaKey && !event.ctrlKey) setTool(found.id);
      if (key === "f") fit();
      if (key === "escape") useMoss.getState().select([]);
      if (key === "backspace" || key === "delete") {
        event.preventDefault();
        eraseSelection();
      }
      if (key === "+" || key === "=") setView({ k: Math.min(28, useMoss.getState().view.k * 1.15) });
      if (key === "-" || key === "_") setView({ k: Math.max(0.05, useMoss.getState().view.k / 1.15) });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [eraseSelection, redo, setTool, setView, undo]);

  useEffect(() => {
    if (!playing) return;
    if (reduced) {
      setPlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      const state = useMoss.getState();
      const last = state.doc.steps.length - 1;
      const current = state.playback == null ? last : state.playback;
      if (current >= last) {
        setPlaying(false);
        return;
      }
      state.setPlayback(current + 1);
    }, 700);
    return () => window.clearInterval(id);
  }, [playing, reduced]);

  function fit() {
    const stage = document.querySelector("[data-stage]");
    const rect = stage?.getBoundingClientRect();
    const width = rect?.width || 800;
    const height = rect?.height || 600;
    const turn = useMoss.getState().view.turn;
    const next = fitView(entityBounds(useMoss.getState().doc, turn), width, height);
    setView({ ...next, turn });
  }

  const last = Math.max(0, doc.steps.length - 1);
  const stepIndex = playback == null ? last : playback;
  const step = doc.steps[stepIndex];
  const hasWire = doc.entities.some((entity) => entity.type === "wire");
  const zoom = `${Math.round(view.k * 100)}%`;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg text-fg" data-theme={theme}>
      <header className="z-40 flex h-12 shrink-0 items-center gap-2 border-b border-line px-3">
        <div className="font-mono text-sm tracking-wide">
          MOSS<span className="text-red">60</span>
        </div>
        <div className="hidden font-mono text-xs text-muted sm:block">GENESIS</div>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Construction</span>
          <select
            className="w-full truncate bg-surface px-2 py-1 text-sm"
            value={doc.presetId ?? "moss"}
            onChange={(event) => loadPreset(event.target.value)}
          >
            {PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
        </label>
        <span className="hidden font-mono text-xs tabular-nums text-muted md:inline">{zoom}</span>
        <IconButton label="Undo" onClick={undo}>
          <Undo2 className="size-4" />
        </IconButton>
        <IconButton label="Redo" onClick={redo}>
          <Redo2 className="size-4" />
        </IconButton>
        <IconButton label="Fit construction" onClick={fit}>
          <Crosshair className="size-4" />
        </IconButton>
        <IconButton label="Export SVG" onClick={() => downloadText("moss60.svg", documentToSvg(doc, view.turn), "image/svg+xml")}>
          <Download className="size-4" />
        </IconButton>
        <IconButton label={panelOpen ? "Hide inspector" : "Show inspector"} onClick={() => setPanelOpen(!panelOpen)}>
          <PanelRight className="size-4" />
        </IconButton>
      </header>
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-line px-2 py-1">
        <StageSwitch />
        <Link to="/research" className="ml-auto flex shrink-0 items-center px-3 font-mono text-xs text-fg hover:bg-surface-2">
          Research
        </Link>
      </div>

      <div className="flex min-h-0 flex-1">
        <nav className="flex w-12 shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-surface py-2" aria-label="Tools">
          {TOOLS.map((item) => {
            const Icon = item.icon;
            const on = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={`${item.label} (${item.key})`}
                aria-label={item.label}
                aria-pressed={on}
                onClick={() => setTool(item.id)}
                className={`mx-auto flex size-11 items-center justify-center ${on ? "bg-surface-2 text-select" : "text-muted"}`}
              >
                <Icon className="size-4" />
              </button>
            );
          })}
        </nav>
        <div data-stage className="flex min-w-0 flex-1">
          {stage === "plane" ? <CanvasView /> : <HarmonicStage />}
        </div>
        <aside
          className={
            panelOpen
              ? "fixed inset-x-0 bottom-0 top-12 z-30 flex min-h-0 flex-col bg-bg lg:static lg:inset-auto lg:z-auto lg:w-80 lg:shrink-0"
              : "hidden lg:flex lg:w-80 lg:shrink-0 lg:flex-col"
          }
        >
          <SidePanel />
        </aside>
      </div>

      <footer className="z-40 flex min-w-0 shrink-0 flex-col gap-2 border-t border-line bg-surface px-3 py-2">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Rewind construction" onClick={() => { setPlaying(false); setPlayback(0); }} className="text-muted">
            <SkipBack className="size-4" />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause construction" : "Play construction"}
            className="text-fg"
            onClick={() => {
              if (reduced) {
                setPlayback(Math.min(last, stepIndex + 1));
                return;
              }
              if (stepIndex >= last) setPlayback(0);
              setPlaying((value) => !value);
            }}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <input
            aria-label="Construction step"
            type="range"
            min={0}
            max={last}
            value={stepIndex}
            onChange={(event) => {
              setPlaying(false);
              setPlayback(Number(event.target.value));
            }}
            className="min-w-0 flex-1"
          />
          <span className="hidden font-mono text-xs tabular-nums text-muted sm:inline">
            {stepIndex + 1}/{doc.steps.length || 1}
          </span>
        </div>
        {stage !== "plane" && (
          <label className="flex items-center gap-2 font-mono text-xs text-muted">
            Phase
            <input
              type="range"
              min={0}
              max={628}
              value={Math.round(phase * 100)}
              aria-label="Harmonic phase"
              onChange={(event) => setPhase({ t: Number(event.target.value) / 100, playing: false })}
              className="min-w-0 flex-1"
            />
          </label>
        )}
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 truncate text-sm">
            <span className="text-fg">{step?.label ?? "Plane"}</span>
            {step?.detail && <span className="text-muted"> — {step.detail}</span>}
          </p>
          <p className="hidden truncate font-mono text-xs text-muted lg:block">{status}</p>
        </div>
        <div className="scroll-thin flex min-w-0 gap-1 overflow-x-auto">
          <Op label="Intersect" icon={Spline} onClick={() => intersect()} />
          <Op label="Nodes ≥3" icon={Waypoints} onClick={() => intersect({ mode: "multiplicity", minParents: 3 })} />
          <Op label="Connect" icon={Hexagon} onClick={() => runOp("connect")} disabled={selection.length < 2} />
          <Op label="Midpoint" icon={CircleDot} onClick={() => runOp("mid")} disabled={selection.length < 2} />
          <Op label="Bisector" icon={Minus} onClick={() => runOp("bisect")} disabled={selection.length < 2} />
          <Op label="Circumcircle" icon={Circle} onClick={() => runOp("circum")} disabled={selection.length < 3} />
          <Op label="Hull" icon={Hexagon} onClick={() => runOp("hull")} disabled={selection.length < 3} />
          <Op label="Invert" icon={Crosshair} onClick={() => runOp("invert")} disabled={selection.length < 1} />
          <Op label="Recurse" icon={Spline} onClick={() => runOp("recurse")} />
          <Op label="Rotate 60°" icon={RotateCw} onClick={rotate60} disabled={selection.length < 1} />
          <Op label="Reflect" icon={FlipHorizontal} onClick={reflect} disabled={selection.length < 1} />
          <Op label="Half scale" icon={Circle} onClick={scaleHalf} disabled={selection.length < 1} />
          <Op label="Duplicate" icon={Copy} onClick={duplicate} disabled={selection.length < 1} />
          <Op label="Lock" icon={Lock} onClick={lockSelection} disabled={selection.length < 1} />
          <Op label="Erase" icon={Eraser} onClick={eraseSelection} disabled={selection.length < 1} />
          <Op label={snap ? "Snap on" : "Snap off"} icon={Crosshair} onClick={() => setShow({ snap: !snap })} />
          <Op label="JSON" icon={Download} onClick={() => downloadText("moss60.json", useMoss.getState().toJson(), "application/json")} />
          <Op label="CSV" icon={Download} onClick={() => downloadText("moss60.csv", pointsToCsv(doc), "text/csv")} />
          <Op label="Open" icon={Download} onClick={() => fileRef.current?.click()} />
        </div>
        {hasWire && (
          <label className="flex items-center gap-2 font-mono text-xs text-muted">
            Turn {Math.round((view.turn * 180) / Math.PI)}°
            <input
              type="range"
              min={0}
              max={628}
              value={Math.round(view.turn * 100)}
              aria-label="Rotate projection"
              onChange={(event) => setView({ turn: Number(event.target.value) / 100 })}
              className="min-w-0 flex-1"
            />
            <button
              type="button"
              className="text-fg"
              onClick={() => {
                if (reduced) {
                  setView({ turn: view.turn + Math.PI / 12 });
                  return;
                }
                const start = performance.now();
                const origin = view.turn;
                const tick = (now: number) => {
                  const t = Math.min(1, (now - start) / 2400);
                  setView({ turn: origin + t * Math.PI * 2 });
                  if (t < 1) requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
              }}
            >
              Spin
            </button>
          </label>
        )}
      </footer>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          try {
            const data = JSON.parse(await file.text()) as {
              format?: string;
              document?: typeof doc;
              op?: string;
              isolation?: string;
              weights?: { red: number; blue: number; black: number };
              time?: { a: number; b: number; c: number; alpha: number; beta: number; gamma: number };
              overrides?: Record<string, { visible: boolean; radiusScale: number; phase: number; direction: 1 | -1; speed: number }>;
              entities?: unknown;
            };
            if (data.format === "moss60-harmonic") {
              useLab.getState().patch({
                op: (data.op as never) ?? useLab.getState().op,
                isolation: (data.isolation as never) ?? useLab.getState().isolation,
                weights: data.weights ?? useLab.getState().weights,
                time: data.time ?? useLab.getState().time,
                overrides: data.overrides ?? {},
                stage: data.document ? "plane" : "harmonics",
              });
              if (data.document && Array.isArray(data.document.entities)) replaceDoc(data.document, "Harmonic construction imported");
              return;
            }
            const next = data.document ?? (data as unknown as typeof doc);
            if (next && Array.isArray(next.entities)) replaceDoc(next, "Project imported");
          } catch {
            useMoss.setState({ status: "That file is not a MOSS60 project" });
          }
          event.target.value = "";
        }}
      />
    </div>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="flex size-11 items-center justify-center text-muted">
      {children}
    </button>
  );
}

function Op({
  label,
  onClick,
  disabled,
  icon: Icon,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  icon: typeof Circle;
}) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className="flex shrink-0 items-center gap-1 bg-bg px-2 py-2 text-xs text-fg">
      <Icon className="size-3.5 text-muted" />
      {label}
    </button>
  );
}
