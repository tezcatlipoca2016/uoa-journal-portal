import { int, json, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  parentEmail: varchar("parentEmail", { length: 320 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
  resetToken: varchar("resetToken", { length: 255 }),
  resetTokenExpires: timestamp("resetTokenExpires"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Journal entries submitted by students.
 * Each entry contains structured reflections across five sections.
 */
export const journals = mysqlTable("journals", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  weekNumber: int("weekNumber").notNull(),
  content: json("content").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "forwarded_to_parent", "held", "rejected"]).default("pending").notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Journal = typeof journals.$inferSelect;
export type InsertJournal = typeof journals.$inferInsert;

/**
 * Admin reviews and decisions on journal entries.
 * Tracks approval status, internal notes, and parent forwarding.
 */
export const journalReviews = mysqlTable("journalReviews", {
  id: int("id").autoincrement().primaryKey(),
  journalId: int("journalId").notNull(),
  adminId: int("adminId").notNull(),
  decision: mysqlEnum("decision", ["approved", "held", "rejected"]).notNull(),
  internalNotes: text("internalNotes"),
  forwardedToParent: boolean("forwardedToParent").default(false).notNull(),
  forwardedAt: timestamp("forwardedAt"),
  reviewedAt: timestamp("reviewedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JournalReview = typeof journalReviews.$inferSelect;
export type InsertJournalReview = typeof journalReviews.$inferInsert;

/**
 * Relations between tables for Drizzle ORM.
 */
export const usersRelations = relations(users, ({ many }) => ({
  journals: many(journals),
  reviews: many(journalReviews),
  notifications: many(notifications),
}));

export const journalsRelations = relations(journals, ({ one, many }) => ({
  student: one(users, {
    fields: [journals.studentId],
    references: [users.id],
  }),
  review: many(journalReviews),
  notifications: many(notifications),
}));

export const journalReviewsRelations = relations(journalReviews, ({ one }) => ({
  journal: one(journals, {
    fields: [journalReviews.journalId],
    references: [journals.id],
  }),
  admin: one(users, {
    fields: [journalReviews.adminId],
    references: [users.id],
  }),
}));

/**
 * Student notifications for journal status updates and reminders.
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  type: mysqlEnum("type", ["reminder", "approved", "held", "rejected"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  journalId: int("journalId"),
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Family requests for a print-on-demand physical journal copy. This stores
 * fulfillment-specific details and only essential future Stripe identifiers.
 */
export const physicalCopyOrders = mysqlTable("physicalCopyOrders", {
  id: int("id").autoincrement().primaryKey(),
  requestToken: varchar("requestToken", { length: 64 }).notNull().unique(),
  purchaserName: varchar("purchaserName", { length: 255 }).notNull(),
  purchaserEmail: varchar("purchaserEmail", { length: 320 }).notNull(),
  studentName: varchar("studentName", { length: 255 }).notNull(),
  journalId: int("journalId"),
  recipientName: varchar("recipientName", { length: 255 }),
  shippingAddress: text("shippingAddress"),
  shippingCity: varchar("shippingCity", { length: 160 }),
  shippingRegion: varchar("shippingRegion", { length: 160 }),
  shippingPostalCode: varchar("shippingPostalCode", { length: 32 }),
  shippingCountry: varchar("shippingCountry", { length: 2 }).default("US"),
  phone: varchar("phone", { length: 64 }),
  stripeCheckoutSessionId: varchar("stripeCheckoutSessionId", { length: 255 }),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  fulfillmentStatus: mysqlEnum("fulfillmentStatus", ["draft", "checkout_started", "paid", "pdf_ready", "sent_to_printer", "shipped", "cancelled"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PhysicalCopyOrder = typeof physicalCopyOrders.$inferSelect;
export type InsertPhysicalCopyOrder = typeof physicalCopyOrders.$inferInsert;

/**
 * Relations for notifications.
 */
export const notificationsRelations = relations(notifications, ({ one }) => ({
  student: one(users, {
    fields: [notifications.studentId],
    references: [users.id],
  }),
  journal: one(journals, {
    fields: [notifications.journalId],
    references: [journals.id],
  }),
}));
