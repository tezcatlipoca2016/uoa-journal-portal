import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { generateJournalPdf } from "./_core/journalPdf";
import { buildPasswordResetEmail, sendPasswordResetEmail } from "./_core/resetEmail";

const projectRoot = resolve(import.meta.dirname, "..");
const physicalCopyPage = readFileSync(resolve(projectRoot, "client/src/pages/PhysicalCopy.tsx"), "utf8");
const forgotPasswordPage = readFileSync(resolve(projectRoot, "client/src/pages/ForgotPassword.tsx"), "utf8");

describe("draft fulfillment and secure reset delivery", () => {
  it("keeps the $99 family request as a saved draft without a payment form", () => {
    expect(physicalCopyPage).toContain("$99 USD");
    expect(physicalCopyPage).toContain("Draft checkout");
    expect(physicalCopyPage).toContain("no payment is collected");
  });

  it("creates a valid portable PDF without an external server dependency", async () => {
    const pdf = await generateJournalPdf({
      studentName: "Student Athlete",
      journal: { id: 1, weekNumber: 4, status: "approved", submittedAt: new Date("2026-08-01T00:00:00Z"), content: { sportsAndPractice: { sport: "Soccer" } } },
    });
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.length).toBeGreaterThan(800);
  });

  it("builds a reset email while keeping tokens off the browser confirmation screen", async () => {
    const email = buildPasswordResetEmail("Student", "https://example.test/reset-password?token=secure-token");
    expect(email.text).toContain("secure-token");
    expect(forgotPasswordPage).not.toContain("resetToken");
    expect(forgotPasswordPage).toContain("reset link is never shown");
    await expect(sendPasswordResetEmail({ to: "student@example.com", name: "Student", resetUrl: "https://example.test/reset-password?token=secure-token", tokenId: "secure-token" })).resolves.toMatchObject({ delivered: false, reason: "not_configured" });
  });
});
