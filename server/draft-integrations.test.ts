import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createPhysicalCopyCheckoutSession, PHYSICAL_COPY_PRICE_CENTS } from "./_core/physicalCopyCheckout";
import { generateJournalPdf } from "./_core/journalPdf";
import { buildPasswordResetEmail, sendPasswordResetEmail } from "./_core/resetEmail";

const projectRoot = resolve(import.meta.dirname, "..");
const physicalCopyPage = readFileSync(resolve(projectRoot, "client/src/pages/PhysicalCopy.tsx"), "utf8");
const forgotPasswordPage = readFileSync(resolve(projectRoot, "client/src/pages/ForgotPassword.tsx"), "utf8");

describe("draft physical-copy checkout and print fulfillment", () => {
  it("keeps the Stripe checkout configuration at the $99 server-owned price", () => {
    expect(PHYSICAL_COPY_PRICE_CENTS).toBe(9900);
    expect(physicalCopyPage).toContain("Draft checkout");
    expect(physicalCopyPage).toContain("no payment is collected");
  });

  it("does not create an external checkout while draft mode is active", async () => {
    const result = await createPhysicalCopyCheckoutSession({
      id: 1,
      requestToken: "order-token",
      purchaserName: "Family Member",
      purchaserEmail: "family@example.com",
      studentName: "Student Athlete",
      journalId: null,
      recipientName: null,
      shippingAddress: null,
      shippingCity: null,
      shippingRegion: null,
      shippingPostalCode: null,
      shippingCountry: "US",
      phone: null,
      stripeCheckoutSessionId: null,
      stripePaymentIntentId: null,
      fulfillmentStatus: "draft",
      createdAt: new Date(),
      updatedAt: new Date(),
    }, "https://example.test");
    expect(result).toMatchObject({ mode: "draft" });
  });

  it("creates a printable PDF document for a structured journal", async () => {
    const pdf = await generateJournalPdf({
      studentName: "Student Athlete",
      journal: {
        id: 8,
        weekNumber: 4,
        status: "approved",
        submittedAt: new Date("2026-08-01T00:00:00Z"),
        content: { sportsAndPractice: { sport: "Soccer", schedule: "Two sessions" } },
      },
    });
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    expect(pdf.length).toBeGreaterThan(1000);
  });
});

describe("password reset email delivery", () => {
  it("creates a reset email without exposing the token in the browser UI", () => {
    const email = buildPasswordResetEmail("Student", "https://example.test/reset-password?token=secure-token");
    expect(email.subject).toContain("Reset");
    expect(email.text).toContain("secure-token");
    expect(forgotPasswordPage).not.toContain("resetToken");
    expect(forgotPasswordPage).toContain("reset link is never shown");
  });

  it("uses the safe not-configured fallback until a Resend key is added", async () => {
    const delivery = await sendPasswordResetEmail({
      to: "student@example.com",
      name: "Student",
      resetUrl: "https://example.test/reset-password?token=secure-token",
      tokenId: "secure-token",
    });
    expect(delivery).toEqual({ delivered: false, reason: "not_configured" });
  });
});
