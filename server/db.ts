import { eq, and, gte, isNull, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  expenses,
  recurringExpenses,
  budgetSettings,
  syncMetadata,
  type InsertExpense,
  type InsertRecurringExpense,
  type InsertBudgetSettings,
  type InsertSyncMetadata,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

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
      values.role = "admin";
      updateSet.role = "admin";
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

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ===== Expenses =====

export async function getUserExpenses(userId: number, since?: Date) {  
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(expenses.userId, userId), isNull(expenses.deletedAt)];
  if (since) {
    conditions.push(gte(expenses.updatedAt, since));
  }

  return db
    .select()
    .from(expenses)
    .where(and(...conditions))
    .orderBy(desc(expenses.date));
}

export async function createExpense(data: InsertExpense) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(expenses).values(data);
  return data.id;
}

export async function updateExpense(id: string, userId: number, data: Partial<InsertExpense>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(expenses)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
}

export async function deleteExpense(id: string, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(expenses)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
}

// ===== Recurring Expenses =====

export async function getUserRecurringExpenses(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(recurringExpenses)
    .where(and(eq(recurringExpenses.userId, userId), isNull(recurringExpenses.deletedAt)))
    .orderBy(desc(recurringExpenses.createdAt));
}

export async function createRecurringExpense(data: InsertRecurringExpense) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(recurringExpenses).values(data);
  return data.id;
}

export async function updateRecurringExpense(
  id: string,
  userId: number,
  data: Partial<InsertRecurringExpense>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(recurringExpenses)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(recurringExpenses.id, id), eq(recurringExpenses.userId, userId)));
}

export async function deleteRecurringExpense(id: string, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(recurringExpenses)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(recurringExpenses.id, id), eq(recurringExpenses.userId, userId)));
}

// ===== Budget Settings =====

export async function getUserBudgetSettings(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const results = await db
    .select()
    .from(budgetSettings)
    .where(eq(budgetSettings.userId, userId))
    .limit(1);

  return results[0] || null;
}

export async function upsertBudgetSettings(data: InsertBudgetSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserBudgetSettings(data.userId);

  if (existing) {
    await db
      .update(budgetSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(budgetSettings.userId, data.userId));
    return existing.id;
  } else {
    const result = await db.insert(budgetSettings).values(data);
    return result[0].insertId;
  }
}

// ===== Sync Metadata =====

export async function getLastSync(userId: number, deviceId: string) {
  const db = await getDb();
  if (!db) return null;

  const results = await db
    .select()
    .from(syncMetadata)
    .where(and(eq(syncMetadata.userId, userId), eq(syncMetadata.deviceId, deviceId)))
    .orderBy(desc(syncMetadata.lastSyncAt))
    .limit(1);

  return results[0] || null;
}

export async function updateSyncMetadata(data: InsertSyncMetadata) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getLastSync(data.userId, data.deviceId);

  if (existing) {
    await db
      .update(syncMetadata)
      .set({ lastSyncAt: data.lastSyncAt, updatedAt: new Date() })
      .where(eq(syncMetadata.id, existing.id));
    return existing.id;
  } else {
    const result = await db.insert(syncMetadata).values(data);
    return result[0].insertId;
  }
}

// ===== Batch Operations =====

export async function batchCreateExpenses(expensesData: InsertExpense[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (expensesData.length === 0) return;

  await db.insert(expenses).values(expensesData);
}

export async function batchUpdateExpenses(
  updates: Array<{ id: string; data: Partial<InsertExpense> }>,
  userId: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const update of updates) {
    await updateExpense(update.id, userId, update.data);
  }
}
