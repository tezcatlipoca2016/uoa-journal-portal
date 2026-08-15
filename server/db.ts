import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, journals, journalReviews, notifications, InsertNotification, physicalCopyOrders, PhysicalCopyOrder } from "../drizzle/schema";
import { ENV } from './_core/env';
import bcrypt from "bcryptjs";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserWithPassword(name: string, email: string, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const passwordHash = await bcrypt.hash(password, 10);
  const openId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  await db.insert(users).values({
    openId,
    name,
    email,
    loginMethod: "password",
    passwordHash,
  });
  return await getUserByOpenId(openId);
}

export async function verifyPassword(user: { passwordHash: string | null }, password: string) {
  if (!user.passwordHash) return false;
  return bcrypt.compare(password, user.passwordHash);
}

export async function setResetToken(email: string, token: string, expiresAt: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({
    resetToken: token,
    resetTokenExpires: expiresAt,
  }).where(eq(users.email, email));
}

export async function getUserByResetToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.resetToken, token)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePassword(userId: number, newPassword: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await db.update(users).set({
    passwordHash,
    resetToken: null,
    resetTokenExpires: null,
  }).where(eq(users.id, userId));
}

export async function updateUserLoginEmail(userId: number, email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({
    email,
    loginMethod: "password",
  }).where(eq(users.id, userId));
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserParentEmail(userId: number, parentEmail: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(users)
    .set({ parentEmail })
    .where(eq(users.id, userId));
  return result;
}

/**
 * Journal queries
 */
export async function getJournalsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select().from(journals)
    .where(eq(journals.studentId, studentId))
    .orderBy(desc(journals.submittedAt));
  return result;
}

export async function getJournalById(journalId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(journals)
    .where(eq(journals.id, journalId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllJournals() {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select({
    id: journals.id,
    studentId: journals.studentId,
    studentName: users.name,
    weekNumber: journals.weekNumber,
    content: journals.content,
    status: journals.status,
    submittedAt: journals.submittedAt,
    createdAt: journals.createdAt,
    updatedAt: journals.updatedAt,
  })
    .from(journals)
    .leftJoin(users, eq(journals.studentId, users.id))
    .orderBy(desc(journals.submittedAt));
  return result;
}

export async function getJournalForPrint(journalId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    journal: journals,
    studentName: users.name,
  })
    .from(journals)
    .leftJoin(users, eq(journals.studentId, users.id))
    .where(eq(journals.id, journalId))
    .limit(1);
  return result[0];
}

export type CreatePhysicalCopyOrderInput = {
  requestToken: string;
  purchaserName: string;
  purchaserEmail: string;
  studentName: string;
  journalId?: number;
  recipientName?: string;
  shippingAddress?: string;
  shippingCity?: string;
  shippingRegion?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  phone?: string;
};

export async function createPhysicalCopyOrder(input: CreatePhysicalCopyOrderInput): Promise<PhysicalCopyOrder> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(physicalCopyOrders).values({
    ...input,
    journalId: input.journalId ?? null,
    recipientName: input.recipientName || null,
    shippingAddress: input.shippingAddress || null,
    shippingCity: input.shippingCity || null,
    shippingRegion: input.shippingRegion || null,
    shippingPostalCode: input.shippingPostalCode || null,
    shippingCountry: input.shippingCountry || "US",
    phone: input.phone || null,
    fulfillmentStatus: "draft",
  });
  const created = await getPhysicalCopyOrderByToken(input.requestToken);
  if (!created) throw new Error("Failed to create physical-copy order");
  return created;
}

export async function getPhysicalCopyOrderByToken(requestToken: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(physicalCopyOrders)
    .where(eq(physicalCopyOrders.requestToken, requestToken))
    .limit(1);
  return result[0];
}

export async function updatePhysicalCopyOrderCheckout(requestToken: string, stripeCheckoutSessionId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(physicalCopyOrders).set({
    stripeCheckoutSessionId,
    fulfillmentStatus: "checkout_started",
  }).where(eq(physicalCopyOrders.requestToken, requestToken));
}

export async function createJournal(studentId: number, weekNumber: number, content: unknown) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(journals).values({
    studentId,
    weekNumber,
    content: content as any,
    status: "pending",
  });
  return result;
}

/**
 * Journal review queries
 */
export async function getReviewByJournalId(journalId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(journalReviews)
    .where(eq(journalReviews.journalId, journalId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createReview(journalId: number, adminId: number, decision: "approved" | "held" | "rejected", internalNotes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(journalReviews).values({
    journalId,
    adminId,
    decision,
    internalNotes: internalNotes || null,
    forwardedToParent: false,
  });
  return result;
}

export async function updateReviewForwardStatus(reviewId: number, forwardedToParent: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(journalReviews)
    .set({
      forwardedToParent,
      forwardedAt: forwardedToParent ? new Date() : null,
    })
    .where(eq(journalReviews.id, reviewId));
  return result;
}

export async function updateJournalStatus(journalId: number, status: "pending" | "approved" | "forwarded_to_parent" | "held" | "rejected") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(journals)
    .set({ status })
    .where(eq(journals.id, journalId));
  return result;
}

/**
 * Notification queries
 */
export async function getNotificationsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.select().from(notifications)
    .where(eq(notifications.studentId, studentId))
    .orderBy(desc(notifications.createdAt));
  return result;
}

export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(notifications).values(data);
  return result;
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(eq(notifications.id, notificationId));
  return result;
}
