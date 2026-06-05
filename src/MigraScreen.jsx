import React, { useState, useMemo, useEffect, useRef } from "react";
import Papa from "papaparse";

import { DB, EXAMPLE } from "./data/components.js";
import { POLYMERS, SIMULANTS, SCENARIOS } from "./data/substrate.js";
import { FRAMEWORKS } from "./data/frameworks.js";
import { evaluate } from "./lib/evaluate.js";

/* ---------------------------------------------------------------------------
   THEME — NUtec Digital Ink brand style guide
   Colors: colors_and_type.css + tokens/colors.css
   Font:   'Helvetica Neue', Helvetica, Arial, sans-serif (system stack)
   Sidebar gradient: rgb(5,39,103) → #3a0647
--------------------------------------------------------------------------- */
function useFonts() {} // Helvetica Neue is a system font — no injection needed

const C = {
  // Surfaces
  bg:       "#f0f2f5",
  panel:    "#ffffff",
  panel2:   "#f7f8fa",
  line:     "#dde1e7",
  lineSoft: "#edf0f4",
  // Text
  ink:      "#1a1a1a",
  dim:      "#5f6b7a",
  dimmer:   "#9ca3af",
  // NUtec brand (tokens/colors.css)
  accent:      "#1b6ec2",   // --nutec-primary
  primaryDark: "#1861ac",   // --nutec-primary-dark
  // Status (tokens/colors.css)
  pass:  "#26b050",         // --nutec-success
  marg:  "#d97706",         // amber warning
  fail:  "#dc3545",         // --nutec-error
  cmr:   "#7c3aed",         // purple CMR flag
  amber: "#d97706",
  // Sidebar gradient (navigation.css)
  sidebarFrom: "rgb(5,39,103)",
  sidebarTo:   "#3a0647",
};
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const STYLE = `
.ms-root *{box-sizing:border-box}
.ms-root{background:${C.bg};color:${C.ink};font-family:${SANS};
  min-height:100vh;font-size:14px;line-height:1.5}
.ms-h{font-family:${SANS};font-weight:700;letter-spacing:-0.01em}
.ms-panel{background:${C.panel};border:1px solid ${C.line};border-radius:8px;
  box-shadow:0 1px 3px rgba(0,0,0,0.06)}
.ms-label{font-size:11px;letter-spacing:.08em;text-transform:uppercase;
  color:${C.dim};font-weight:600}
.ms-input,.ms-select{background:#fff;border:1px solid #d0d5dd;color:${C.ink};
  border-radius:6px;padding:7px 9px;font-family:${SANS};font-size:13px;width:100%;
  transition:border-color .15s,box-shadow .15s}
.ms-input:focus,.ms-select:focus{outline:none;border-color:${C.accent};
  box-shadow:0 0 0 3px rgba(27,110,194,0.15)}
.ms-btn{background:#fff;border:1px solid #d0d5dd;color:#374151;border-radius:6px;
  padding:7px 13px;font-family:${SANS};font-size:13px;cursor:pointer;transition:.12s;
  font-weight:500}
.ms-btn:hover{border-color:${C.accent};color:${C.accent};background:#f0f6ff}
.ms-btn.pri{background:${C.accent};color:#fff;border-color:${C.primaryDark};font-weight:600}
.ms-btn.pri:hover{background:${C.primaryDark};border-color:${C.primaryDark}}
.ms-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:999px;
  font-size:11px;letter-spacing:.03em;border:1.5px solid;font-weight:600}
.ms-tag{cursor:pointer;padding:5px 13px;border-radius:999px;border:1px solid #d0d5dd;
  font-size:12.5px;background:#fff;color:#374151;transition:.12s;font-weight:500}
.ms-tag.on{background:${C.accent};color:#fff;border-color:${C.primaryDark};font-weight:600}
.ms-tag:hover{border-color:${C.accent};color:${C.accent}}
table.ms-tbl{border-collapse:collapse;width:100%;font-size:13px}
.ms-tbl th{font-family:${SANS};font-weight:600;text-align:left;color:${C.dim};
  font-size:11px;letter-spacing:.06em;text-transform:uppercase;padding:9px 10px;
  border-bottom:2px solid ${C.line};background:${C.panel2}}
.ms-tbl td{padding:8px 10px;border-bottom:1px solid ${C.lineSoft};vertical-align:middle}
.ms-tbl tr:hover td{background:#f5f8ff}
.ms-num{font-variant-numeric:tabular-nums}
.ms-sub{color:${C.dim};font-size:12px}
.ms-x{color:${C.dimmer};cursor:pointer;font-size:15px;line-height:1;font-weight:400}
.ms-x:hover{color:${C.fail}}
.ms-bar{height:6px;border-radius:4px;background:#e5e7eb;overflow:hidden}
.ms-bar>div{height:100%;border-radius:4px}
details>summary{cursor:pointer;list-style:none}
details>summary::-webkit-details-marker{display:none}
input[type=number]::-webkit-inner-spin-button{opacity:.35}
/* NUtec top bar */
.ms-topbar{background:linear-gradient(135deg,${C.sidebarFrom} 0%,${C.sidebarTo} 100%);
  padding:14px 24px;display:flex;justify-content:space-between;align-items:center;
  flex-wrap:wrap;gap:12px}
.ms-content{padding:20px 24px}
`;

