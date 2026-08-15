import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { journalRouter, adminJournalRouter } from "./features/journal";
import { z } from "zod";
import { sdk } from "./_core/sdk";
import { passwordMeetsPolicy, PASSWORD_POLICY_MESSAGE } from "../shared/passwordPolicy";
import { ENV } from "./_core/env";

const strongPasswordInput = z.string().refine(passwordMeetsPolicy, {
  message: PASSWORD_POLICY_MESSAGE,
});

function requestOrigin(req: { headers: Record<string, string | string[] | undefined>; protocol?: string }) {
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin) return origin;
  if (ENV.publicAppUrl) return ENV.publicAppUrl;
  const host = req.headers.host;
  if (typeof host === "string" && host) return `${req.protocol || "https"}://${host}`;
  return "http://localhost:3000";
}

/**
 * Admin-only procedure that checks if user has admin role
 */
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user?.role !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'This action requires admin privileges',
    });
  }
  return next({ ctx });
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    register: publicProcedure
      .input(z.object({
        name: z.string().min(1, "Name is required"),
        email: z.string().email("Valid email is required"),
        password: strongPasswordInput,
      }))
      .mutation(async ({ ctx, input }) => {
        const { getUserByEmail, createUserWithPassword } = await import('./db');
        const existing = await getUserByEmail(input.email);
        if (existing) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'An account with this email already exists',
          });
        }
        const user = await createUserWithPassword(input.name, input.email, input.password);
        if (!user) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create user',
          });
        }
        // Create session token using the same JWT mechanism
        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name || '',
          expiresInMs: ONE_YEAR_MS,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
        return { success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
      }),
    login: publicProcedure
      .input(z.object({
        email: z.string().email("Valid email is required"),
        password: z.string().min(1, "Password is required"),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getUserByEmail, verifyPassword } = await import('./db');
        const user = await getUserByEmail(input.email);
        if (!user) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid email or password',
          });
        }
        const valid = await verifyPassword(user, input.password);
        if (!valid) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid email or password',
          });
        }
        // Create session token
        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name || '',
          expiresInMs: ONE_YEAR_MS,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
        return { success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
      }),
    requestPasswordReset: publicProcedure
      .input(z.object({
        email: z.string().email("Valid email is required"),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getUserByEmail, setResetToken } = await import('./db');
        const user = await getUserByEmail(input.email);
        // Always return success to prevent email enumeration
        if (!user) {
          return { success: true };
        }
        // Generate a random token
        const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await setResetToken(input.email, token, expiresAt);
        const origin = requestOrigin(ctx.req);
        const resetUrl = `${origin}/reset-password?token=${token}`;
        const { sendPasswordResetEmail } = await import("./_core/resetEmail");
        await sendPasswordResetEmail({
          to: user.email || input.email,
          name: user.name,
          resetUrl,
          tokenId: token,
        });
        // Always return the same public response; never reveal account or provider state.
        return { success: true };
      }),
    resetPassword: publicProcedure
      .input(z.object({
        token: z.string().min(1, "Reset token is required"),
        password: strongPasswordInput,
      }))
      .mutation(async ({ input }) => {
        const { getUserByResetToken, updatePassword } = await import('./db');
        const user = await getUserByResetToken(input.token);
        if (!user) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Invalid or expired reset token',
          });
        }
        if (user.resetTokenExpires && new Date(user.resetTokenExpires) < new Date()) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Reset token has expired',
          });
        }
        await updatePassword(user.id, input.password);
        return { success: true };
      }),
    setupAdminPassword: protectedProcedure
      .input(z.object({
        email: z.string().email("Valid email is required").optional(),
        password: strongPasswordInput,
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Only administrators can set an administrator password",
          });
        }
        const loginEmail = (input.email || ctx.user.email || "").trim().toLowerCase();
        if (!loginEmail) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "An administrator login email is required before setting a password",
          });
        }
        const { getUserByEmail, updatePassword, updateUserLoginEmail } = await import("./db");
        if (loginEmail !== ctx.user.email) {
          const existingUser = await getUserByEmail(loginEmail);
          if (existingUser && existingUser.id !== ctx.user.id) {
            throw new TRPCError({
              code: "CONFLICT",
              message: "That email is already linked to another account",
            });
          }
          await updateUserLoginEmail(ctx.user.id, loginEmail);
        }
        await updatePassword(ctx.user.id, input.password);
        return { success: true, email: loginEmail };
      }),
  }),

  user: router({
    getProfile: protectedProcedure.query(({ ctx }) => {
      return ctx.user;
    }),
    updateProfile: protectedProcedure.input(z.object({
      parentEmail: z.string().email().optional(),
    })).mutation(({ ctx, input }) => {
      return { success: true, message: 'Profile updated' };
    }),
  }),

  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getNotificationsByStudentId } = await import('./db');
      const notificationList = await getNotificationsByStudentId(ctx.user.id);
      return { notifications: notificationList, total: notificationList.length };
    }),
    markAsRead: protectedProcedure.input(z.object({
      notificationId: z.number(),
    })).mutation(async ({ ctx, input }) => {
      const { markNotificationAsRead } = await import('./db');
      await markNotificationAsRead(input.notificationId);
      return { success: true };
    }),
  }),

  physicalCopy: router({
    request: publicProcedure
      .input(z.object({
        purchaserName: z.string().trim().min(2, "Your name is required").max(255),
        purchaserEmail: z.string().trim().email("A valid email is required"),
        studentName: z.string().trim().min(2, "Student name is required").max(255),
        journalId: z.number().int().positive().optional(),
        recipientName: z.string().trim().max(255).optional(),
        shippingAddress: z.string().trim().max(2000).optional(),
        shippingCity: z.string().trim().max(160).optional(),
        shippingRegion: z.string().trim().max(160).optional(),
        shippingPostalCode: z.string().trim().max(32).optional(),
        shippingCountry: z.string().trim().length(2).optional(),
        phone: z.string().trim().max(64).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createPhysicalCopyOrder, updatePhysicalCopyOrderCheckout } = await import("./db");
        const requestToken = crypto.randomUUID().replace(/-/g, "");
        const order = await createPhysicalCopyOrder({
          ...input,
          requestToken,
          purchaserEmail: input.purchaserEmail.toLowerCase(),
          shippingCountry: input.shippingCountry?.toUpperCase() || "US",
        });
        const origin = requestOrigin(ctx.req);
        const { createPhysicalCopyCheckoutSession } = await import("./_core/physicalCopyCheckout");
        const checkout = await createPhysicalCopyCheckoutSession(order, origin);
        if (checkout.mode === "checkout") {
          await updatePhysicalCopyOrderCheckout(requestToken, checkout.sessionId);
          return { success: true, requestToken, checkoutMode: "checkout" as const, checkoutUrl: checkout.checkoutUrl };
        }
        return { success: true, requestToken, checkoutMode: "draft" as const };
      }),
  }),

  journal: journalRouter,
  admin: adminJournalRouter,
});

export type AppRouter = typeof appRouter;
