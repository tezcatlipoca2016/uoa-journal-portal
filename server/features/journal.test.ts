import { describe, it, expect, beforeEach, vi } from "vitest";
import { journalRouter, adminJournalRouter } from "./journal";
import type { TrpcContext } from "../_core/context";
import type { User } from "../../drizzle/schema";

function createMockContext(user: User | null): TrpcContext {
  return {
    user,
    req: { protocol: "https", headers: {} } as any,
    res: { clearCookie: vi.fn() } as any,
  };
}

const mockStudent: User = {
  id: 1,
  openId: "student-1",
  name: "John Doe",
  email: "john@example.com",
  loginMethod: "manus",
  role: "user",
  parentEmail: "parent@example.com",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const mockAdmin: User = {
  id: 2,
  openId: "admin-1",
  name: "Admin User",
  email: "admin@example.com",
  loginMethod: "manus",
  role: "admin",
  parentEmail: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

describe("Journal Router", () => {
  describe("submit", () => {
    it("should require authentication", async () => {
      const ctx = createMockContext(null);
      const caller = journalRouter.createCaller(ctx);

      try {
        await caller.submit({
          weekNumber: 1,
          content: {
            sportsAndPractice: {
              sport: "Test",
              schedule: "Test",
              keyDrills: "Test",
              performanceReflection: "Test",
              physicalState: "Test",
              mentalState: "Test",
              goalsForNextWeek: "Test",
            },
            academics: {
              classesAttended: "Test",
              majorAssignments: "Test",
              performanceReflection: "Test",
              teacherInteractions: "Test",
              goalsForNextWeek: "Test",
            },
            homeDormLife: {
              livingSituation: "Test",
              dailyRoutine: "Test",
              personalActivities: "Test",
              emotionalWellbeing: "Test",
              nutritionAndSleep: "Test",
              goalsForNextWeek: "Test",
            },
            communityAndSocial: {
              localCommunity: "Test",
              studentInteractions: "Test",
              internationalStudents: "Test",
              culturalAdjustment: "Test",
              goalsForNextWeek: "Test",
            },
            overallReflection: {
              biggestLearning: "Test",
              gratitude: "Test",
              areasForGrowth: "Test",
              futureGoals: "Test",
            },
          },
        });
        expect.fail("Should have thrown UNAUTHORIZED");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });

    it("should allow authenticated student to submit", async () => {
      const ctx = createMockContext(mockStudent);
      const caller = journalRouter.createCaller(ctx);

      const result = await caller.submit({
        weekNumber: 1,
        content: {
          sportsAndPractice: {
            sport: "Basketball",
            schedule: "Mon-Fri 3pm",
            keyDrills: "Shooting drills",
            performanceReflection: "Good performance",
            physicalState: "Excellent",
            mentalState: "Focused",
            goalsForNextWeek: "Improve free throws",
          },
          academics: {
            classesAttended: "All classes",
            majorAssignments: "Math homework",
            performanceReflection: "Good progress",
            teacherInteractions: "Positive",
            goalsForNextWeek: "Maintain GPA",
          },
          homeDormLife: {
            livingSituation: "Dorm room",
            dailyRoutine: "Regular schedule",
            personalActivities: "Reading",
            emotionalWellbeing: "Good",
            nutritionAndSleep: "8 hours sleep",
            goalsForNextWeek: "Better nutrition",
          },
          communityAndSocial: {
            localCommunity: "Volunteering",
            studentInteractions: "Good friendships",
            internationalStudents: "Making friends",
            culturalAdjustment: "Adapting well",
            goalsForNextWeek: "Join club",
          },
          overallReflection: {
            biggestLearning: "Time management",
            gratitude: "Grateful for opportunity",
            areasForGrowth: "Leadership skills",
            futureGoals: "Professional athlete",
          },
        },
      });

      expect(result.success).toBe(true);
      expect(result.message).toBe("Journal submitted successfully");
    });
  });

  describe("listMine", () => {
    it("should require authentication", async () => {
      const ctx = createMockContext(null);
      const caller = journalRouter.createCaller(ctx);

      try {
        await caller.listMine();
        expect.fail("Should have thrown UNAUTHORIZED");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });
});

describe("Admin Journal Router", () => {
  describe("listAll", () => {
    it("should require admin role", async () => {
      const ctx = createMockContext(mockStudent);
      const caller = adminJournalRouter.createCaller(ctx);

      try {
        await caller.listAll();
        expect.fail("Should have thrown FORBIDDEN");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should allow admin to list all journals", async () => {
      const ctx = createMockContext(mockAdmin);
      const caller = adminJournalRouter.createCaller(ctx);

      const result = await caller.listAll();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("review", () => {
    it("should require admin role", async () => {
      const ctx = createMockContext(mockStudent);
      const caller = adminJournalRouter.createCaller(ctx);

      try {
        await caller.review({
          journalId: 1,
          decision: "approved",
          internalNotes: "Good work",
        });
        expect.fail("Should have thrown FORBIDDEN");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("forwardToParent", () => {
    it("should require admin role", async () => {
      const ctx = createMockContext(mockStudent);
      const caller = adminJournalRouter.createCaller(ctx);

      try {
        await caller.forwardToParent({ journalId: 1 });
        expect.fail("Should have thrown FORBIDDEN");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });
});
