import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight } from "lucide-react";
import canonical from "../../research/datasets/canonical.json";
import controls from "../../research/datasets/controls.json";
import registry from "../../research/conjectures/registry.json";
import canonicalUrl from "../../research/datasets/canonical.json?url&no-inline";
import controlsUrl from "../../research/datasets/controls.json?url&no-inline";
import certificateUrl from "../../research/certificates/moss-prime-pair.json?url&no-inline";
import allCertificatesUrl from "../../research/certificates/prime-windows.json?url&no-inline";
import leanUrl from "../../research/proofs/Moss60.lean?url&no-inline";
import surveyUrl from "../../research/datasets/base-survey.json?url&no-inline";
import familyUrl from "../../research/datasets/family.json?url&no-inline";
import attractorsUrl from "../../research/datasets/noninvertible.json?url&no-inline";
import paperUrl from "../../research/papers/MOSS60_Project_Axiom.pdf?url&no-inline";
import archiveUrl from "../../research/publications/MOSS60_Zenodo_Package.zip?url&no-inline";
import { point, recurrence, windowAt, wrap } from "./maths";
import "./observatory.css";

type Strand = keyof typeof canonical.strands;
const strands: Strand[] = ["red", "blue", "black"];
const widths = Array.from({ length: 59 }, (_, i) => i + 2);
const positions = Array.from({ length: 60 }, (_, i) => i);
const names = { red: "Moss Red", blue: "Moss Blue", black: "Black / Fibonacci" };
const files = [
  [paperUrl, "Research manuscript · PDF", "MOSS60_Project_Axiom.pdf"],
  [archiveUrl, "Publication package · ZIP", "MOSS60_Zenodo_Package.zip"],
  [canonicalUrl, "Canonical strands and prime atlas · JSON", "canonical.json"],
  [certificateUrl, "Moss Prime Pair certificates · JSON", "moss-prime-pair.json"],
  [allCertificatesUrl, "All primality certificates · JSON", "prime-windows.json"],
  [controlsUrl, "Control populations · JSON", "controls.json"],
  [surveyUrl, "Exhaustive base survey · JSON", "base-survey.json"],
  [familyUrl, "Recurrence family experiment · JSON", "family.json"],
  [attractorsUrl, "Noninvertible control experiment · JSON", "noninvertible.json"],
  [leanUrl, "Kernel proofs · Lean", "Moss60.lean"],
];

function Ring({
  strand,
  start,
  direction,
  width,
  onSelect,
}: {
  strand: Strand;
  start: number;
  direction: number;
  width: number;
  onSelect: (i: number) => void;
}) {
  const data = canonical.strands[strand];
  const active = new Set(Array.from({ length: width }, (_, i) => wrap(start + direction * i, 60)));
  const opposite = (start + 30) % 60;
  const a = point(start, 147);
  const b = point(opposite, 147);
  return (
    <svg
      viewBox="0 0 360 360"
      className="axiom-ring"
      role="img"
      aria-label={`Sixty loci on the ${names[strand]} ring. Selected locus ${start} and opposite locus ${opposite}.`}
    >
      <title>{`${names[strand]} position ring`}</title>
      {[147, 112, 71].map((r) => (
        <circle key={r} cx={180} cy={180} r={r} className="axiom-guide" />
      ))}
      {Array.from({ length: 6 }, (_, i) => {
        const vertex = point(i * 10, 71);
        return (
          <circle key={i} cx={vertex.x} cy={vertex.y} r={71} className="axiom-guide axiom-petal" />
        );
      })}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="axiom-diameter" />
      {positions.map((i) => {
        const p = point(i, 147);
        return (
          <g key={i} onClick={() => onSelect(i)} className="axiom-locus">
            <title>{`Locus ${i}, digit ${data.digits[i]}`}</title>
            <circle
              cx={p.x}
              cy={p.y}
              r={8}
              className={
                i === start
                  ? "axiom-selected"
                  : i === opposite
                    ? "axiom-opposite"
                    : active.has(i)
                      ? "axiom-active"
                      : "axiom-unselected"
              }
            />
            <text x={p.x} y={Number(p.y) + 3} textAnchor="middle">
              {data.digits[i]}
            </text>
          </g>
        );
      })}
      <text x={180} y={175} textAnchor="middle" className="axiom-ring-number">
        {start} ↔ {opposite}
      </text>
      <text x={180} y={197} textAnchor="middle">
        {data.digits[start]} + {data.digits[opposite]} ≡ 0 (mod 10)
      </text>
    </svg>
  );
}

