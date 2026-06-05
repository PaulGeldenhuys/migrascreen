import { describe, it, expect } from "vitest";
import { evaluate } from "../evaluate.js";

const baseContact = { simulant: "A — 10% ethanol (aqueous)", tempC: 20, timeDays: 365, areaMode: "default6", printAreaDm2: 1, fillMassKg: 1 };

function run(rows, opts = {}) {
  return evaluate({
    rows,
    coatWeight: opts.coatWeight ?? 8,
    cureMode: opts.cureMode ?? "worstCase",
    residualPct: opts.residualPct ?? 2,
    substrate: opts.substrate ?? { printSide: "outer", layers: [{ material: "PP (homopolymer)", microns: 1000 }] },
    contact: opts.contact ?? baseContact,
    tier: opts.tier ?? "both",
    frameworks: opts.frameworks ?? ["swiss", "eupia", "fda"],
  });
}

describe("evaluate — CMR handling", () => {
  it("flags a CMR substance as CMR on a cmrBlocks framework with no barrier", () => {
    const res = run([{ id: "a", func: "synergist", name: "EHA", mw: 277, wtPct: 3, cmr: "Repr.1B", sml: null }]);
    expect(res.rows[0].verdicts.swiss.status).toBe("cmr");
  });
  it("downgrades a CMR substance to WATCH behind a functional barrier", () => {
    const res = run([{ id: "a", func: "synergist", name: "EHA", mw: 277, wtPct: 3, cmr: "Repr.1B", sml: null }], {
      substrate: { printSide: "outer", layers: [{ material: "Aluminium (barrier)", microns: 100 }] },
    });
    expect(res.rows[0].verdicts.swiss.status).toBe("marg");
    expect(res.hasBarrier).toBe(true);
  });
});

describe("evaluate — Tier 1 mass balance", () => {
  it("computes mg/dm^2 = coatWeight * wt% / 10 at worst case", () => {
    const res = run([{ id: "a", func: "monomer", name: "X", mw: 200, wtPct: 5, cmr: null, sml: null }], { coatWeight: 8 });
    expect(res.rows[0].t1_mgdm2).toBeCloseTo(4, 6); // 8 * 5 / 10
    expect(res.rows[0].t1_mgkg).toBeCloseTo(24, 6); // * 6 dm^2/kg
  });
  it("full cure reduces reactive monomer to residual but not photoinitiator", () => {
    const rows = [
      { id: "m", func: "monomer", name: "M", mw: 200, wtPct: 10, cmr: null, sml: null },
      { id: "p", func: "photoinitiator", name: "P", mw: 250, wtPct: 10, cmr: null, sml: null },
    ];
    const res = run(rows, { cureMode: "fullCure", residualPct: 2 });
    expect(res.rows[0].avail).toBeCloseTo(0.02, 6); // monomer reduced
    expect(res.rows[1].avail).toBe(1);              // PI unchanged
  });
});

describe("evaluate — barrier kinetics", () => {
  it("sets Tier-2 through-migration to 0 with a barrier in the wall", () => {
    const res = run([{ id: "a", func: "monomer", name: "X", mw: 200, wtPct: 5, cmr: null, sml: null }], {
      substrate: { printSide: "outer", layers: [{ material: "Glass (barrier)", microns: 1000 }] },
    });
    expect(res.rows[0].t2_mgkg).toBe(0);
  });
  it("thick polyolefin wall yields Tier-2 << Tier-1 over typical contact", () => {
    const res = run([{ id: "a", func: "monomer", name: "X", mw: 250, wtPct: 5, cmr: null, sml: null }], {
      substrate: { printSide: "outer", layers: [{ material: "PP (homopolymer)", microns: 1000 }] },
      contact: { ...baseContact, timeDays: 30, tempC: 20 },
    });
    expect(res.rows[0].t2_mgkg).toBeLessThan(res.rows[0].t1_mgkg);
  });
});

describe("evaluate — uses established SML when present", () => {
  it("benzophenone at low level passes against its 0.6 mg/kg SML", () => {
    const res = run([{ id: "a", func: "photoinitiator", name: "Benzophenone", mw: 182, wtPct: 0.01, cmr: null, sml: 0.6 }], {
      substrate: { printSide: "food", layers: [{ material: "PP (homopolymer)", microns: 50 }] },
      tier: "tier1",
    });
    expect(res.rows[0].verdicts.swiss.limit).toBe(0.6);
  });
});
