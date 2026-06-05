/* ============================================================================
   REFERENCE DATABASE — common free-radical UV/LED inkjet components.

   HOW TO EXTEND (this is the file to edit when adding components):
     - cas:     CAS number string, or "—" for generic/proprietary species
     - func:    photoinitiator | synergist | monomer | oligomer | additive | pigment
     - mw:      relative molecular mass (g/mol) — drives the Tier-2 diffusion model
     - density: approx. g/cm^3 (informational; coat-weight g/m^2 is the primary mass input)
     - cmr:     null | "Repr.1B" | "Repr.1A" | "Muta.1B" | "Carc.1B"  (CLP harmonised / ECHA)
     - sml:     established EU 10/2011 Specific Migration Limit in mg/kg, else null
                (null -> the selected framework's default threshold is applied and
                 flagged "verify". DO NOT invent SMLs — leave null if unsure.)
     - note:    short rationale / regulatory pointer shown in the UI

   ALWAYS verify cmr status and sml against the current consolidated regulation
   (CLP Annex VI, EU 10/2011 consolidated, Swiss Annex lists, German GIO Appendix 14).
   ============================================================================ */

export const DB = [
  // --- Photoinitiators ---
  { name: "TPO (Trimethylbenzoyl diphenylphosphine oxide)", cas: "75980-60-8", func: "photoinitiator", mw: 348.4, density: 1.16, cmr: "Repr.1B", sml: null, note: "Reclassified Repr.1B (CLP Delegated Reg (EU) 2024/197, applies 01-Sep-2025). Not eligible for FCM ink positive lists." },
  { name: "TPO-L (Ethyl trimethylbenzoyl phenylphosphinate)", cas: "84434-11-7", func: "photoinitiator", mw: 316.3, density: 1.10, cmr: null, sml: null, note: "Not CMR-classified; common TPO replacement. Liquid, can show higher mobility." },
  { name: "BAPO / IRG 819 (Bis-acylphosphine oxide)", cas: "162881-26-7", func: "photoinitiator", mw: 418.5, density: 1.15, cmr: null, sml: null, note: "Under regulatory scrutiny; monitor for future CMR action." },
  { name: "ITX (Isopropylthioxanthone)", cas: "5495-84-1", func: "photoinitiator", mw: 254.3, density: 1.20, cmr: null, sml: null, note: "Historic migration incident (infant milk). Highly mobile; treat with caution." },
  { name: "Benzophenone", cas: "119-61-9", func: "photoinitiator", mw: 182.2, density: 1.11, cmr: null, sml: 0.6, note: "EU 10/2011 SML 0.6 mg/kg (group). Endocrine-disruptor scrutiny." },
  { name: "4-Methylbenzophenone", cas: "134-84-9", func: "photoinitiator", mw: 196.2, density: 1.08, cmr: null, sml: null, note: "Associated with benzophenone group restriction; verify current limit." },
  { name: "4-Phenylbenzophenone (PBZ)", cas: "2128-93-0", func: "photoinitiator", mw: 258.3, density: 1.18, cmr: "Repr.1B", sml: null, note: "ECHA Repr.1B (2018). Avoid for sensitive packaging." },
  { name: "Darocur 1173 (HMPP)", cas: "7473-98-5", func: "photoinitiator", mw: 164.2, density: 1.08, cmr: null, sml: null, note: "Low MW, mobile cleavage products." },
  { name: "IRG 184 (HCPK)", cas: "947-19-3", func: "photoinitiator", mw: 204.3, density: 1.10, cmr: null, sml: null, note: "Cyclohexyl phenyl ketone." },
  { name: "IRG 651 (BDK)", cas: "24650-42-8", func: "photoinitiator", mw: 256.3, density: 1.10, cmr: null, sml: null, note: "Benzil dimethyl ketal; yields methyl benzoate odour." },
  { name: "IRG 369 (BDMB)", cas: "119313-12-1", func: "photoinitiator", mw: 366.5, density: 1.16, cmr: "Repr.1B", sml: null, note: "Repr.1B; not for FCM." },
  { name: "IRG 907 (MMMP)", cas: "71868-10-5", func: "photoinitiator", mw: 311.4, density: 1.16, cmr: "Muta.1B", sml: null, note: "Muta.1B classification." },

  // --- Amine synergists ---
  { name: "EDB (Ethyl 4-dimethylaminobenzoate)", cas: "10287-53-3", func: "synergist", mw: 193.2, density: 1.07, cmr: "Repr.1B", sml: null, note: "ECHA Repr.1B (2018). Avoid for sensitive packaging." },
  { name: "EHA (2-Ethylhexyl 4-dimethylaminobenzoate)", cas: "21245-02-3", func: "synergist", mw: 277.4, density: 0.99, cmr: "Repr.1B", sml: null, note: "ECHA Repr.1B (2018). Avoid for sensitive packaging." },
  { name: "Polymeric aminobenzoate synergist", cas: "—", func: "synergist", mw: 1100, density: 1.10, cmr: null, sml: null, note: "High-MW synergist; low migration potential (MW>1000 Da)." },

  // --- Monomers (acrylates) ---
  { name: "TPGDA (Tripropylene glycol diacrylate)", cas: "42978-66-5", func: "monomer", mw: 300.4, density: 1.03, cmr: null, sml: null, note: "Difunctional diluent; skin sensitiser." },
  { name: "DPGDA (Dipropylene glycol diacrylate)", cas: "57472-68-1", func: "monomer", mw: 242.3, density: 1.04, cmr: null, sml: null, note: "Difunctional diluent." },
  { name: "HDDA (1,6-Hexanediol diacrylate)", cas: "13048-33-4", func: "monomer", mw: 226.3, density: 1.01, cmr: null, sml: null, note: "Strong skin sensitiser; mobile." },
  { name: "TMPTA (Trimethylolpropane triacrylate)", cas: "15625-89-5", func: "monomer", mw: 296.3, density: 1.11, cmr: null, sml: null, note: "Trifunctional crosslinker." },
  { name: "GPTA / OTA480 (Glyceryl propoxy triacrylate)", cas: "52408-84-1", func: "monomer", mw: 428.0, density: 1.10, cmr: null, sml: null, note: "Trifunctional; lower odour." },
  { name: "IBOA (Isobornyl acrylate)", cas: "5888-33-5", func: "monomer", mw: 208.3, density: 0.99, cmr: null, sml: null, note: "Monofunctional; volatile, odour." },
  { name: "PEA (2-Phenoxyethyl acrylate)", cas: "48145-04-6", func: "monomer", mw: 192.2, density: 1.10, cmr: null, sml: null, note: "Monofunctional; common in inkjet." },
  { name: "ACMO (Acryloyl morpholine)", cas: "5117-12-4", func: "monomer", mw: 141.2, density: 1.12, cmr: null, sml: null, note: "Low MW, high mobility; reactivity high." },
  { name: "EOEOEA (Ethoxyethoxyethyl acrylate)", cas: "7328-17-8", func: "monomer", mw: 188.2, density: 1.01, cmr: null, sml: null, note: "Monofunctional; flexibiliser." },
  { name: "VEEA (Vinyloxyethoxyethyl acrylate)", cas: "86273-46-3", func: "monomer", mw: 200.2, density: 1.01, cmr: null, sml: null, note: "Dual-cure acrylate/vinyl ether." },
  { name: "CTFA (Cyclic TMP formal acrylate)", cas: "66492-51-1", func: "monomer", mw: 200.2, density: 1.09, cmr: null, sml: null, note: "Monofunctional; low odour." },

  // --- Oligomers ---
  { name: "Aliphatic urethane acrylate (oligomer)", cas: "—", func: "oligomer", mw: 1500, density: 1.12, cmr: null, sml: null, note: "High MW; low migration (>1000 Da)." },
  { name: "Epoxy acrylate (oligomer)", cas: "—", func: "oligomer", mw: 1000, density: 1.15, cmr: null, sml: null, note: "MW ~1000; verify low-MW tail." },
  { name: "Polyester acrylate (oligomer)", cas: "—", func: "oligomer", mw: 1200, density: 1.13, cmr: null, sml: null, note: "High MW; low migration." },

  // --- Additives / pigment ---
  { name: "Polymerisation stabiliser (e.g. Genorad-type)", cas: "—", func: "additive", mw: 250, density: 1.05, cmr: null, sml: null, note: "Present at low %, but verify identity & limit." },
  { name: "Polyether-mod. silicone surfactant", cas: "—", func: "additive", mw: 3000, density: 1.04, cmr: null, sml: null, note: "High MW; low migration." },
  { name: "Organic pigment (generic, bound)", cas: "—", func: "pigment", mw: 5000, density: 1.40, cmr: null, sml: null, note: "Insoluble/high MW; check PAA & impurity profile." },
];

