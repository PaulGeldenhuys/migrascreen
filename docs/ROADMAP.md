# Roadmap / backlog (prioritised)

## P0 — correctness & honesty
1. **Set-off module.** Model ink transfer to the food-contact face during stacking/reeling
   before fill (fraction-transferred × subsequent migration). This is the dominant path for
   externally printed cans/caps and is currently absent.
2. **Populate authoritative SML/CMR data** in `src/data/components.js` from current
   consolidated regulation (EU 10/2011, Swiss Annex, German GIO Appendix 14, CLP Annex VI).
3. **Photoinitiator breakdown/photolysis products** as first-class DB entries (e.g. benzaldehyde,
   benzoic acid derivatives) — often more mobile than the parent PI.

## P1 — model refinement
4. **Partition coefficient (K_p/f)** option instead of perfect sink, per simulant/polymer.
5. **Per-layer diffusion** for true multilayer constructions (each layer its own Dp, with
   interface continuity) rather than a single governing polymer.
6. **Dermal/mouth-contact exposure metric** for the printed-can case (transferable load per
   contact area, saliva extraction) distinct from bulk-food mg/kg.
7. Replace the heuristic simulant severity multiplier with documented swelling factors.

## P2 — usability & reporting
8. **PDF/printable report** export with the full assumption set for traceability.
9. **Save/compare multiple formulations** side by side.
10. **Worst-case vs best-estimate band** (show Tier 1 and Tier 2 as a range, not just governing).
11. Group-SML handling (sum of related substances against a shared SML).
12. Validation pass against a published migration-modelling dataset / Migratest-style cases.

## P3 — nice to have
13. Local persistence (IndexedDB) for formula library.
14. Multi-language UI.
15. Importer for supplier safety-data-sheet composition tables.
