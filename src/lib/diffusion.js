/* ============================================================================
   DIFFUSION MODEL (Tier 2)

   piringerDp_cm2s  Upper-bound diffusion coefficient (Piringer model, JRC 2015):
        Dp = 1e4 * exp( Ap - 10454/T )           [cm^2/s]
        Ap = Ap' - 0.1351*M^(2/3) + 0.003*M - tau/T
     where M = relative molecular mass, T = absolute temperature (K).

   releaseFraction  Fraction of a migrant (initially deposited at the OUTER,
     non-food face) that has crossed a wall of thickness L into a perfect-sink
     food face, as a function of the Fourier number Fo = D*t/L^2. Solved by an
     explicit 1-D finite-difference scheme (reflective outer face, sink food
     face). Perfect sink => conservative upper bound on through-migration.
   ============================================================================ */

import { POLYMERS } from "../data/substrate.js";

export function piringerDp_cm2s(poly, mw, tempC) {
  const T = tempC + 273.15;
  const p = POLYMERS[poly];
  if (!p || p.barrier) return 0;
  const Ap = p.Ap - 0.1351 * Math.pow(mw, 2 / 3) + 0.003 * mw - p.tau / T;
  return 1e4 * Math.exp(Ap - 10454 / T); // cm^2/s
}

export function releaseFraction(Fo) {
  if (!(Fo > 0)) return 0;
  Fo = Math.min(Fo, 2.5);
  const N = 60, dx = 1 / N, r = 0.45;      // r = dt/dx^2 (explicit-scheme stability < 0.5)
  const dt = r * dx * dx;
  const steps = Math.min(Math.round(Fo / dt), 200000);
  let c = new Float64Array(N + 1);
  c[0] = 1 / dx;                            // all mass at outer face: integral over slab = 1
  for (let s = 0; s < steps; s++) {
    const nc = new Float64Array(N + 1);
    nc[0] = c[0] + r * (2 * c[1] - 2 * c[0]);                       // reflective outer face
    for (let i = 1; i < N; i++) nc[i] = c[i] + r * (c[i + 1] - 2 * c[i] + c[i - 1]);
    nc[N] = 0;                                                      // perfect-sink food face
    c = nc;
  }
  // released fraction = 1 - mass remaining in the slab (exact mass balance:
  // the only outlet is the sink node, so this equals cumulative through-migration)
  let remaining = 0;
  for (let i = 0; i <= N; i++) remaining += c[i] * dx;
  return Math.max(0, Math.min(1, 1 - remaining));
}
