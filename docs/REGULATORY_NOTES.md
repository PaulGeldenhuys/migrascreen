# Regulatory notes

These notes capture the framework logic baked into `src/data/frameworks.js` and key
substance flags in `src/data/components.js`. **Always re-verify against the current
consolidated texts** — classifications and limits change.

## Frameworks
- **Swiss Ordinance (RS 817.023.21)** — de-facto EU reference for printing inks; Annex
  positive lists. Non-evaluated, non-CMR substances: 10 ppb (0.01 mg/kg) threshold.
- **German GIO** — 21st Amendment to the Consumer Goods Ordinance (Bedarfsgegenständeverordnung),
  Appendix 14. Positive list of monomers/additives/colorants/solvents/photoinitiators plus
  metal & primary-aromatic-amine migration limits. Transition period extended to
  31 Dec 2026; full application from 2027. Non-listed substances are not permitted.
- **EuPIA Guidance / GMP** — uses the 10 ppb non-evaluated threshold; CMR substances excluded.
- **Nestlé Guidance Note** — brand-owner spec; non-detectable for CMR/carcinogens.
- **EU 10/2011** — applies to the plastic substrate itself / dual-use substances; SMLs +
  60 mg/kg OML. (No harmonised EU regulation exists specifically for printing inks, which is
  why Swiss/German texts are used as the reference.)
- **US FDA 21 CFR 175.300 / 176.170** — clearance/FCN model; Threshold of Regulation 0.5 ppb
  in the diet for otherwise-unlisted substances.
- **China GB 9685 / GB 4806** — SMLs broadly align with EU; verify the positive list.

## Key substance flags (verify dates/values before relying on them)
- **TPO** (diphenyl(2,4,6-trimethylbenzoyl)phosphine oxide, CAS 75980-60-8) — reclassified
  **Repr.1B** under CLP via Commission Delegated Regulation (EU) 2024/197, applicable from
  **1 Sep 2025**. Not eligible for food-contact ink positive lists.
- **TPO-L** (CAS 84434-11-7) — **not** CMR-classified; common TPO replacement.
- **BAPO / Irgacure 819** (CAS 162881-26-7) — under scrutiny; monitor for future action.
- **EDB** (CAS 10287-53-3) and **EHA** (CAS 21245-02-3) amine synergists — **Repr.1B**
  (ECHA, 2018). Avoid for sensitive packaging.
- **4-Phenylbenzophenone / PBZ** (CAS 2128-93-0) — **Repr.1B** (2018).
- **Irgacure 369** (CAS 119313-12-1) — **Repr.1B**; **Irgacure 907** (CAS 71868-10-5) — **Muta.1B**.
- **Benzophenone** (CAS 119-61-9) — EU 10/2011 SML **0.6 mg/kg** (group); endocrine scrutiny.
- **ITX** (isopropylthioxanthone, CAS 5495-84-1) — historic infant-formula migration incident;
  highly mobile, treat with caution.

## CMR handling rule
A substance with `cmr` set to a 1A/1B category is treated as **not eligible** for the ink
positive lists on Swiss/German/EuPIA/Nestlé/EU. The 10 ppb non-evaluated threshold does
NOT apply to CMR substances. Behind a verified functional barrier the verdict downgrades to
WATCH, pending barrier-integrity confirmation.
