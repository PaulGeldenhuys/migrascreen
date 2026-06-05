/* ============================================================================
   REGULATORY FRAMEWORKS

   defThresh  default SML (mg/kg) for a non-evaluated, non-CMR substance.
   cmrBlocks  true => a CMR (Carc/Muta/Repr 1A/1B) substance is NOT permitted
              (the 10 ppb non-evaluated threshold does not rescue CMRs).
   oml        overall migration limit (mg/kg) for the plastic substrate, or null.

   Verify every value against the current consolidated text before use:
     - Swiss Ordinance RS 817.023.21 (Annex 2/10 positive lists)
     - German GIO = 21st Amendment to BedGgstV, Appendix 14 (full application 2027)
     - EuPIA Guidance / GMP + the 10 ppb (0.01 mg/kg) non-evaluated rule
     - Nestlé Guidance Note on packaging inks
     - EU 10/2011 (SMLs + 60 mg/kg OML)  -- applies to the plastic itself / dual-use
     - US FDA 21 CFR 175.300 / 176.170 (+ Threshold of Regulation 0.5 ppb diet)
     - China GB 9685 / GB 4806
   ============================================================================ */

export const FRAMEWORKS = {
  swiss:  { label: "Swiss Ordinance (RS 817.023.21)", defThresh: 0.01,  cmrBlocks: true,  oml: 60,  note: "De-facto EU reference for printing inks; Annex positive lists." },
  german: { label: "German GIO (21st Amdt BedGgstV)",  defThresh: 0.01,  cmrBlocks: true,  oml: 60,  note: "Positive list; full application 2027. Non-listed = not permitted." },
  eupia:  { label: "EuPIA Guidance + 10 ppb rule",     defThresh: 0.01,  cmrBlocks: true,  oml: 60,  note: "10 ppb threshold for non-evaluated, non-CMR substances." },
  nestle: { label: "Nestlé Guidance Note",             defThresh: 0.01,  cmrBlocks: true,  oml: 60,  note: "Brand-owner; non-detectable for CMR/carcinogens." },
  eu10:   { label: "EU 10/2011 (plastics SML/OML)",    defThresh: 0.01,  cmrBlocks: true,  oml: 60,  note: "For the polyolefin substrate / dual-use substances. Non-listed flagged." },
  fda:    { label: "US FDA 21 CFR 175/176",            defThresh: 0.0005, cmrBlocks: false, oml: null, note: "Threshold of Regulation 0.5 ppb diet; clearance/FCN otherwise." },
  china:  { label: "China GB 9685 / GB 4806",          defThresh: 0.01,  cmrBlocks: true,  oml: 60,  note: "SMLs broadly align with EU; verify positive list." },
};

/* Functions whose mass is consumed into the cured network (reduced to residual
   in "full cure" mode). Photoinitiators / synergists / additives are NOT here:
   curing does not consume them, so they stay fully available. */
export const FUNC_REACTIVE = new Set(["monomer", "oligomer"]);
