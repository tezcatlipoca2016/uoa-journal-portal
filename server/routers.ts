import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { journalRouter, adminJournalRouter } from "./features/journal";
import { z } from "zod";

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

  journal: journalRouter,
  admin: adminJournalRouter,
});

export type AppRouter = typeof appRouter;
