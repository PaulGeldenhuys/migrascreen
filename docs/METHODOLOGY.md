# Methodology

MigraScreen estimates migration conservatively in two tiers and compares the governing
estimate to the limit applicable under each selected framework.

## Inputs
- **Coat weight** (g/m²): cured ink-film laydown (typical inkjet 3–12 g/m²).
- **wt %** of each component in the wet/cured ink.
- **Cure state**: `worstCase` or `fullCure` (+ residual unreacted % for reactive species).
- **Substrate construction**: ordered layers (material + thickness µm), food side → print side.
- **Print location**: food-contact face or non-food face.
- **Contact conditions**: food simulant, temperature, time, surface/volume ratio.

## Component mass available to migrate
```
massPerArea [mg/dm²] = coatWeight[g/m²] × wt% / 10
availableFraction    = 1                       (worstCase)
                     = residualPct/100         (fullCure, only monomer & oligomer)
                     = 1                        (fullCure, photoinitiator/synergist/additive)
availMass [mg/dm²]   = massPerArea × availableFraction
```
Photoinitiators, synergists and additives are **not** consumed by curing, so their
available fraction stays 1 even in full-cure mode. Only network-forming reactive species
(`FUNC_REACTIVE` = monomer, oligomer) are reduced to their residual unreacted level.

## Tier 1 — worst case (100% transfer)
```
t1 [mg/dm²] = availMass
t1 [mg/kg]  = availMass × (S/V ratio)        # default S/V = 6 dm²/kg, or custom area/mass
```

## Tier 2 — Piringer diffusion through the wall
Only when the print is on the non-food face and the wall contains no functional barrier.
Upper-bound diffusion coefficient (JRC 2015):
```
Dp [cm²/s] = 1e4 · exp(Ap − 10454/T)
Ap         = Ap' − 0.1351·M^(2/3) + 0.003·M − τ/T
```
`Ap'`, `τ` are polymer-specific (see `src/data/substrate.js`); `M` is relative molecular
mass; `T` is absolute temperature. A heuristic simulant-severity multiplier scales `Dp`
to crudely account for polymer swelling by fatty/alcoholic foods.

Through-wall release uses a dimensionless 1-D finite-difference solution with a
**reflective** outer (print) face and a **perfect-sink** food face, as a function of the
Fourier number:
```
Fo  = Dp · t / L²        (L = wall thickness; t = contact time in seconds)
frac = releaseFraction(Fo)          # exact mass-balance: 1 − mass remaining in slab
t2 [mg/dm²] = availMass × frac
t2 [mg/kg]  = t2[mg/dm²] × (S/V ratio)
```
A barrier layer (Al/glass/EVOH) in the wall sets `frac = 0` (through-migration ≈ 0).
Perfect-sink boundary => conservative upper bound (no partition resistance, K assumed worst-case).

## Verdict logic (per framework)
- **CMR (Carc/Muta/Repr 1A/1B)** on a `cmrBlocks` framework, no barrier → **CMR ✕** (not
  eligible for the positive list), regardless of modelled level.
- CMR behind a functional barrier → **WATCH** (verify barrier integrity).
- CMR on a non-blocking framework (FDA) → **WATCH** (needs clearance/FCN).
- Otherwise limit = established SML if present, else the framework default threshold
  (0.01 mg/kg for Swiss/EuPIA/German/Nestlé/China; FDA ToR 0.0005 mg/kg), flagged "verify".
  - governing M ≤ limit → **PASS**
  - 0.5·limit < M ≤ limit → **WATCH**
  - M > limit → **FAIL**

The governing concentration M is the Tier-2 estimate when Tier 2 is available and the tier
selector is not "Tier 1"; otherwise Tier 1. Select **Tier 1** to gate purely on worst case.

## Overall migration (OML)
Sum of governing migration across components is compared to 60 mg/kg for frameworks that
define an OML. For an external print on a barrier substrate (can/glass) this is informational.

## What is deliberately NOT modelled
- **Set-off** (transfer to the food-contact face during stacking/reeling before fill).
- Partition-coefficient (K_p/f) refinement — perfect sink is assumed.
- Multi-layer diffusion with differing Dp per layer (single governing polymer used).
- Reaction/breakdown products of photoinitiators (track these as separate DB entries).
