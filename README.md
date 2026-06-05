# MigraScreen

Migration-risk screening for **free-radical UV/LED inkjet inks** on food-contact and
indirect-food-contact packaging. Load an ink formula, describe the substrate and contact
conditions, and get a per-component migration estimate versus regulatory limits.

> **Screening & prioritisation only — not a compliance determination.** Final compliance
> requires analytical migration testing (LC-MS/MS, GC-MS), set-off testing and a formal
> Declaration of Compliance. Verify all SMLs, CMR classifications and positive-list
> entries against the current consolidated regulation before any decision.

## Quick start
```bash
npm install
npm run dev       # open the printed localhost URL
```
Other scripts: `npm run build` (production bundle in `dist/`), `npm run preview`,
`npm test` (unit tests).

## Features
- **Editable formula table** with a built-in, extensible component library (photoinitiators,
  amine synergists, acrylate mono/di/tri-functional monomers, oligomers, additives, pigment).
- **CSV import/export** of formulas and of full results — load and keep your formulas.
- **Substrate builder** — layer-by-layer construction in microns; choose print on the
  food or non-food face. Presets for an aluminium can, a PP/HDPE cap, and a mayo jar/lid.
- **Two cure models** — worst case (100% available) and full cure (reactive monomer/oligomer
  reduced to a residual %; photoinitiators/synergists/additives stay fully available).
- **Two modelling tiers** — Tier 1 worst-case 100% transfer and Tier 2 Piringer diffusion
  through the wall, selectable.
- **Multiple frameworks** — Swiss Ordinance, German GIO, EuPIA, Nestlé, EU 10/2011, FDA,
  China GB — freely multi-selectable, with CMR substances hard-flagged.

## How it works
See [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md) for the equations and assumptions, and
[`docs/REGULATORY_NOTES.md`](docs/REGULATORY_NOTES.md) for framework details and the key
substance flags (e.g. the TPO Repr.1B reclassification). The backlog is in
[`docs/ROADMAP.md`](docs/ROADMAP.md).

## Extending the component database
Edit `src/data/components.js`. Each entry needs `name, cas, func, mw, density, cmr, sml,
note`. Leave `sml: null` if there is no established limit — the app then applies the
framework default threshold and flags it for verification. Do not invent SMLs.

## Project layout
`src/MigraScreen.jsx` is the UI. The model and data are pure modules under `src/lib`
and `src/data` and are unit-tested with vitest.
