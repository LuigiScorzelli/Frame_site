import { describe, expect, it } from "vitest";
import { statisticheAttive } from "./iubenda";

describe("statisticheAttive", () => {
  it("starts PostHog, Umami, Vercel Analytics and Speed Insights only with iubenda configured and Misurazione accepted", () => {
    expect(statisticheAttive(true, true)).toBe(true);
    expect(statisticheAttive(true, false)).toBe(false);
    // Without iubenda useConsenso() returns true, but no statistics start.
    expect(statisticheAttive(false, true)).toBe(false);
    expect(statisticheAttive(false, false)).toBe(false);
  });
});
