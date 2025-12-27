import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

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
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Expenses table
export const expenses = mysqlTable("expenses", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId").notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  personalValue: int("personalValue").notNull(), // cents
  companyValue: int("companyValue").notNull(), // cents
  date: timestamp("date").notNull(),
  responsible: varchar("responsible", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["pago", "pendente"]).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  notes: text("notes"),
  attachments: text("attachments"), // JSON stringified array
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deletedAt: timestamp("deletedAt"),
});

// Recurring expenses table
export const recurringExpenses = mysqlTable("recurring_expenses", {
  id: varchar("id", { length: 64 }).primaryKey(),
  userId: int("userId").notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  personalValue: int("personalValue").notNull(), // cents
  companyValue: int("companyValue").notNull(), // cents
  responsible: varchar("responsible", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  frequency: mysqlEnum("frequency", ["monthly", "weekly", "yearly"]).notNull(),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate"),
  dayOfMonth: int("dayOfMonth"),
  dayOfWeek: int("dayOfWeek"),
  monthOfYear: int("monthOfYear"),
  notes: text("notes"),
  isActive: int("isActive").default(1).notNull(), // 0 or 1
  lastGenerated: timestamp("lastGenerated"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deletedAt: timestamp("deletedAt"),
});

// Budget settings table
export const budgetSettings = mysqlTable("budget_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  monthlyBudgets: text("monthlyBudgets"), // JSON stringified
  defaultCategoryLimits: text("defaultCategoryLimits"), // JSON stringified
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Sync metadata table
export const syncMetadata = mysqlTable("sync_metadata", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  lastSyncAt: timestamp("lastSyncAt").notNull(),
  deviceId: varchar("deviceId", { length: 64 }).notNull(),
  deviceName: varchar("deviceName", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Export types
export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = typeof expenses.$inferInsert;
export type RecurringExpense = typeof recurringExpenses.$inferSelect;
export type InsertRecurringExpense = typeof recurringExpenses.$inferInsert;
export type BudgetSettings = typeof budgetSettings.$inferSelect;
export type InsertBudgetSettings = typeof budgetSettings.$inferInsert;
export type SyncMetadata = typeof syncMetadata.$inferSelect;
export type InsertSyncMetadata = typeof syncMetadata.$inferInsert;