const STATUS = {
  pass: { c: C.pass, t: "PASS" },
  marg: { c: C.marg, t: "WATCH" },
  fail: { c: C.fail, t: "FAIL" },
  cmr:  { c: C.cmr, t: "CMR ✕" },
};
function fmt(x, p = 3) {
  if (x == null || isNaN(x)) return "—";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a < 1e-3 || a >= 1e5) return x.toExponential(2);
  return Number(x.toFixed(p)).toString();
}
function Field({ label, children, hint }) {
  return (
    <label style={{ display: "block" }}>
      <div className="ms-label" style={{ marginBottom: 5 }}>{label}</div>
      {children}
      {hint && <div className="ms-sub" style={{ marginTop: 3 }}>{hint}</div>}
    </label>
  );
}

export default function MigraScreen() {
  useFonts();
  const [rows, setRows] = useState(EXAMPLE);
  const [coatWeight, setCoatWeight] = useState(8);
  const [cureMode, setCureMode] = useState("worstCase");
  const [residualPct, setResidualPct] = useState(2);
  const [tier, setTier] = useState("both");
  const [frameworks, setFrameworks] = useState(["swiss", "eupia", "nestle", "german"]);
  const [scenario, setScenario] = useState("cap");
  const [substrate, setSubstrate] = useState({ printSide: SCENARIOS.cap.printSide, layers: SCENARIOS.cap.layers.map(l => ({ ...l })) });
  const [contact, setContact] = useState({ simulant: SCENARIOS.cap.simulant, tempC: SCENARIOS.cap.tempC, timeDays: SCENARIOS.cap.timeDays, areaMode: "default6", printAreaDm2: 1.2, fillMassKg: 0.5 });
  const [dbOpen, setDbOpen] = useState(false);
  const [dbFilter, setDbFilter] = useState("");
  const fileRef = useRef(null);

  function applyScenario(key) {
    setScenario(key);
    if (key === "custom") return;
    const s = SCENARIOS[key];
    setSubstrate({ printSide: s.printSide, layers: s.layers.map(l => ({ ...l })) });
    setContact(c => ({ ...c, simulant: s.simulant, tempC: s.tempC, timeDays: s.timeDays, areaMode: s.areaMode }));
  }

  const result = useMemo(() => evaluate({ rows, coatWeight, cureMode, residualPct, substrate, contact, tier, frameworks }),
    [rows, coatWeight, cureMode, residualPct, substrate, contact, tier, frameworks]);

  function worstStatus(r) {
    const order = { pass: 0, marg: 1, fail: 2, cmr: 3 };
    let w = "pass";
    for (const fk of frameworks) { const s = r.verdicts[fk]?.status; if (order[s] > order[w]) w = s; }
    return w;
  }
  const tally = useMemo(() => {
    const t = { pass: 0, marg: 0, fail: 0, cmr: 0 };
    result.rows.forEach(r => { t[worstStatus(r)]++; });
    return t;
  }, [result, frameworks]);

  function addRow(seed) {
    setRows(rs => [...rs, { id: "r" + Date.now() + Math.random().toString(36).slice(2, 6),
      func: seed?.func || "monomer", name: seed?.name || "", cas: seed?.cas || "", mw: seed?.mw || "", cmr: seed?.cmr ?? null, sml: seed?.sml ?? null, wtPct: seed?.wtPct ?? "", note: seed?.note || "" }]);
  }
  function updateRow(id, k, v) { setRows(rs => rs.map(r => r.id === id ? { ...r, [k]: v } : r)); }
  function removeRow(id) { setRows(rs => rs.filter(r => r.id !== id)); }

  function exportFormulaCSV() {
    const data = rows.map(r => ({ function: r.func, name: r.name, cas: r.cas, mw: r.mw, wt_pct: r.wtPct, cmr: r.cmr || "", sml_mgkg: r.sml ?? "", note: r.note || "" }));
    download("formula.csv", Papa.unparse(data));
  }
  function exportResultsCSV() {
    const data = [];
    result.rows.forEach(r => frameworks.forEach(fk => {
      const v = r.verdicts[fk];
      data.push({ component: r.name, function: r.func, cas: r.cas, wt_pct: r.wtPct, cmr: r.cmr || "",
        framework: FRAMEWORKS[fk].label, tier1_mgkg: fmt(r.t1_mgkg), tier2_mgkg: r.t2_mgkg == null ? "" : fmt(r.t2_mgkg),
        governing_mgkg: fmt(r.M), limit_mgkg: v.limit, ratio: v.ratio == null ? "" : fmt(v.ratio), status: STATUS[v.status].t, basis: v.reason });
    }));
    download("migration_results.csv", Papa.unparse(data));
  }
  function importCSV(e) {
    const f = e.target.files?.[0]; if (!f) return;
    Papa.parse(f, { header: true, skipEmptyLines: true, complete: (res) => {
      const mapped = res.data.map((d, i) => ({ id: "imp" + i + Date.now(),
        func: (d.function || d.func || "monomer").toLowerCase().trim(),
        name: d.name || d.component || "", cas: d.cas || "", mw: d.mw || "",
        wtPct: d.wt_pct || d.wtpct || d.wt || "", cmr: (d.cmr || "").trim() || null,
        sml: d.sml_mgkg !== undefined && d.sml_mgkg !== "" ? Number(d.sml_mgkg) : null, note: d.note || "" }));
      if (mapped.length) setRows(mapped);
    }});
    e.target.value = "";
  }
  function download(name, text) {
    const blob = new Blob([text], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
  }

  const totalWt = rows.reduce((a, r) => a + (Number(r.wtPct) || 0), 0);

  return (
    <div className="ms-root">
      <style>{STYLE}</style>

      {/* NUtec branded top bar */}
      <div className="ms-topbar">
        <div>
          <div className="ms-h" style={{ fontSize: 22, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em" }}>
            Migra<span style={{ color: "#7dd3fc" }}>Screen</span>
            <span style={{ fontSize: 11, fontWeight: 400, color: "rgba(255,255,255,0.55)", marginLeft: 10, letterSpacing: ".06em", textTransform: "uppercase" }}>by NUtec Digital Ink</span>
          </div>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, marginTop: 2, maxWidth: 600 }}>
            Tier-1 worst-case + Tier-2 Piringer diffusion screening for free-radical UV/LED inkjet inks on food-contact packaging.
            Screening &amp; prioritisation only — not a compliance determination.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="ms-btn" style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", color: "#fff" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.22)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.12)"}
            onClick={() => setRows(EXAMPLE)}>Load example</button>
          <button className="ms-btn" style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", color: "#fff" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.22)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.12)"}
            onClick={() => fileRef.current?.click()}>Import CSV</button>
          <input ref={fileRef} type="file" accept=".csv" onChange={importCSV} style={{ display: "none" }} />
          <button className="ms-btn" style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.25)", color: "#fff" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.22)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.12)"}
            onClick={exportFormulaCSV}>Export formula</button>
          <button className="ms-btn pri" onClick={exportResultsCSV}>Export results</button>
        </div>
      </div>

      <div className="ms-content">
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 320px", gap: 14, alignItems: "start" }}>
        {/* LEFT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>

          {/* Formula */}
          <div className="ms-panel" style={{ padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div className="ms-h" style={{ fontSize: 15, fontWeight: 700 }}>1 · Ink formula</div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span className="ms-sub">Σ wt {fmt(totalWt, 1)}%</span>
                <button className="ms-btn" onClick={() => setDbOpen(o => !o)}>+ from database</button>
                <button className="ms-btn" onClick={() => addRow()}>+ custom row</button>
              </div>
            </div>

            {dbOpen && (
              <div className="ms-panel" style={{ background: C.panel2, padding: 10, marginBottom: 10 }}>
                <input className="ms-input" placeholder="Filter database (name / CAS / function)…" value={dbFilter}
                  onChange={e => setDbFilter(e.target.value)} style={{ marginBottom: 8 }} />
                <div style={{ maxHeight: 220, overflow: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
                  {DB.filter(d => (d.name + d.cas + d.func).toLowerCase().includes(dbFilter.toLowerCase())).map((d, i) => (
                    <div key={i} onClick={() => addRow({ ...d, wtPct: "" })}
                      style={{ display: "flex", justifyContent: "space-between", gap: 8, padding: "6px 8px", borderRadius: 6, cursor: "pointer", border: `1px solid ${C.lineSoft}` }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = C.accent}
                      onMouseLeave={e => e.currentTarget.style.borderColor = C.lineSoft}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</div>
                        <div className="ms-sub">{d.func} · CAS {d.cas} · MW {d.mw}</div>
                      </div>
                      {d.cmr && <span className="ms-chip" style={{ color: C.cmr, borderColor: C.cmr, alignSelf: "center" }}>{d.cmr}</span>}
                    </div>
                  ))}
                </div>
                <div className="ms-sub" style={{ marginTop: 6 }}>Click to add. Extend the list in <code>src/data/components.js</code>.</div>
              </div>
            )}

            <div style={{ overflowX: "auto" }}>
              <table className="ms-tbl">
                <thead><tr>
                  <th>Function</th><th style={{ minWidth: 200 }}>Component</th><th>CAS</th><th>MW</th>
                  <th>wt %</th><th>SML</th><th>Hazard</th><th></th>
                </tr></thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.id}>
                      <td>
                        <select className="ms-select" style={{ padding: "4px 6px", fontSize: 11 }} value={r.func} onChange={e => updateRow(r.id, "func", e.target.value)}>
                          {["photoinitiator", "synergist", "monomer", "oligomer", "additive", "pigment"].map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                      </td>
                      <td><input className="ms-input" style={{ padding: "4px 6px", fontSize: 11.5 }} value={r.name} onChange={e => updateRow(r.id, "name", e.target.value)} placeholder="name" /></td>
                      <td><input className="ms-input" style={{ padding: "4px 6px", fontSize: 11, width: 92 }} value={r.cas} onChange={e => updateRow(r.id, "cas", e.target.value)} /></td>
                      <td><input className="ms-input ms-num" style={{ padding: "4px 6px", fontSize: 11, width: 62 }} value={r.mw} onChange={e => updateRow(r.id, "mw", e.target.value)} /></td>
                      <td><input className="ms-input ms-num" style={{ padding: "4px 6px", fontSize: 11, width: 58 }} value={r.wtPct} onChange={e => updateRow(r.id, "wtPct", e.target.value)} /></td>
                      <td><input className="ms-input ms-num" style={{ padding: "4px 6px", fontSize: 11, width: 58 }} value={r.sml ?? ""} placeholder="—" onChange={e => updateRow(r.id, "sml", e.target.value === "" ? null : Number(e.target.value))} /></td>
                      <td>
                        <select className="ms-select" style={{ padding: "4px 6px", fontSize: 10.5, width: 92 }} value={r.cmr || ""} onChange={e => updateRow(r.id, "cmr", e.target.value || null)}>
                          <option value="">none</option><option value="Repr.1B">Repr.1B</option><option value="Muta.1B">Muta.1B</option><option value="Carc.1B">Carc.1B</option>
                        </select>
                      </td>
                      <td><span className="ms-x" onClick={() => removeRow(r.id)}>✕</span></td>
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td colSpan={8} className="ms-sub" style={{ padding: 14 }}>No components. Add from the database or import a CSV.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          {/* Results */}
          <div className="ms-panel" style={{ padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <div className="ms-h" style={{ fontSize: 15, fontWeight: 700 }}>4 · Migration prediction</div>
              <div style={{ display: "flex", gap: 6 }}>
                {Object.entries(tally).map(([k, n]) => n > 0 && (
                  <span key={k} className="ms-chip" style={{ color: STATUS[k].c, borderColor: STATUS[k].c }}>{STATUS[k].t} {n}</span>
                ))}
              </div>
            </div>
            <div className="ms-sub" style={{ marginBottom: 10 }}>
              Wall to food: {result.printSideFood ? "direct contact (no barrier)" : result.hasBarrier ? "functional barrier present → through-migration ≈ 0" : `${fmt(result.wallUm, 0)} µm ${result.wallPoly || ""}`}
              {" · "}S/V {fmt(result.svRatio, 2)} dm²/kg · simulant ×{result.sev} (Tier-2 Dp)
            </div>

            <div style={{ overflowX: "auto" }}>
              <table className="ms-tbl">
                <thead><tr>
                  <th style={{ minWidth: 180 }}>Component</th>
                  <th>Avail.</th>
                  <th>T1 mg/kg</th>
                  {tier !== "tier1" && <th>T2 mg/kg</th>}
                  {frameworks.map(fk => <th key={fk} title={FRAMEWORKS[fk].label}>{fk}</th>)}
                </tr></thead>
                <tbody>
                  {result.rows.map(r => (
                    <tr key={r.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 200, display: "inline-block" }}>{r.name || <span className="ms-sub">unnamed</span>}</span>
                          {r.cmr && <span className="ms-chip" style={{ color: C.cmr, borderColor: C.cmr, fontSize: 9.5 }}>{r.cmr}</span>}
                        </div>
                        <div className="ms-sub">{r.func} · {fmt(r.wtPct, 1)}%</div>
                      </td>
                      <td className="ms-num ms-sub">{fmt(r.avail * 100, 1)}%</td>
                      <td className="ms-num">{fmt(r.t1_mgkg)}</td>
                      {tier !== "tier1" && <td className="ms-num" style={{ color: r.useT2 ? C.ink : C.dimmer }}>{r.t2_mgkg == null ? "n/a" : fmt(r.t2_mgkg)}</td>}
                      {frameworks.map(fk => {
                        const v = r.verdicts[fk]; const st = STATUS[v.status];
                        return (
                          <td key={fk} title={`${v.reason}\nlimit ${v.limit} mg/kg${v.ratio != null ? " · ratio " + fmt(v.ratio) : ""}`}>
                            <span className="ms-chip" style={{ color: st.c, borderColor: st.c }}>{st.t}</span>
                            {v.ratio != null && <div className="ms-num ms-sub" style={{ marginTop: 2 }}>×{fmt(v.ratio, 2)}</div>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {frameworks.some(fk => FRAMEWORKS[fk].oml) && (
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span className="ms-label">Overall migration (Σ governing) vs OML 60 mg/kg</span>
                  <span className="ms-num" style={{ color: result.omlSum > 60 ? C.fail : result.omlSum > 30 ? C.marg : C.pass }}>{fmt(result.omlSum, 2)} mg/kg</span>
                </div>
                <div className="ms-bar"><div style={{ width: Math.min(100, result.omlSum / 60 * 100) + "%", background: result.omlSum > 60 ? C.fail : result.omlSum > 30 ? C.marg : C.pass }} /></div>
                <div className="ms-sub" style={{ marginTop: 4 }}>OML applies to the plastic substrate itself; for an external print on a barrier (can/glass) it is informational.</div>
              </div>
            )}
          </div>

          {/* Methodology */}
          <details className="ms-panel" style={{ padding: 14 }}>
            <summary className="ms-h" style={{ fontSize: 14, fontWeight: 700, color: C.accent }}>▸ Methodology &amp; assumptions</summary>
            <div className="ms-sub" style={{ marginTop: 10, lineHeight: 1.7 }}>
              <b style={{ color: C.ink }}>Tier 1 (worst case):</b> mass/area = coat-weight(g/m²) × wt% → mg/dm²; ×100% (worst case) or, in <i>full-cure</i> mode, reactive monomer/oligomer reduced to the residual-unreacted %. Photoinitiators, synergists &amp; additives stay fully available because curing does not consume them. Migration mg/kg = mg/dm² × S/V ratio (default 6 dm²/kg).<br/><br/>
              <b style={{ color: C.ink }}>Tier 2 (diffusion):</b> Piringer upper-bound Dp = 10⁴·exp(Aₚ − 10454/T) cm²/s, Aₚ = A′ₚ − 0.1351·M^⅔ + 0.003·M − τ/T, with a heuristic simulant severity multiplier for swelling. Through-wall release uses a 1-D finite-difference solution (reflective outer face, perfect-sink food face) as a function of Fourier number Fo = D·t/L². A barrier layer (Al / glass / EVOH) sets through-migration ≈ 0.<br/><br/>
              <b style={{ color: C.cmr }}>CMR handling:</b> substances flagged Carc/Muta/Repr 1A/1B are not eligible for the Swiss / German / EuPIA / Nestlé / EU positive lists and are marked <b>CMR ✕</b> regardless of modelled level — the 10 ppb non-evaluated threshold does not rescue them. Behind a functional barrier they downgrade to WATCH pending barrier verification.<br/><br/>
              <b style={{ color: C.amber }}>Limits:</b> where an established EU 10/2011 SML exists it is used; otherwise the framework default threshold (0.01 mg/kg for Swiss/EuPIA/German/Nestlé/China; FDA Threshold of Regulation 0.0005 mg/kg) is applied and flagged "verify". WATCH = within 2× of the limit.<br/><br/>
              <b style={{ color: C.fail }}>Not a substitute for testing.</b> Set-off (stacking/reeling before fill) is a separate transfer path not modelled here and is often the dominant risk for externally-printed cans and caps — verify by set-off testing. Confirm every SML, CMR status and positive-list entry against the current consolidated regulation before any compliance decision.
            </div>
          </details>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Scenario / substrate */}
          <div className="ms-panel" style={{ padding: 14 }}>
            <div className="ms-h" style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>2 · Substrate &amp; scenario</div>
            <Field label="Preset scenario">
              <select className="ms-select" value={scenario} onChange={e => applyScenario(e.target.value)}>
                {Object.entries(SCENARIOS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                <option value="custom">Custom…</option>
              </select>
            </Field>

            <div style={{ marginTop: 10 }}>
              <Field label="Construction (food side → print side)">
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {substrate.layers.map((L, i) => (
                    <div key={i} style={{ display: "flex", gap: 6 }}>
                      <select className="ms-select" style={{ flex: 1, padding: "5px 6px", fontSize: 11 }} value={L.material}
                        onChange={e => { setScenario("custom"); setSubstrate(s => ({ ...s, layers: s.layers.map((x, j) => j === i ? { ...x, material: e.target.value } : x) })); }}>
                        {Object.keys(POLYMERS).map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <input className="ms-input ms-num" style={{ width: 64, padding: "5px 6px", fontSize: 11 }} value={L.microns}
                        onChange={e => { setScenario("custom"); setSubstrate(s => ({ ...s, layers: s.layers.map((x, j) => j === i ? { ...x, microns: e.target.value } : x) })); }} />
                      <span className="ms-sub" style={{ alignSelf: "center" }}>µm</span>
                      <span className="ms-x" style={{ alignSelf: "center" }} onClick={() => setSubstrate(s => ({ ...s, layers: s.layers.filter((_, j) => j !== i) }))}>✕</span>
                    </div>
                  ))}
                  <button className="ms-btn" onClick={() => { setScenario("custom"); setSubstrate(s => ({ ...s, layers: [...s.layers, { material: "PP (homopolymer)", microns: 500 }] })); }}>+ layer</button>
                </div>
              </Field>
            </div>

            <div style={{ marginTop: 10 }}>
              <Field label="Print location">
                <div style={{ display: "flex", gap: 6 }}>
                  {[["outer", "Non-food face"], ["food", "Food-contact face"]].map(([v, lbl]) => (
                    <span key={v} className={"ms-tag" + (substrate.printSide === v ? " on" : "")} onClick={() => setSubstrate(s => ({ ...s, printSide: v }))}>{lbl}</span>
                  ))}
                </div>
              </Field>
            </div>
          </div>

          {/* Ink film + cure */}
          <div className="ms-panel" style={{ padding: 14 }}>
            <div className="ms-h" style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>3 · Ink film &amp; cure</div>
            <Field label="Coat weight" hint="Cured ink film laydown (typ. 3–12 g/m² inkjet)">
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input className="ms-input ms-num" value={coatWeight} onChange={e => setCoatWeight(e.target.value)} />
                <span className="ms-sub">g/m²</span>
              </div>
            </Field>
            <div style={{ marginTop: 10 }}>
              <Field label="Cure state">
                <div style={{ display: "flex", gap: 6 }}>
                  {[["worstCase", "Worst case (100%)"], ["fullCure", "Full cure"]].map(([v, lbl]) => (
                    <span key={v} className={"ms-tag" + (cureMode === v ? " on" : "")} onClick={() => setCureMode(v)}>{lbl}</span>
                  ))}
                </div>
              </Field>
            </div>
            {cureMode === "fullCure" && (
              <div style={{ marginTop: 10 }}>
                <Field label="Residual unreacted monomer/oligomer" hint="Photoinitiators & additives stay 100% available">
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <input className="ms-input ms-num" value={residualPct} onChange={e => setResidualPct(e.target.value)} />
                    <span className="ms-sub">%</span>
                  </div>
                </Field>
              </div>
            )}
          </div>

          {/* Contact conditions */}
          <div className="ms-panel" style={{ padding: 14 }}>
            <div className="ms-h" style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Contact conditions</div>
            <Field label="Food simulant">
              <select className="ms-select" value={contact.simulant} onChange={e => setContact(c => ({ ...c, simulant: e.target.value }))}>
                {Object.keys(SIMULANTS).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <Field label="Temp (°C)"><input className="ms-input ms-num" value={contact.tempC} onChange={e => setContact(c => ({ ...c, tempC: e.target.value }))} /></Field>
              <Field label="Time (days)"><input className="ms-input ms-num" value={contact.timeDays} onChange={e => setContact(c => ({ ...c, timeDays: e.target.value }))} /></Field>
            </div>
            <div style={{ marginTop: 10 }}>
              <Field label="Surface / volume">
                <div style={{ display: "flex", gap: 6 }}>
                  {[["default6", "6 dm²/kg"], ["custom", "Custom"]].map(([v, lbl]) => (
                    <span key={v} className={"ms-tag" + (contact.areaMode === v ? " on" : "")} onClick={() => setContact(c => ({ ...c, areaMode: v }))}>{lbl}</span>
                  ))}
                </div>
              </Field>
            </div>
            {contact.areaMode === "custom" && (
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <Field label="Print area (dm²)"><input className="ms-input ms-num" value={contact.printAreaDm2} onChange={e => setContact(c => ({ ...c, printAreaDm2: e.target.value }))} /></Field>
                <Field label="Fill mass (kg)"><input className="ms-input ms-num" value={contact.fillMassKg} onChange={e => setContact(c => ({ ...c, fillMassKg: e.target.value }))} /></Field>
              </div>
            )}
          </div>

          {/* Modelling + frameworks */}
          <div className="ms-panel" style={{ padding: 14 }}>
            <div className="ms-h" style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Modelling tier</div>
            <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
              {[["tier1", "Tier 1"], ["tier2", "Tier 2"], ["both", "Both"]].map(([v, lbl]) => (
                <span key={v} className={"ms-tag" + (tier === v ? " on" : "")} onClick={() => setTier(v)}>{lbl}</span>
              ))}
            </div>
            <div className="ms-label" style={{ marginBottom: 8 }}>Regulatory frameworks</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {Object.entries(FRAMEWORKS).map(([k, f]) => (
                <span key={k} className={"ms-tag" + (frameworks.includes(k) ? " on" : "")} title={f.note}
                  onClick={() => setFrameworks(fr => fr.includes(k) ? fr.filter(x => x !== k) : [...fr, k])}>{f.label}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, textAlign: "center", fontSize: 11, color: C.dimmer }}>
        MigraScreen · conservative screening tool · verify all limits, CMR status &amp; positive-list entries against current consolidated regulation · not a Declaration of Compliance
      </div>
      </div>{/* ms-content */}
    </div>
  );
}
