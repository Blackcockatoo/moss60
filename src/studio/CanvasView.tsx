import { useEffect, useRef, useState } from "react";
import { paletteFor } from "@/moss/palette";
import { useLab } from "@/core/lab-store";
import { useMoss } from "@/moss/store";
import type { Entity, LayerId } from "@/moss/types";
import { arcPoints, clientToWorld, entityBounds, fitView, hitTest, projectWire, snapWorld } from "@/moss/view";

function useInk() {
  return paletteFor(useLab((s) => s.theme));
}

interface Arm {
  x: number;
  y: number;
  px: number;
  py: number;
}

export function CanvasView() {
  const ref = useRef<HTMLDivElement>(null);
  const doc = useMoss((s) => s.doc);
  const view = useMoss((s) => s.view);
  const tool = useMoss((s) => s.tool);
  const selection = useMoss((s) => s.selection);
  const layers = useMoss((s) => s.layers);
  const showDigits = useMoss((s) => s.showDigits);
  const showCenters = useMoss((s) => s.showCenters);
  const showGrid = useMoss((s) => s.showGrid);
  const playback = useMoss((s) => s.playback);
  const highlight = useMoss((s) => s.highlight);
  const snap = useMoss((s) => s.snap);
  const epoch = useMoss((s) => s.viewEpoch);
  const setView = useMoss((s) => s.setView);
  const select = useMoss((s) => s.select);
  const addPoint = useMoss((s) => s.addPoint);
  const addCircle = useMoss((s) => s.addCircle);
  const addSegment = useMoss((s) => s.addSegment);
  const beginGesture = useMoss((s) => s.beginGesture);
  const previewTranslate = useMoss((s) => s.previewTranslate);
  const endGesture = useMoss((s) => s.endGesture);
  const setHighlight = useMoss((s) => s.setHighlight);
  const ink = useInk();

  const [size, setSize] = useState({ w: 1100, h: 700 });
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [awaiting, setAwaiting] = useState<{ x: number; y: number } | null>(null);
  const [draft, setDraft] = useState<{ x: number; y: number } | null>(null);
  const [readout, setReadout] = useState<string | null>(null);
  const arm = useRef<Arm | null>(null);
  const pan = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const moving = useRef<{ x: number; y: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; k: number } | null>(null);
  const space = useRef(false);
  const measure = useRef<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const rect = el.getBoundingClientRect();
      setSize({ w: Math.max(1, rect.width), h: Math.max(1, rect.height) });
    };
    apply();
    const obs = new ResizeObserver(apply);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const turn = useMoss.getState().view.turn;
    const fitted = fitView(entityBounds(useMoss.getState().doc, turn), rect.width, rect.height);
    setView({ ...fitted, turn });
  }, [epoch, setView]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const current = useMoss.getState().view;
      const rect = el.getBoundingClientRect();
      const before = clientToWorld(event.clientX, event.clientY, rect, current);
      const factor = event.deltaY < 0 ? 1.085 : 1 / 1.085;
      const k = Math.min(28, Math.max(0.05, current.k * factor));
      const sx = event.clientX - rect.left - rect.width / 2;
      const sy = event.clientY - rect.top - rect.height / 2;
      setView({ k, cx: before.x - sx / k, cy: before.y + sy / k });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [setView]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.code === "Space") space.current = true;
    };
    const up = (event: KeyboardEvent) => {
      if (event.code === "Space") space.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const visibleStep = playback == null ? doc.steps.length - 1 : playback;

  const shown = (entity: Entity) => {
    if (!entity.visible || entity.step > visibleStep) return false;
    if (!layers[entity.layer]) return false;
    if (!showCenters && entity.type === "point" && entity.role === "center" && !entity.isIntersection) return false;
    return true;
  };

  function toWorld(event: { clientX: number; clientY: number }) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return clientToWorld(event.clientX, event.clientY, rect, useMoss.getState().view);
  }

  function magnet(point: { x: number; y: number }) {
    if (!useMoss.getState().snap) return point;
    const tol = 14 / useMoss.getState().view.k;
    return snapWorld(useMoss.getState().doc, point.x, point.y, tol);
  }

  function commitConstruction(start: { x: number; y: number }, end: { x: number; y: number }) {
    const a = magnet(start);
    const b = magnet(end);
    if (tool === "compass") {
      const r = Math.hypot(b.x - a.x, b.y - a.y);
      if (r > useMoss.getState().doc.unit * 0.02) addCircle(a.x, a.y, r);
    }
    if (tool === "line") {
      if (Math.hypot(b.x - a.x, b.y - a.y) > 1e-6) addSegment(a.x, a.y, b.x, b.y);
    }
  }

  function onClickPoint(point: { x: number; y: number }, shift: boolean) {
    const tol = 12 / useMoss.getState().view.k;
    const hit = hitTest(useMoss.getState().doc, point.x, point.y, tol, visibleStep);
    if (tool === "select") {
      if (hit) {
        select([hit.id], shift);
        if (hit.strandIndex != null) setHighlight(hit.strandIndex);
      } else {
        select([]);
      }
      return;
    }
    if (tool === "point") {
      const p = magnet(point);
      addPoint(p.x, p.y);
      return;
    }
    if (tool === "measure") {
      if (!hit || hit.type !== "point") {
        setReadout("Pick a registered point");
        return;
      }
      if (!measure.current) {
        measure.current = hit.id;
        setReadout("Pick a second point");
        select([hit.id]);
        return;
      }
      const a = useMoss.getState().doc.entities.find((e) => e.id === measure.current);
      if (a?.type === "point" && hit.type === "point") {
        const dx = hit.x - a.x;
        const dy = hit.y - a.y;
        const dist = Math.hypot(dx, dy);
        const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        setReadout(`Distance ${dist.toFixed(4)} · angle ${deg.toFixed(2)}° · Δ ${dx.toFixed(3)}, ${dy.toFixed(3)}`);
        select([a.id, hit.id]);
      }
      measure.current = null;
    }
  }

  return (
    <div
      ref={ref}
      className={`relative min-w-0 flex-1 touch-none ${showGrid ? "stage" : "stage nogrid"}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.current.size === 2) {
          const [a, b] = [...pointers.current.values()];
          pinch.current = { dist: Math.hypot(a!.x - b!.x, a!.y - b!.y), k: useMoss.getState().view.k };
          pan.current = null;
          return;
        }
        const world = toWorld(event);
        const place = magnet(world);
        arm.current = { x: event.clientX, y: event.clientY, px: place.x, py: place.y };
        const panMode = event.button === 1 || tool === "pan" || space.current || (tool === "select" && event.button === 0);
        if (tool === "select" && event.button === 0) {
          const tol = 12 / useMoss.getState().view.k;
          const hit = hitTest(useMoss.getState().doc, world.x, world.y, tol, visibleStep);
          if (hit) {
            arm.current = { ...arm.current, px: world.x, py: world.y };
            onClickPoint(world, event.shiftKey);
            pan.current = null;
            return;
          }
        }
        if (panMode && tool !== "translate" && tool !== "compass" && tool !== "line" && tool !== "point") {
          const current = useMoss.getState().view;
          pan.current = { x: event.clientX, y: event.clientY, cx: current.cx, cy: current.cy };
          return;
        }
        if (tool === "translate" && useMoss.getState().selection.length > 0) {
          beginGesture();
          moving.current = { x: place.x, y: place.y };
        }
      }}
      onPointerMove={(event) => {
        if (pointers.current.has(event.pointerId)) {
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        }
        if (pinch.current && pointers.current.size >= 2) {
          const [a, b] = [...pointers.current.values()];
          const dist = Math.hypot(a!.x - b!.x, a!.y - b!.y);
          const k = Math.min(28, Math.max(0.05, pinch.current.k * (dist / Math.max(8, pinch.current.dist))));
          setView({ k });
          return;
        }
        const world = toWorld(event);
        setHover(world);
        if (pan.current) {
          const dx = event.clientX - pan.current.x;
          const dy = event.clientY - pan.current.y;
          const k = useMoss.getState().view.k;
          setView({ cx: pan.current.cx - dx / k, cy: pan.current.cy + dy / k });
          return;
        }
        if (moving.current) {
          const place = magnet(world);
          previewTranslate(place.x - moving.current.x, place.y - moving.current.y);
          return;
        }
        if (arm.current && (tool === "compass" || tool === "line")) {
          const moved = Math.hypot(event.clientX - arm.current.x, event.clientY - arm.current.y) > 5;
          if (moved || awaiting) setDraft(magnet(world));
        }
      }}
      onPointerUp={(event) => {
        pointers.current.delete(event.pointerId);
        if (pointers.current.size < 2) pinch.current = null;
        const start = arm.current;
        arm.current = null;
        const wasPan = pan.current;
        pan.current = null;
        const wasMove = moving.current;
        moving.current = null;
        if (wasMove) endGesture();
        const moved = start ? Math.hypot(event.clientX - start.x, event.clientY - start.y) > 5 : false;
        if (wasPan && !moved && tool === "select") select([]);
        if (!start || wasPan) {
          setDraft(null);
          return;
        }
        const end = magnet(toWorld(event));
        if (tool === "compass" || tool === "line") {
          if (awaiting) {
            commitConstruction(awaiting, end);
            setAwaiting(null);
            setDraft(null);
            return;
          }
          if (moved) {
            commitConstruction({ x: start.px, y: start.py }, end);
            setDraft(null);
            return;
          }
          setAwaiting({ x: start.px, y: start.py });
          setDraft(null);
          return;
        }
        if (!moved && (tool === "select" || tool === "point" || tool === "measure")) {
          if (tool !== "select") onClickPoint({ x: start.px, y: start.py }, event.shiftKey);
        }
        setDraft(null);
      }}
      onPointerCancel={() => {
        pointers.current.clear();
        pinch.current = null;
        pan.current = null;
        if (moving.current) useMoss.getState().cancelGesture();
        moving.current = null;
        arm.current = null;
        setDraft(null);
      }}
    >
      <svg width={size.w} height={size.h} role="img" aria-label="Construction plane" className="block h-full w-full">
        <g transform={`translate(${size.w / 2} ${size.h / 2}) scale(${view.k} ${-view.k}) translate(${-view.cx} ${-view.cy})`}>
          <line x1={-18 / view.k} y1={0} x2={18 / view.k} y2={0} stroke={ink.guide} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <line x1={0} y1={-18 / view.k} x2={0} y2={18 / view.k} stroke={ink.guide} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {doc.entities.filter(shown).map((entity) => (
            <EntityShape
              key={entity.id}
              entity={entity}
              selected={selection.includes(entity.id)}
              highlighted={highlight != null && entity.strandIndex === highlight}
              turn={view.turn}
              k={view.k}
              showDigits={showDigits || selection.includes(entity.id) || (highlight != null && entity.strandIndex === highlight)}
            />
          ))}
          {awaiting && (tool === "compass" || tool === "line") && draft && (
            <DraftShape tool={tool} start={awaiting} end={draft} />
          )}
          {!awaiting && draft && arm.current && (tool === "compass" || tool === "line") && (
            <DraftShape tool={tool} start={{ x: arm.current.px, y: arm.current.py }} end={draft} />
          )}
          {hover && snap && <circle cx={magnet(hover).x} cy={magnet(hover).y} r={4 / view.k} fill="none" stroke={ink.select} strokeWidth={1} vectorEffect="non-scaling-stroke" />}
        </g>
      </svg>
      <div className="pointer-events-none absolute bottom-3 left-3 max-w-sm font-mono text-xs text-muted">
        <div>
          {awaiting ? "Second point sets the radius or the end" : readout ?? coord(hover)}
        </div>
      </div>
    </div>
  );
}

function coord(point: { x: number; y: number } | null) {
  if (!point) return "Origin at the crosshair";
  return `${point.x.toFixed(2)} , ${point.y.toFixed(2)}`;
}

function DraftShape({ tool, start, end }: { tool: string; start: { x: number; y: number }; end: { x: number; y: number } }) {
  const ink = useInk();
  if (tool === "compass") {
    const r = Math.hypot(end.x - start.x, end.y - start.y);
    return <circle cx={start.x} cy={start.y} r={r} fill="none" stroke={ink.red} strokeOpacity={0.7} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />;
  }
  return <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={ink.blue} strokeOpacity={0.8} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />;
}

function EntityShape({
  entity,
  selected,
  highlighted,
  turn,
  k,
  showDigits,
}: {
  entity: Entity;
  selected: boolean;
  highlighted: boolean;
  turn: number;
  k: number;
  showDigits: boolean;
}) {
  const ink = useInk();
  const color = ink.layer[entity.layer as LayerId] ?? ink.neutral;
  const select = selected || highlighted;
  if (entity.type === "circle") {
    return (
      <g>
        {entity.layer === "black" && (
          <circle cx={entity.cx} cy={entity.cy} r={entity.r} fill="none" stroke={ink.bg} strokeWidth={3.4} vectorEffect="non-scaling-stroke" strokeDasharray={entity.dashed ? "5 6" : undefined} />
        )}
        <circle
          cx={entity.cx}
          cy={entity.cy}
          r={entity.r}
          fill="none"
          stroke={select ? ink.select : color}
          strokeWidth={select ? 2 : entity.role === "guide" ? 1 : 1.2}
          strokeOpacity={entity.role === "chord" ? 0.9 : entity.layer === "guide" ? 0.75 : 0.95}
          strokeDasharray={entity.dashed ? "5 6" : undefined}
          vectorEffect="non-scaling-stroke"
        />
        {showDigits && entity.digitValue != null && entity.role === "lattice" && (
          <g transform={`translate(${entity.cx} ${entity.cy}) scale(${1 / k} ${-1 / k})`}>
            <text textAnchor="middle" dominantBaseline="central" fill={ink.ivory} fontSize={11} fontFamily="IBM Plex Mono, monospace">
              {entity.digitValue}
            </text>
          </g>
        )}
      </g>
    );
  }
  if (entity.type === "segment") {
    return (
      <line
        x1={entity.x1}
        y1={entity.y1}
        x2={entity.x2}
        y2={entity.y2}
        stroke={select ? ink.select : color}
        strokeWidth={select ? 2 : entity.role === "chord" ? 0.85 : 1.15}
        strokeOpacity={entity.role === "chord" ? 0.72 : 0.95}
        vectorEffect="non-scaling-stroke"
      />
    );
  }
  if (entity.type === "point") {
    const node = entity.isIntersection || entity.role === "intersection";
    const fill = node ? ink.node : color;
    return (
      <g>
        <circle cx={entity.x} cy={entity.y} r={(node ? 3.1 : 2.4) / k} fill={select ? ink.select : fill} stroke={ink.bg} strokeWidth={0.8 / k} />
      </g>
    );
  }
  if (entity.type === "arc") {
    const pts = arcPoints(entity.cx, entity.cy, entity.r, entity.a0, entity.sweep)
      .map((p) => `${p.x},${p.y}`)
      .join(" ");
    return <polyline points={pts} fill="none" stroke={select ? ink.select : color} strokeWidth={1.45} vectorEffect="non-scaling-stroke" />;
  }
  if (entity.type === "polygon") {
    const pts = entity.points.map((p) => `${p.x},${p.y}`).join(" ");
    return <polygon points={pts} fill="none" stroke={select ? ink.select : color} strokeWidth={1.15} vectorEffect="non-scaling-stroke" />;
  }
  if (entity.type === "wire") {
    const projected = projectWire(entity, turn);
    return (
      <g>
        {entity.edges.map(([a, b], index) => {
          const p = projected[a];
          const q = projected[b];
          if (!p || !q) return null;
          return (
            <line
              key={`${entity.id}-${index}`}
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              stroke={select ? ink.select : color}
              strokeWidth={1.15}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        {entity.label && (
          <g transform={`translate(${entity.offsetX} ${entity.offsetY - entity.scale * 1.8}) scale(${1 / k} ${-1 / k})`}>
            <text textAnchor="middle" fill={ink.guide} fontSize={11} fontFamily="IBM Plex Sans, sans-serif">
              {entity.label}
            </text>
          </g>
        )}
      </g>
    );
  }
  return null;
}
