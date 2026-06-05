# CLAUDE.md — MigraScreen

Context for Claude Code working in this repository. Read this first.

## What this is
**MigraScreen** is a migration-risk **screening** tool for **free-radical UV/LED-cured
inkjet inks** printed on food-contact / indirect-food-contact packaging. It estimates
how much of each ink component could migrate to food and compares that to regulatory
limits across several frameworks.

It is a **screening and prioritisation aid, NOT a compliance determination.** Real
compliance needs analytical migration testing (LC-MS/MS, GC-MS), set-off testing, and
a formal Declaration of Compliance. Keep that framing in all UI copy and docs — do not
let the tool imply it can clear a formulation for market.

The intended user is an ink chemist developing inks for three target applications:
1. **Aluminium beverage can**, printed exterior — concern is direct mouth/lip/skin
   contact + set-off (Al is an absolute barrier, so no through-migration to the drink).
2. **PP/HDPE closure**, printed on the outer top only — concern is permeation through
   the wall to headspace/product + set-off.
3. **Mayonnaise jar/lid**, fatty food (simulant D2) — the aggressive case for lipophilic
   photoinitiators and monomers.

## Run it
```bash
npm install
npm run dev      # local dev server (Vite)
npm run build    # production build to dist/
npm test         # vitest unit tests (pure logic in src/lib)
```
Node 18+ required. Stack: Vite + React 18, papaparse for CSV, vitest for tests.
No backend; everything runs client-side. State is in-memory; persistence is via
CSV export/import (no localStorage).

## Architecture (where things live)
```
src/
  main.jsx            mount
  MigraScreen.jsx     all UI + theme (CSS-in-a-<style>-tag, inline styles; no Tailwind)
  data/
    components.js     DB (reference component library) + EXAMPLE formula  <-- extend here
    substrate.js      POLYMERS (Piringer params), SIMULANTS, SCENARIOS
    frameworks.js     FRAMEWORKS (regulatory) + FUNC_REACTIVE
  lib/
    diffusion.js      piringerDp_cm2s(), releaseFraction()   (pure, tested)
    evaluate.js       evaluate() core engine                 (pure, tested)
    __tests__/        vitest unit tests
docs/
  METHODOLOGY.md      the model, equations, assumptions
  REGULATORY_NOTES.md framework specifics + key substance flags (with sources/dates)
  ROADMAP.md          prioritised backlog
```
The **math and data are deliberately separated from the UI** and are pure functions, so
they can be unit-tested and extended without touching React. When changing model
behaviour, change `src/lib/*` and add a test; when adding substances/polymers/frameworks,
change `src/data/*`.

## The model in one paragraph
**Tier 1 (worst case):** component mass per print area = coat-weight (g/m²) × wt% → mg/dm².
Available fraction is 100% (worst case) or, in *full-cure* mode, reactive monomers/oligomers
drop to a residual-unreacted %. **Photoinitiators, synergists and additives stay 100%
available even at full cure — curing does not consume them** (this is deliberate and
chemically important). Migration mg/kg = mg/dm² × surface/volume ratio (default 6 dm²/kg).
**Tier 2 (diffusion):** Piringer upper-bound diffusion coefficient through the wall the
migrant must cross, with a 1-D finite-difference release model (reflective outer face,
perfect-sink food face) parameterised by the Fourier number Fo = D·t/L². A barrier layer
(Al/glass/EVOH) forces through-migration to ≈0. **CMR substances (Repr/Carc/Muta 1A/1B)
are hard-flagged "CMR ✕" and treated as not eligible for the ink positive lists regardless
of modelled level** — the 10 ppb non-evaluated threshold does not rescue them.

## Critical correctness notes — do not regress these
- **CMR gating** is a hard rule, not an SML comparison. A CMR substance must never show
  PASS on Swiss/German/EuPIA/Nestlé/EU unless behind a functional barrier (then WATCH).
- **Full-cure must not reduce photoinitiator/synergist/additive availability.** Only
  `FUNC_REACTIVE` functions (monomer, oligomer) are reduced. See `evaluate.js`.
- **`releaseFraction` uses exact mass-balance accounting** (released = 1 − mass remaining
  in slab). An earlier flux-tally version under-counted by ~2×; there is a regression test
  (`approaches full release at large Fo`). Keep it.
- Never invent SMLs. If a value is unknown, leave `sml: null` so the framework default
  threshold is applied and flagged "verify".

## Known limitations (be honest about these in any new feature)
- **Set-off is NOT modelled** and is often the dominant real-world path for externally
  printed cans/caps. A set-off module is the #1 roadmap item.
- The Tier-2 **simulant severity multiplier** (`SIMULANTS[x].sev`) is a coarse heuristic
  for polymer swelling, not a measured/derived partition coefficient.
- Partition coefficient is assumed worst-case (perfect sink). No K_p/f refinement yet.
- The component database is small and the SML/CMR fields need authoritative population
  from current consolidated regulation.

## House style
- Keep the conservative, non-overclaiming tone. Every results view should remind the user
  this is screening, not compliance.
- UK/EU spelling in user-facing copy (the domain is EU-centric).
- Prefer adding a `src/lib` test alongside any model change.
