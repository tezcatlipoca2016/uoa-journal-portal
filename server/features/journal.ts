import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  createJournal,
  getJournalsByStudentId,
  getJournalById,
  getAllJournals,
  getReviewByJournalId,
  createReview,
  updateJournalStatus,
  updateReviewForwardStatus,
  createNotification,
} from "../db";
import { notifyOwner } from "../_core/notification";

const journalContentSchema = z.object({
  sportsAndPractice: z.object({
    sport: z.string(),
    schedule: z.string(),
    keyDrills: z.string(),
    performanceReflection: z.string(),
    physicalState: z.string(),
    mentalState: z.string(),
    goalsForNextWeek: z.string(),
  }),
  academics: z.object({
    classesAttended: z.string(),
    majorAssignments: z.string(),
    performanceReflection: z.string(),
    teacherInteractions: z.string(),
    goalsForNextWeek: z.string(),
  }),
  homeDormLife: z.object({
    livingSituation: z.string(),
    dailyRoutine: z.string(),
    personalActivities: z.string(),
    emotionalWellbeing: z.string(),
    nutritionAndSleep: z.string(),
    goalsForNextWeek: z.string(),
  }),
  communityAndSocial: z.object({
    localCommunity: z.string(),
    studentInteractions: z.string(),
    internationalStudents: z.string(),
    culturalAdjustment: z.string(),
    goalsForNextWeek: z.string(),
  }),
  overallReflection: z.object({
    biggestLearning: z.string(),
    gratitude: z.string(),
    areasForGrowth: z.string(),
    futureGoals: z.string(),
    additionalNotes: z.string().optional(),
  }),
});

export const journalRouter = router({
  submit: protectedProcedure
    .input(
      z.object({
        weekNumber: z.number().int().positive(),
        content: journalContentSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      try {
        await createJournal(ctx.user.id, input.weekNumber, input.content);
        return { success: true, message: "Journal submitted successfully" };
      } catch (error) {
        console.error("Failed to submit journal:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to submit journal",
        });
      }
    }),

  listMine: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }

    try {
      const journals = await getJournalsByStudentId(ctx.user.id);
      return journals;
    } catch (error) {
      console.error("Failed to fetch journals:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch journals",
      });
    }
  }),

  getById: protectedProcedure
    .input(z.object({ journalId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED" });
      }

      try {
        const journal = await getJournalById(input.journalId);
        if (!journal) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Journal not found",
          });
        }

        if (ctx.user.role !== "admin" && journal.studentId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You do not have permission to view this journal",
          });
        }

        return journal;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Failed to fetch journal:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch journal",
        });
      }
    }),
});

export const adminJournalRouter = router({
  listAll: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }

    try {
      const journals = await getAllJournals();
      return journals;
    } catch (error) {
      console.error("Failed to fetch all journals:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch journals",
      });
    }
  }),

  review: protectedProcedure
    .input(
      z.object({
        journalId: z.number(),
        decision: z.enum(["approved", "held", "rejected"]),
        internalNotes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      try {
        const journal = await getJournalById(input.journalId);
        if (!journal) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Journal not found",
          });
        }

        await createReview(
          input.journalId,
          ctx.user.id,
          input.decision,
          input.internalNotes
        );

        let newStatus: "pending" | "approved" | "forwarded_to_parent" | "held" | "rejected";
        if (input.decision === "approved") {
          newStatus = "approved";
        } else if (input.decision === "held") {
          newStatus = "held";
        } else {
          newStatus = "rejected";
        }

        await updateJournalStatus(input.journalId, newStatus);

        // Create student notification
        const notificationMessages: Record<string, { title: string; message: string }> = {
          approved: {
            title: 'Journal Approved',
            message: 'Your journal entry for this week has been approved!',
          },
          held: {
            title: 'Journal Held for Review',
            message: 'Your journal entry has been held for further review. Please check for admin feedback.',
          },
          rejected: {
            title: 'Journal Requires Revision',
            message: 'Your journal entry requires revision. Please review the feedback and resubmit.',
          },
        };

        const notifMsg = notificationMessages[input.decision];
        await createNotification({
          studentId: journal.studentId,
          type: input.decision as 'approved' | 'held' | 'rejected',
          title: notifMsg.title,
          message: notifMsg.message,
          journalId: input.journalId,
          isRead: false,
        });

        return { success: true, message: `Journal ${input.decision}` };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Failed to review journal:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to review journal",
        });
      }
    }),

  forwardToParent: protectedProcedure
    .input(z.object({ journalId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      try {
        const journal = await getJournalById(input.journalId);
        if (!journal) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Journal not found",
          });
        }

        if (journal.status !== "approved") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Only approved journals can be forwarded to parents",
          });
        }

        const review = await getReviewByJournalId(input.journalId);
        if (!review) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Journal review not found",
          });
        }

        await updateJournalStatus(input.journalId, "forwarded_to_parent");
        await updateReviewForwardStatus(review.id, true);

        await notifyOwner({
          title: "Journal Forwarded to Parent",
          content: `Journal #${input.journalId} (Week ${journal.weekNumber}) has been forwarded to parent email.`,
        });

        return { success: true, message: "Journal forwarded to parent" };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("Failed to forward journal:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to forward journal",
        });
      }
    }),
});