function Atlas() {
  const [strand, setStrand] = useState<Strand>("red");
  const [start, setStart] = useState(56);
  const [direction, setDirection] = useState(1);
  const [width, setWidth] = useState(60);
  const data = canonical.strands[strand];
  const hits = canonical.windows[strand];
  const reading = windowAt(data.digits, start, direction, width);
  const proven = hits.some(([i, d, w]) => i === start && d === direction && w === width);
  const residues = [2n, 3n, 5n, 7n, 11n].map((p) => `${p} → ${BigInt(reading) % p}`);
  const fullHits = hits.filter(([, , size]) => size === 60);
  const windowHits = new Set(
    hits.filter(([, d, w]) => d === direction && w === width).map(([i]) => i),
  );
  const heatmap = widths.map(
    (size) => hits.filter(([, d, w]) => d === direction && w === size).length,
  );
  return (
    <section className="axiom-section" id="atlas" data-strand={strand}>
      <div className="axiom-section-head">
        <h2>Living Prime Atlas</h2>
        <p>Every start locus, both directions, widths 2–60. Leading-zero windows are excluded.</p>
      </div>
      <div className="axiom-tabs" aria-label="Strand">
        {strands.map((s) => (
          <button key={s} type="button" aria-pressed={strand === s} onClick={() => setStrand(s)}>
            {names[s]}
          </button>
        ))}
      </div>
      <div className="axiom-split">
        <Ring
          strand={strand}
          start={start}
          direction={direction}
          width={width}
          onSelect={setStart}
        />
        <div className="axiom-card">
          <h3>Bidirectional scanner</h3>
          <div className="axiom-controls">
            <label>
              Start locus
              <select value={start} onChange={(e) => setStart(Number(e.target.value))}>
                {positions.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </label>
            <label>
              Direction
              <select value={direction} onChange={(e) => setDirection(Number(e.target.value))}>
                <option value={1}>CW (+1)</option>
                <option value={-1}>CCW (−1)</option>
              </select>
            </label>
            <label>
              Width
              <select value={width} onChange={(e) => setWidth(Number(e.target.value))}>
                {widths.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
          <output className="axiom-number" aria-live="polite">
            {reading}
          </output>
          <p className="axiom-result" data-proven={proven}>
            {reading[0] === "0"
              ? "Excluded · leading zero"
              : proven
                ? "Proven prime · certificate verified"
                : BigInt(reading) === 1n
                  ? "Unit"
                  : "Composite · excluded by exact scan"}
          </p>
          <div className="axiom-meta">Residues&nbsp; {residues.join(" · ")}</div>
          <p>
            {hits.length} certified hits across{" "}
            {canonical.eligibleCounts[strand].toLocaleString("en-AU")} eligible readings.
          </p>
          <div className="axiom-tabs">
            {fullHits.map(([i, d, , n]) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setStart(Number(i));
                  setDirection(Number(d));
                  setWidth(60);
                }}
              >
                {d === 1 ? "Moss Prime I ↗" : "Moss Prime II ↗"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <h3 className="axiom-chart-title">Prime density by width</h3>
      <div className="axiom-heat" aria-label="Certified hit counts by width">
        {widths.map((n, i) => (
          <button
            key={n}
            type="button"
            onClick={() => setWidth(n)}
            aria-pressed={width === n}
            className={heatmap[i] ? "axiom-hit" : ""}
            title={`${n} digits: ${heatmap[i]} hits`}
            aria-label={`${n} digits, ${heatmap[i]} prime hits`}
          >
            {n}
            <small>{heatmap[i]}</small>
          </button>
        ))}
      </div>
      <h3 className="axiom-chart-title">Start loci for {width}-digit readings</h3>
      <div className="axiom-heat" aria-label="Certified prime positions">
        {positions.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStart(i)}
            aria-pressed={start === i}
            className={windowHits.has(i) ? "axiom-hit" : ""}
            aria-label={`Locus ${i}${windowHits.has(i) ? ", proven prime" : ""}`}
          >
            {i}
          </button>
        ))}
      </div>
    </section>
  );
}

