/* ============================================================================
   CORE EVALUATION ENGINE

   evaluate({ rows, coatWeight, cureMode, residualPct, substrate, contact,
              tier, frameworks })  ->  { rows: [...verdicts], wallUm, hasBarrier,
              wallPoly, svRatio, sev, omlSum, printSideFood }

   Pure function — no React, fully unit-testable. See docs/METHODOLOGY.md.
   ============================================================================ */

import { POLYMERS, SIMULANTS } from "../data/substrate.js";
import { FRAMEWORKS, FUNC_REACTIVE } from "../data/frameworks.js";
import { piringerDp_cm2s, releaseFraction } from "./diffusion.js";

export function evaluate({ rows, coatWeight, cureMode, residualPct, substrate, contact, tier, frameworks }) {
  const layers = substrate.layers;
  const printSideFood = substrate.printSide === "food"; // print directly contacts food

  // Determine the wall the migrant must cross (only if printed on the non-food face)
  let wallUm = 0, hasBarrier = false, wallPoly = null;
  if (!printSideFood) {
    for (const L of layers) {
      const p = POLYMERS[L.material];
      if (p && p.barrier) hasBarrier = true;
      else { wallUm += Number(L.microns) || 0; if (!wallPoly) wallPoly = L.material; }
    }
  }

  const sev = SIMULANTS[contact.simulant]?.sev || 1;
  const svRatio = contact.areaMode === "custom" && contact.fillMassKg > 0
    ? (Number(contact.printAreaDm2) || 0) / Number(contact.fillMassKg)
    : 6; // dm^2/kg conventional
  const timeS = (Number(contact.timeDays) || 0) * 86400;

  const outRows = rows.map((r) => {
    const wt = Number(r.wtPct) || 0;
    const mw = Number(r.mw) || 0;

    // mass of component in the ink film, per dm^2 of print:  g/m^2 * wt% -> mg/dm^2
    const massPerArea = (Number(coatWeight) || 0) * wt / 10;

    // available fraction (cure model)
    let avail = 1;
    if (cureMode === "fullCure" && FUNC_REACTIVE.has(r.func)) avail = (Number(residualPct) || 0) / 100;
    const availMass = massPerArea * avail; // mg/dm^2

    // Tier 1: worst-case 100% of available mass transfers
    const t1_mgdm2 = availMass;
    const t1_mgkg = availMass * svRatio;

    // Tier 2: diffusion through the wall
    let t2_mgkg = null, t2_mgdm2 = null, Dp = null, Fo = null, frac = null, t2Reason = "";
    if (printSideFood) {
      t2_mgkg = t1_mgkg; t2_mgdm2 = t1_mgdm2; t2Reason = "Print contacts food directly — no barrier kinetics.";
    } else if (hasBarrier) {
      t2_mgdm2 = 0; t2_mgkg = 0; t2Reason = "Functional barrier in construction — through-migration negligible.";
    } else if (wallPoly && wallUm > 0 && mw > 0) {
      Dp = piringerDp_cm2s(wallPoly, mw, Number(contact.tempC)) * sev; // severity-adjusted
      const Lcm = wallUm / 10000;
      Fo = Dp * timeS / (Lcm * Lcm);
      frac = releaseFraction(Fo);
      t2_mgdm2 = availMass * frac;
      t2_mgkg = t2_mgdm2 * svRatio;
    } else {
      t2Reason = "Insufficient data (wall thickness / MW) for diffusion model.";
    }

    // governing predicted concentration (mg/kg)
    const useT2 = tier !== "tier1" && t2_mgkg !== null;
    const M = useT2 ? t2_mgkg : t1_mgkg;

    // per-framework verdict
    const verdicts = {};
    for (const fk of frameworks) {
      const F = FRAMEWORKS[fk];
      let limit, status, reason;
      if (r.cmr && F.cmrBlocks && !hasBarrier) {
        limit = "ND"; status = "cmr"; reason = `${r.cmr}: not eligible for food-contact ink positive list.`;
      } else if (r.cmr && F.cmrBlocks && hasBarrier) {
        limit = "ND"; status = "marg"; reason = `${r.cmr} but behind functional barrier — verify barrier integrity.`;
      } else if (r.cmr && !F.cmrBlocks) {
        limit = F.defThresh; status = "marg"; reason = `${r.cmr}: needs clearance/FCN; treat as high concern.`;
      } else {
        const known = r.sml != null && (fk === "eu10" || fk === "swiss" || fk === "german" || fk === "china");
        limit = known ? r.sml : F.defThresh;
        reason = known
          ? "Established SML."
          : (fk === "eu10" ? "Not individually listed — default threshold (verify)." : "Non-evaluated — framework default threshold (verify).");
        if (M > limit) status = "fail";
        else if (M > 0.5 * limit) status = "marg";
        else status = "pass";
      }
      verdicts[fk] = { limit, status, reason, ratio: typeof limit === "number" && limit > 0 ? M / limit : null };
    }

    return { ...r, massPerArea, avail, availMass, t1_mgdm2, t1_mgkg, t2_mgdm2, t2_mgkg, Dp, Fo, frac, t2Reason, M, useT2, verdicts };
  });

  const omlSum = outRows.reduce((a, r) => a + (r.M || 0), 0);
  return { rows: outRows, wallUm, hasBarrier, wallPoly, svRatio, sev, omlSum, printSideFood };
}
