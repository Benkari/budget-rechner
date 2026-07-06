import { describe, expect, it } from "vitest";
import {
  banknoteStackKm,
  banknoteWeightTonnes,
  eurosPerSecond,
  everestMultiple,
  perCapitaPerDay,
  yearsToEarn,
} from "./index";

const TOTAL_2026_MIO = 125_852;

describe("fun-fact arithmetic", () => {
  it("spends roughly 4,000 EUR per second", () => {
    expect(eurosPerSecond(TOTAL_2026_MIO)).toBeCloseTo(3_990.9, 0);
  });

  it("is about 37.5 EUR per inhabitant per day", () => {
    expect(perCapitaPerDay(TOTAL_2026_MIO, 9_197_213)).toBeCloseTo(37.5, 1);
  });

  it("stacks to ~126 km in 100-euro notes (about 14 Everests)", () => {
    expect(banknoteStackKm(TOTAL_2026_MIO)).toBeCloseTo(125.9, 1);
    expect(everestMultiple(TOTAL_2026_MIO)).toBeCloseTo(14.2, 1);
  });

  it("weighs ~1,284 tonnes in 100-euro notes", () => {
    expect(banknoteWeightTonnes(TOTAL_2026_MIO)).toBeCloseTo(1_283.7, 0);
  });

  it("takes millions of years to earn on a typical salary", () => {
    expect(yearsToEarn(TOTAL_2026_MIO, 36_400)).toBeCloseTo(3_457_473, -1);
    expect(() => yearsToEarn(TOTAL_2026_MIO, 0)).toThrow(RangeError);
  });
});