function MatrixLab() {
  const [instruction, setInstruction] = useState({
    base: "10",
    a: "1",
    b: "1",
    cycle: "1,2,3,5,7",
    phase: "1",
    steps: "30",
  });
  const [input, setInput] = useState(instruction);
  const [error, setError] = useState("");
  const base = Number(input.base);
  const result = recurrence(
    base,
    [Number(input.a), Number(input.b)],
    input.cycle.split(",").map(Number),
    Number(input.phase),
    Number(input.steps),
  );
  const fields = {
    base: "Base",
    a: "Seed x₀",
    b: "Seed x₁",
    cycle: "Multiplier cycle",
    phase: "Zero-based phase",
    steps: "Steps",
  };
  return (
    <section className="axiom-section" id="laboratory">
      <div className="axiom-section-head">
        <h2>Matrix laboratory</h2>
        <p>Explore pair dynamics in bases 2–36. The phase advances after each matrix acts.</p>
      </div>
      <div className="axiom-split">
        <form
          className="axiom-card"
          onSubmit={(event) => {
            event.preventDefault();
            const number = /^-?\d{1,6}$/;
            const values = instruction.cycle.split(",").map((t) => t.trim());
            const b = Number(instruction.base);
            const p = Number(instruction.phase);
            const steps = Number(instruction.steps);
            if (
              [
                instruction.a,
                instruction.b,
                instruction.base,
                instruction.phase,
                instruction.steps,
                ...values,
              ].every((n) => number.test(n)) &&
              b >= 2 &&
              b <= 36 &&
              p >= 0 &&
              p < values.length &&
              values.length <= 32 &&
              steps >= 1 &&
              steps <= 1000
            ) {
              setInput(instruction);
              setError("");
            } else
              setError(
                "Use integral inputs, base 2–36, 1–32 multipliers, a valid phase and 1–1,000 steps.",
              );
          }}
        >
          <h3>Generalised base explorer</h3>
          <div className="axiom-controls">
            {(Object.keys(fields) as Array<keyof typeof fields>).map((k) => (
              <label key={k}>
                {fields[k]}
                <input
                  value={instruction[k]}
                  onChange={(e) => setInstruction({ ...instruction, [k]: e.target.value })}
                  inputMode={k === "cycle" ? "text" : "numeric"}
                />
              </label>
            ))}
          </div>
          <button type="submit" className="axiom-primary">
            Run recurrence
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
        <div className="axiom-card" aria-live="polite">
          <h3>Transfer product · mod {base}</h3>
          <div className="axiom-matrix" aria-label={`Matrix ${result.matrix.flat().join(", ")}`}>
            {result.matrix.flat().map((v, i) => (
              <span key={i}>{v}</span>
            ))}
          </div>
          <p>
            Final pair ({result.end.join(", ")}).{" "}
            {result.period === null
              ? "No phase-state return within the step budget."
              : `Minimal phase-state period ${result.period}.`}
          </p>
          <p className="axiom-number">
            {result.digits.map((n) => n.toString(36).toUpperCase()).join("")}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Observatory() {
  const [model, setModel] = useState<keyof typeof controls.models>("opposition");
  const selected = controls.models[model];
  return (
    <main className="axiom">
      <header className="axiom-top">
        <Link to="/">
          <ArrowLeft size={16} /> MOSS60 Studio
        </Link>
        <a href="#archive">
          Research downloads <ArrowUpRight size={15} />
        </a>
      </header>
      <div className="axiom-shell">
        <div className="axiom-hero">
          <p className="axiom-eyebrow">MOSS60 / PROJECT AXIOM</p>
          <h1>
            Research
            <br />
            Observatory
          </h1>
          <p>Tom Moss · Blue $nake Studio, Australia</p>
          <div className="axiom-summary">
            <div>
              <strong>60</strong>
              <span>loci per strand</span>
            </div>
            <div>
              <strong>788</strong>
              <span>certified prime windows</span>
            </div>
            <div>
              <strong>2</strong>
              <span>full-length red primes</span>
            </div>
          </div>
        </div>
        <nav className="axiom-nav" aria-label="Research sections">
          <a href="#atlas">Prime atlas</a>
          <a href="#strands">Strands</a>
          <a href="#laboratory">Matrix lab</a>
          <a href="#statistics">Statistics</a>
          <a href="#registry">Proofs</a>
          <a href="#archive">Archive</a>
        </nav>
        <Atlas />
        <section className="axiom-section" id="strands">
          <div className="axiom-section-head">
            <h2>Modular symmetry</h2>
            <p>
              Compare the canonical zero-based sequences and their full stabilizers under index
              rotations, reflections and multiplication by digit units.
            </p>
          </div>
          <div className="axiom-strands">
            {strands.map((s) => {
              const strand = canonical.strands[s];
              return (
                <article key={s} className="axiom-card" data-strand={s}>
                  <h3>{names[s]}</h3>
                  <p className="axiom-number">{strand.digits}</p>
                  <dl>
                    <dt>Seeds / phase</dt>
                    <dd>
                      ({strand.seeds.join(", ")}) / {strand.phase}
                    </dd>
                    <dt>Multiplier cycle</dt>
                    <dd>{strand.schedule.join(", ")}</dd>
                    <dt>Minimal digit period</dt>
                    <dd>{strand.period}</dd>
                    <dt>Rotation + digit unit</dt>
                    <dd>{strand.symmetry.map(([, k, u]) => `+${k} × ${u}`).join(" · ")}</dd>
                    <dt>Reflection</dt>
                    <dd>None in the tested action</dd>
                  </dl>
                </article>
              );
            })}
          </div>
          <p>
            All three strands negate across the diameter and have digit sum 280. The strongest exact
            digit agreements across rotations and reflections are{" "}
            {canonical.relations.redblue.bestDihedralMatches}/60 for Red and Blue,{" "}
            {canonical.relations.redblack.bestDihedralMatches}/60 for Red and Black, and{" "}
            {canonical.relations.blueblack.bestDihedralMatches}/60 for Blue and Black.
          </p>
        </section>
        <MatrixLab />
        <section className="axiom-section" id="statistics">
          <div className="axiom-section-head">
            <h2>Statistical significance</h2>
            <p>
              999 complete-ring shuffles per model. Each ring is scanned in both directions as a
              unit.
            </p>
          </div>
          <div className="axiom-tabs" aria-label="Control model">
            <button
              type="button"
              aria-pressed={model === "opposition"}
              onClick={() => setModel("opposition")}
            >
              Preserve opposition
            </button>
            <button
              type="button"
              aria-pressed={model === "permutation"}
              onClick={() => setModel("permutation")}
            >
              Shuffle digit multiset
            </button>
          </div>
          <div className="axiom-strands">
            {controls.metrics.map((metric, i) => (
              <article className="axiom-card" key={metric}>
                <h3>{metric}</h3>
                <p>
                  Observed {controls.observed[i]} · {selected.exceed[i]} of 999 controls met or
                  exceeded this count.
                </p>
                <progress max={999} value={selected.exceed[i]} aria-label={metric} />
                <p className="axiom-meta">
                  Monte Carlo p {selected.raw[i].toFixed(3)} · Holm-adjusted p{" "}
                  {selected.holm[i].toFixed(3)}
                </p>
              </article>
            ))}
          </div>
          <p>
            The comparison is exploratory because the historical selection process is unknown.
            Neither control supports a claim of unusual prime richness for RED60.
          </p>
        </section>
        <section className="axiom-section" id="registry">
          <div className="axiom-section-head">
            <h2>Evidence and proofs</h2>
            <p>Follow each result to its proof method, experiment or counterexample.</p>
          </div>
          {registry.map((claim) => (
            <details className="axiom-proof" key={claim.id}>
              <summary>
                <span>{claim.title}</span>
                <small>{claim.status}</small>
              </summary>
              <p>{claim.detail}</p>
              {claim.status === "FORMALLY PROVEN" && (
                <a href={leanUrl} download="Moss60.lean">
                  Download Lean proof source
                </a>
              )}
            </details>
          ))}
        </section>
        <section className="axiom-section" id="archive">
          <div className="axiom-section-head">
            <h2>Research archive</h2>
            <p>Version 0.1.0 · Publication candidate · Proposed nomenclature</p>
          </div>
          <ol className="axiom-timeline">
            <li>
              <time dateTime="2026-12-04">4 December 2026</time> Reconstructed strands, checked Lean
              proofs and verified the full prime atlas.
            </li>
            <li>
              <time dateTime="2026-12-04">4 December 2026</time> Completed matched controls,
              manuscript and repository publication package.
            </li>
          </ol>
          <div className="axiom-downloads">
            {files.map(([url, label, filename]) => (
              <a key={filename} href={url} download={filename}>
                {label}
                <ArrowDownToLine size={16} />
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