/* Worked example formula used by the "Load example" button. */
export const EXAMPLE = [
  { func: "photoinitiator", name: "TPO-L (Ethyl trimethylbenzoyl phenylphosphinate)", cas: "84434-11-7", mw: 316.3, cmr: null, sml: null, wtPct: 6, note: "" },
  { func: "photoinitiator", name: "ITX (Isopropylthioxanthone)", cas: "5495-84-1", mw: 254.3, cmr: null, sml: null, wtPct: 2, note: "" },
  { func: "synergist", name: "EHA (2-Ethylhexyl 4-dimethylaminobenzoate)", cas: "21245-02-3", mw: 277.4, cmr: "Repr.1B", sml: null, wtPct: 3, note: "" },
  { func: "monomer", name: "ACMO (Acryloyl morpholine)", cas: "5117-12-4", mw: 141.2, cmr: null, sml: null, wtPct: 18, note: "" },
  { func: "monomer", name: "PEA (2-Phenoxyethyl acrylate)", cas: "48145-04-6", mw: 192.2, cmr: null, sml: null, wtPct: 25, note: "" },
  { func: "monomer", name: "HDDA (1,6-Hexanediol diacrylate)", cas: "13048-33-4", mw: 226.3, cmr: null, sml: null, wtPct: 12, note: "" },
  { func: "oligomer", name: "Aliphatic urethane acrylate (oligomer)", cas: "—", mw: 1500, cmr: null, sml: null, wtPct: 28, note: "" },
  { func: "pigment", name: "Organic pigment (generic, bound)", cas: "—", mw: 5000, cmr: null, sml: null, wtPct: 6, note: "" },
].map((r, i) => ({ id: "ex" + i, ...r }));
