import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

type CookieCall = { name: string; options: Record<string, unknown> };

function createMockContext(user: User | null): {
  ctx: TrpcContext;
  setCookies: CookieCall[];
} {
  const setCookies: CookieCall[] = [];
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      cookie: (name: string, options: Record<string, unknown>) => {
        setCookies.push({ name, options });
      },
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
  return { ctx, setCookies };
}

const mockStudent: User = {
  id: 1,
  openId: "local_test_student",
  name: "Test Student",
  email: "student@test.com",
  loginMethod: "password",
  role: "user",
  parentEmail: null,
  passwordHash: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const mockAdmin: User = {
  id: 2,
  openId: "local_test_admin",
  name: "Test Admin",
  email: "admin@test.com",
  loginMethod: "password",
  role: "admin",
  parentEmail: null,
  passwordHash: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

// Mock the dynamic import of ./db
vi.mock("./db", () => ({
  getUserByEmail: vi.fn(),
  createUserWithPassword: vi.fn(),
  verifyPassword: vi.fn(),
  getUserByOpenId: vi.fn(),
  upsertUser: vi.fn(),
  setResetToken: vi.fn(),
  getUserByResetToken: vi.fn(),
  updatePassword: vi.fn(),
}));

// Mock the SDK's createSessionToken
vi.mock("./_core/sdk", () => ({
  sdk: {
    createSessionToken: vi.fn().mockResolvedValue("mock-session-token"),
  },
}));

import { getUserByEmail, createUserWithPassword, verifyPassword, setResetToken, getUserByResetToken, updatePassword } from "./db";

describe("auth.register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects duplicate email registration", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(mockStudent);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.register({
        name: "New Student",
        email: "student@test.com",
        password: "password123",
      })
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("creates a new user and sets session cookie", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(undefined);
    vi.mocked(createUserWithPassword).mockResolvedValue(mockStudent);
    const { ctx, setCookies } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.register({
      name: "New Student",
      email: "new@test.com",
      password: "password123",
    });

    expect(result.success).toBe(true);
    expect(result.user.name).toBe("Test Student");
    expect(setCookies).toHaveLength(1);
    expect(setCookies[0]?.name).toBe("app_session_id");
  });
});

describe("auth.login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unknown email", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(undefined);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({ email: "nobody@test.com", password: "pass" })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects wrong password", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(mockStudent);
    vi.mocked(verifyPassword).mockResolvedValue(false);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.login({ email: "student@test.com", password: "wrong" })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("logs in student with correct password and sets cookie", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(mockStudent);
    vi.mocked(verifyPassword).mockResolvedValue(true);
    const { ctx, setCookies } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.login({
      email: "student@test.com",
      password: "password123",
    });

    expect(result.success).toBe(true);
    expect(result.user.role).toBe("user");
    expect(setCookies).toHaveLength(1);
    expect(setCookies[0]?.name).toBe("app_session_id");
  });

  it("logs in admin with correct password and returns admin role", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(mockAdmin);
    vi.mocked(verifyPassword).mockResolvedValue(true);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.login({
      email: "admin@test.com",
      password: "adminpass",
    });

    expect(result.success).toBe(true);
    expect(result.user.role).toBe("admin");
  });
});

describe("auth.requestPasswordReset", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns success even for unknown email (prevents enumeration)", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(undefined);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.requestPasswordReset({ email: "nobody@test.com" });
    expect(result.success).toBe(true);
    expect(setResetToken).not.toHaveBeenCalled();
  });

  it("generates a reset token for a known user", async () => {
    vi.mocked(getUserByEmail).mockResolvedValue(mockStudent);
    vi.mocked(setResetToken).mockResolvedValue(undefined);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.requestPasswordReset({ email: "student@test.com" });
    expect(result.success).toBe(true);
    expect(result.resetToken).toBeTruthy();
    expect(setResetToken).toHaveBeenCalledWith("student@test.com", result.resetToken, expect.any(Date));
  });
});

describe("auth.resetPassword", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects an invalid reset token", async () => {
    vi.mocked(getUserByResetToken).mockResolvedValue(undefined);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.resetPassword({ token: "bad-token", password: "newpass123" })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("rejects an expired reset token", async () => {
    const expiredUser = { ...mockStudent, resetToken: "expired-token", resetTokenExpires: new Date(Date.now() - 3600000) };
    vi.mocked(getUserByResetToken).mockResolvedValue(expiredUser as any);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.auth.resetPassword({ token: "expired-token", password: "newpass123" })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("updates password for a valid token", async () => {
    const validUser = { ...mockStudent, id: 1, resetToken: "valid-token", resetTokenExpires: new Date(Date.now() + 3600000) };
    vi.mocked(getUserByResetToken).mockResolvedValue(validUser as any);
    vi.mocked(updatePassword).mockResolvedValue(undefined);
    const { ctx } = createMockContext(null);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.resetPassword({ token: "valid-token", password: "newpass123" });
    expect(result.success).toBe(true);
    expect(updatePassword).toHaveBeenCalledWith(1, "newpass123");
  });
});
