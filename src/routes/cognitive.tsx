import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { evaluate, AXES } from "../../agent-runtime/core.mjs";

export const Route = createFileRoute("/cognitive")({ component: CognitiveDesk });
const systems = [
  ["GENESIS", "Offline numerical evolution"], ["IMMUNE", "Evidence and integrity"],
  ["SYNAPSE", "Signed agent contributions"], ["REFLEX", "Failure recognition"],
  ["PRISM", "Typed reasoning graphs"], ["MNEMOSYNE", "Associative memory"],
  ["AION", "Temporal comparisons"], ["LOGOS", "Bounded orchestration"],
] as const;
const example = {
  domain: "synthetic-demo", title: "Recover a service", severity: 0.6,
  brief: Object.fromEntries(AXES.map((axis: string) => [axis, "Illustrative fixture; no real-world action."])),
  options: [
    { name: "Verified recovery", allowed: true, benefit: 0.85, evidence: 0.9, risk: 0.2, cost: 0.3 },
    { name: "Untested rollout", allowed: true, benefit: 0.65, evidence: 0.35, risk: 0.7, cost: 0.4 },
    { name: "Unauthorized change", allowed: false, benefit: 1, evidence: 1, risk: 0, cost: 0 },
  ],
};
type Demo = { selected: string | null; ranked: {name: string; allowed: boolean; robust: number}[] };
function CognitiveDesk() {
  const [status, setStatus] = useState("Checking endpoint…");
  const [severity, setSeverity] = useState(0.6);
  const [demo, setDemo] = useState<Demo | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    // Relative to the application base, including path-prefixed development previews.
    const url = new URL("api/moss60", window.location.href.replace(/\/$/, ""));
    fetch(url, { signal: controller.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error("HTTP");
        const data = await r.json();
        setStatus(data.configured ? "Cloud configuration present · authenticated integrity check required" : "Cloud endpoint available · ledger setup required");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("Cloud endpoint not verified"); });
    return () => controller.abort();
  }, []);
  return (
    <main className="min-h-dvh bg-bg text-fg p-5 sm:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
          <div><p className="font-mono text-xs text-muted tracking-widest">MOSS60 / CLOUD 0.12</p><h1 className="text-3xl sm:text-5xl font-semibold">Cognitive architecture</h1></div>
          <Link to="/" className="border border-line rounded-md px-4 py-2 text-sm">Geometry studio</Link>
        </header>
        <section className="rounded-lg border border-line p-5 space-y-3">
          <h2 className="font-mono text-sm tracking-wide">HOSTED AGENT SERVICE</h2>
          <p role="status" className="text-sm">{status}</p>
          <p className="text-sm text-muted">18 protected read tools · PostgreSQL ledger · signed contributions · separate operator credentials.</p>
          <code className="block text-sm break-all">POST /api/moss60</code>
          <p className="text-xs text-muted">The dashboard never collects API tokens or accesses protected records. Integrate the API from a trusted client host.</p>
        </section>
        <section aria-label="Cognitive systems" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {systems.map(([name, description]) => <article key={name} className="rounded-lg border border-line p-4 bg-surface"><h2 className="font-mono text-sm text-red">{name}</h2><p className="mt-2 text-sm text-muted">{description}</p></article>)}
        </section>
        <section className="rounded-lg border border-line p-5 space-y-4">
          <h2 className="text-xl font-semibold">Strategic rehearsal · local demonstration</h2>
          <p className="text-sm text-muted">A synthetic example using the shared strategic kernel, not a live AI benchmark or protected-memory session.</p>
          <label className="block text-sm">Stress severity: {severity.toFixed(2)}
            <input className="block w-full mt-2" type="range" min="0" max="1" step=".05" value={severity} onChange={(e) => { setSeverity(Number(e.target.value)); setDemo(null); }} />
          </label>
          <button type="button" className="rounded-md border border-red px-4 py-2 font-medium" onClick={() => setDemo(evaluate({...example, severity}, []) as Demo)}>Run synthetic rehearsal</button>
          {demo && <div aria-live="polite" className="space-y-2"><p>Advisory selection: <strong>{demo.selected ?? "Abstain"}</strong></p>{demo.ranked.map((row) => <div key={row.name} className="flex justify-between gap-3 border-t border-line py-2 text-sm"><span>{row.name}</span><span>{row.allowed ? row.robust.toFixed(3) : "Blocked"}</span></div>)}</div>}
        </section>
      </div>
    </main>
  );
}
