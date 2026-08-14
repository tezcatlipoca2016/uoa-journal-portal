import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const pageDirectory = import.meta.dirname;
const registerSource = readFileSync(resolve(pageDirectory, "Register.tsx"), "utf8");
const resetSource = readFileSync(resolve(pageDirectory, "ResetPassword.tsx"), "utf8");
const adminSetupSource = readFileSync(resolve(pageDirectory, "AdminPasswordSetup.tsx"), "utf8");
const routerSource = readFileSync(resolve(pageDirectory, "../../../server/routers.ts"), "utf8");

describe("authentication experience", () => {
  it("uses password-strength guidance and policy enforcement on registration", () => {
    expect(registerSource).toContain("PasswordStrengthMeter");
    expect(registerSource).toContain("passwordMeetsPolicy(password)");
    expect(routerSource).toContain("strongPasswordInput");
  });

  it("reads reset tokens from the browser query and redirects after success", () => {
    expect(resetSource).toContain("window.location.search");
    expect(resetSource).toContain("secondsRemaining");
    expect(resetSource).toContain('navigate("/login")');
    expect(resetSource).toContain("Password reset complete");
  });

  it("keeps administrator password setup behind the protected server procedure", () => {
    expect(adminSetupSource).toContain("trpc.auth.setupAdminPassword");
    expect(adminSetupSource).toContain("Administrator login email");
    expect(adminSetupSource).toContain('user.role !== "admin"');
    expect(routerSource).toContain("setupAdminPassword: protectedProcedure");
    expect(routerSource).toContain("An administrator login email is required");
    expect(routerSource).toContain("Only administrators can set an administrator password");
  });
});
