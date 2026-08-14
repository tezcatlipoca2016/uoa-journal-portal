import { describe, expect, it } from "vitest";
import { evaluatePassword, passwordMeetsPolicy } from "./passwordPolicy";

describe("password policy", () => {
  it("identifies a complete strong password", () => {
    const strength = evaluatePassword("Journal!2026");
    expect(strength.score).toBe(5);
    expect(strength.meetsPolicy).toBe(true);
    expect(passwordMeetsPolicy("Journal!2026")).toBe(true);
  });

  it("rejects passwords that do not include all required character types", () => {
    const strength = evaluatePassword("password123");
    expect(strength.meetsPolicy).toBe(false);
    expect(passwordMeetsPolicy("password123")).toBe(false);
  });
});
