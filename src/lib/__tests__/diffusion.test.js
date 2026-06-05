import { describe, it, expect } from "vitest";
import { piringerDp_cm2s, releaseFraction } from "../diffusion.js";

describe("piringerDp_cm2s", () => {
  it("returns 0 for a functional barrier layer", () => {
    expect(piringerDp_cm2s("Aluminium (barrier)", 200, 20)).toBe(0);
    expect(piringerDp_cm2s("Glass (barrier)", 200, 20)).toBe(0);
  });
  it("returns a positive coefficient for a polyolefin", () => {
    expect(piringerDp_cm2s("PP (homopolymer)", 250, 40)).toBeGreaterThan(0);
  });
  it("increases with temperature", () => {
    const lo = piringerDp_cm2s("PP (homopolymer)", 250, 5);
    const hi = piringerDp_cm2s("PP (homopolymer)", 250, 60);
    expect(hi).toBeGreaterThan(lo);
  });
  it("decreases with molecular mass", () => {
    const small = piringerDp_cm2s("LDPE", 150, 25);
    const big = piringerDp_cm2s("LDPE", 600, 25);
    expect(small).toBeGreaterThan(big);
  });
});

describe("releaseFraction", () => {
  it("is zero at or below Fo = 0", () => {
    expect(releaseFraction(0)).toBe(0);
    expect(releaseFraction(-1)).toBe(0);
  });
  it("is bounded in [0,1] and monotonic in Fo", () => {
    const a = releaseFraction(0.01);
    const b = releaseFraction(0.1);
    const c = releaseFraction(1.0);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
    expect(c).toBeLessThanOrEqual(1);
  });
  it("approaches full release at large Fo", () => {
    expect(releaseFraction(2.5)).toBeGreaterThan(0.8);
  });
});
