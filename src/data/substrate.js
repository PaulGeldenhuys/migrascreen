/* ============================================================================
   SUBSTRATE / TRANSPORT PARAMETERS

   POLYMERS — Piringer upper-bound diffusion parameters (JRC 2015 "Practical
   guidelines on the application of migration modelling"). Ap' is the polymer-
   specific diffusion conductance; tau is the activation-temperature term.
   barrier:true marks a functional barrier (negligible through-migration).

   To add a polymer: provide { Ap, tau } from the JRC upper-bound tables, or
   { barrier: true } for an absolute barrier layer.
   ============================================================================ */

export const POLYMERS = {
  "LDPE": { Ap: 11.5, tau: 0 },
  "LLDPE": { Ap: 11.5, tau: 0 },
  "HDPE": { Ap: 14.5, tau: 1577 },
  "PP (homopolymer)": { Ap: 13.1, tau: 1577 },
  "PP (random copolymer)": { Ap: 11.5, tau: 0 },
  "PET": { Ap: 6.35, tau: 1577 },
  "PS": { Ap: -1.0, tau: 0 },
  "HIPS": { Ap: 1.0, tau: 0 },
  "PA (nylon)": { Ap: 2.0, tau: 0 },
  "PVC (rigid)": { Ap: -1.0, tau: 0 },
  "Aluminium (barrier)": { barrier: true },
  "Glass (barrier)": { barrier: true },
  "EVOH (barrier)": { barrier: true },
  "Lacquer/varnish": { Ap: 6.0, tau: 0 },
};

/* Food simulants. `sev` = conservative Tier-2 Dp severity multiplier capturing
   polymer swelling by fatty / alcoholic foods. HEURISTIC — adjust as needed and
   ideally replace with measured / regulation-derived factors before relying on Tier-2. */
export const SIMULANTS = {
  "A — 10% ethanol (aqueous)": { sev: 1.0 },
  "B — 3% acetic acid (acidic)": { sev: 1.0 },
  "C — 20% ethanol": { sev: 1.5 },
  "D1 — 50% ethanol (dairy/alcoholic)": { sev: 3.0 },
  "D2 — vegetable oil / isooctane (fatty)": { sev: 5.0 },
  "E — Tenax (dry)": { sev: 1.0 },
};

/* Preset scenarios matching the target applications. */
export const SCENARIOS = {
  can: {
    label: "Aluminium beverage can — printed exterior (mouth/lip contact)",
    printSide: "outer",
    layers: [{ material: "Lacquer/varnish", microns: 6 }, { material: "Aluminium (barrier)", microns: 100 }],
    simulant: "A — 10% ethanol (aqueous)", tempC: 20, timeDays: 365, areaMode: "default6",
  },
  cap: {
    label: "PP/HDPE closure — printed outer top only (permeation to headspace)",
    printSide: "outer",
    layers: [{ material: "PP (homopolymer)", microns: 1000 }],
    simulant: "A — 10% ethanol (aqueous)", tempC: 20, timeDays: 365, areaMode: "default6",
  },
  jar: {
    label: "Mayonnaise jar/lid — fatty food (simulant D2)",
    printSide: "outer",
    layers: [{ material: "PP (homopolymer)", microns: 800 }],
    simulant: "D2 — vegetable oil / isooctane (fatty)", tempC: 20, timeDays: 180, areaMode: "default6",
  },
};
