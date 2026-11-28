import { useEffect, useRef, useState } from "react";
import { useLab } from "@/core/lab-store";
import { paint, prepare, prepKey, type Prepared } from "@/studio/draw-harmonic";

export function HarmonicStage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const cache = useRef<Prepared | null>(null);
  const [reduced, setReduced] = useState(false);
  const playing = useLab((s) => s.playing);
  const stage = useLab((s) => s.stage);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const draw = () => {
      const state = useLab.getState();
      const key = prepKey(state);
      if (!cache.current || cache.current.key !== key) cache.current = prepare(state);
      const ctx = canvas.getContext("2d");
      if (!ctx || !cache.current) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      paint(ctx, cache.current, state, state.t, w, h, dpr);
    };
    draw();
    const obs = new ResizeObserver(draw);
    obs.observe(canvas);
    const unsub = useLab.subscribe(draw);
    return () => {
      unsub();
      obs.disconnect();
    };
  }, [stage]);

  useEffect(() => {
    if (!playing || reduced) return;
    let last = performance.now();
    let frame = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      useLab.getState().advance(dt);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced]);

  return (
    <canvas
      ref={ref}
      className="block h-full w-full"
      aria-label="Harmonic construction"
    />
  );
}

export async function exportHarmonicPng(transparent: boolean): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const dpr = 2;
  const w = 1400;
  const h = 1400;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const state = useLab.getState();
  const prepared = prepare({ ...state, theme: transparent ? "vector" : state.theme });
  paint(ctx, prepared, { ...state, theme: transparent ? "vector" : state.theme }, state.t, w, h, dpr);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("png");
  return blob;
}
