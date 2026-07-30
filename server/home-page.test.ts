import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const homePageSource = readFileSync(
  resolve(import.meta.dirname, "../client/src/pages/Home.tsx"),
  "utf8",
);

describe("Home page visual dashboard", () => {
  it("keeps the core dashboard-style sections available to visitors", () => {
    expect(homePageSource).toContain("Student-Athlete Journal Platform");
    expect(homePageSource).toContain("Five Areas of Reflection");
    expect(homePageSource).toContain("How It Works");
    expect(homePageSource).toContain("Never Lose Your Progress");
    expect(homePageSource).toContain("Ready to Begin Your Journey?");
  });

  it("keeps the visual chart and motion components in the landing page", () => {
    expect(homePageSource).toContain('from "framer-motion"');
    expect(homePageSource).toContain("<motion.h1");
    expect(homePageSource).toContain("RadialBarChart");
    expect(homePageSource).toContain("ResponsiveContainer");
    expect(homePageSource).toContain("reflectionData");
  });

  it("uses local /login and /register routes instead of Manus OAuth", () => {
    expect(homePageSource).toContain('href="/login"');
    expect(homePageSource).toContain('href="/register"');
    expect(homePageSource).not.toContain("getLoginUrl");
  });
});
