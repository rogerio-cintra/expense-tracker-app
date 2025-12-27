import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  expenses: router({
    getAll: protectedProcedure
      .input(z.object({ since: z.date().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return db.getUserExpenses(ctx.user.id, input?.since);
      }),
    create: protectedProcedure
      .input(
        z.object({
          id: z.string(),
          description: z.string(),
          personalValue: z.number().int(),
          companyValue: z.number().int(),
          date: z.date(),
          responsible: z.string(),
          status: z.enum(["pago", "pendente"]),
          category: z.string(),
          notes: z.string().optional(),
          attachments: z.string().optional(),
          createdAt: z.date(),
          updatedAt: z.date(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createExpense({ ...input, userId: ctx.user.id });
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.string(),
          data: z.object({
            description: z.string().optional(),
            personalValue: z.number().int().optional(),
            companyValue: z.number().int().optional(),
            date: z.date().optional(),
            responsible: z.string().optional(),
            status: z.enum(["pago", "pendente"]).optional(),
            category: z.string().optional(),
            notes: z.string().optional(),
            attachments: z.string().optional(),
          }),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.updateExpense(input.id, ctx.user.id, input.data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteExpense(input.id, ctx.user.id);
        return { success: true };
      }),
    batchCreate: protectedProcedure
      .input(
        z.array(
          z.object({
            id: z.string(),
            description: z.string(),
            personalValue: z.number().int(),
            companyValue: z.number().int(),
            date: z.date(),
            responsible: z.string(),
            status: z.enum(["pago", "pendente"]),
            category: z.string(),
            notes: z.string().optional(),
            attachments: z.string().optional(),
            createdAt: z.date(),
            updatedAt: z.date(),
          })
        )
      )
      .mutation(async ({ ctx, input }) => {
        const expensesWithUserId = input.map((expense) => ({
          ...expense,
          userId: ctx.user.id,
        }));
        await db.batchCreateExpenses(expensesWithUserId);
        return { success: true, count: input.length };
      }),
  }),
  recurringExpenses: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserRecurringExpenses(ctx.user.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          id: z.string(),
          description: z.string(),
          personalValue: z.number().int(),
          companyValue: z.number().int(),
          responsible: z.string(),
          category: z.string(),
          frequency: z.enum(["monthly", "weekly", "yearly"]),
          startDate: z.date(),
          endDate: z.date().nullable().optional(),
          dayOfMonth: z.number().int().nullable().optional(),
          dayOfWeek: z.number().int().nullable().optional(),
          monthOfYear: z.number().int().nullable().optional(),
          notes: z.string().optional(),
          isActive: z.number().int(),
          lastGenerated: z.date().nullable().optional(),
          createdAt: z.date(),
          updatedAt: z.date(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createRecurringExpense({ ...input, userId: ctx.user.id });
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.string(),
          data: z.object({
            description: z.string().optional(),
            personalValue: z.number().int().optional(),
            companyValue: z.number().int().optional(),
            responsible: z.string().optional(),
            category: z.string().optional(),
            frequency: z.enum(["monthly", "weekly", "yearly"]).optional(),
            startDate: z.date().optional(),
            endDate: z.date().nullable().optional(),
            dayOfMonth: z.number().int().nullable().optional(),
            dayOfWeek: z.number().int().nullable().optional(),
            monthOfYear: z.number().int().nullable().optional(),
            notes: z.string().optional(),
            isActive: z.number().int().optional(),
            lastGenerated: z.date().nullable().optional(),
          }),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.updateRecurringExpense(input.id, ctx.user.id, input.data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteRecurringExpense(input.id, ctx.user.id);
        return { success: true };
      }),
  }),
  budget: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserBudgetSettings(ctx.user.id);
    }),
    upsert: protectedProcedure
      .input(
        z.object({
          monthlyBudgets: z.string().optional(),
          defaultCategoryLimits: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.upsertBudgetSettings({ ...input, userId: ctx.user.id });
      }),
  }),
  sync: router({
    getLastSync: protectedProcedure
      .input(z.object({ deviceId: z.string() }))
      .query(async ({ ctx, input }) => {
        return db.getLastSync(ctx.user.id, input.deviceId);
      }),
    updateSync: protectedProcedure
      .input(
        z.object({
          deviceId: z.string(),
          deviceName: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.updateSyncMetadata({
          userId: ctx.user.id,
          deviceId: input.deviceId,
          deviceName: input.deviceName,
          lastSyncAt: new Date(),
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
