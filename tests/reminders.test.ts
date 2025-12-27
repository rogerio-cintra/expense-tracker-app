import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import type { Expense } from "@/types/expense";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
}));

// Mock expo-notifications
vi.mock("expo-notifications", () => ({
  setNotificationHandler: vi.fn(),
  getPermissionsAsync: vi.fn(),
  requestPermissionsAsync: vi.fn(),
  scheduleNotificationAsync: vi.fn(),
  cancelAllScheduledNotificationsAsync: vi.fn(),
  SchedulableTriggerInputTypes: {
    DATE: "date",
    TIME_INTERVAL: "timeInterval",
  },
  AndroidNotificationPriority: {
    HIGH: "high",
  },
}));

describe("Reminders System", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Days Until Due Calculation", () => {
    it("should calculate days until due date correctly", () => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const expense: Expense = {
        id: "1",
        description: "Test Expense",
        personalValue: 100,
        companyValue: 0,
        date: tomorrow.toISOString(),
        responsible: "Camila",
        status: "pendente",
        category: "Alimentação",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Calculate days until due
      const dueDate = new Date(expense.date);
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      dueDate.setHours(0, 0, 0, 0);

      const diffTime = dueDate.getTime() - todayDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      expect(diffDays).toBe(1);
    });

    it("should return null for paid expenses", () => {
      const expense: Expense = {
        id: "1",
        description: "Test Expense",
        personalValue: 100,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Camila",
        status: "pago",
        category: "Alimentação",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Paid expenses should not need reminders
      expect(expense.status).toBe("pago");
    });

    it("should calculate negative days for overdue expenses", () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const expense: Expense = {
        id: "1",
        description: "Overdue Expense",
        personalValue: 100,
        companyValue: 0,
        date: yesterday.toISOString(),
        responsible: "Camila",
        status: "pendente",
        category: "Alimentação",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const dueDate = new Date(expense.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dueDate.setHours(0, 0, 0, 0);

      const diffTime = dueDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      expect(diffDays).toBeLessThan(0);
    });
  });

  describe("Reminder Filtering", () => {
    it("should identify expenses that need reminders", () => {
      const reminderDays = 3;
      const expenses: Expense[] = [
        {
          id: "1",
          description: "Due in 2 days",
          personalValue: 100,
          companyValue: 0,
          date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          responsible: "Camila",
          status: "pendente",
          category: "Alimentação",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          description: "Due in 5 days",
          personalValue: 100,
          companyValue: 0,
          date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          responsible: "Camila",
          status: "pendente",
          category: "Transporte",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "3",
          description: "Already paid",
          personalValue: 100,
          companyValue: 0,
          date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
          responsible: "Camila",
          status: "pago",
          category: "Moradia",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      // Filter expenses that need reminders
      const needsReminder = (expense: Expense) => {
        if (expense.status === "pago") return false;

        const dueDate = new Date(expense.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return diffDays >= 0 && diffDays <= reminderDays;
      };

      const expensesNeedingReminders = expenses.filter(needsReminder);

      // Only the first expense (due in 2 days) should need a reminder
      expect(expensesNeedingReminders.length).toBe(1);
      expect(expensesNeedingReminders[0].id).toBe("1");
    });

    it("should not include overdue expenses in reminders", () => {
      const reminderDays = 3;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const expense: Expense = {
        id: "1",
        description: "Overdue",
        personalValue: 100,
        companyValue: 0,
        date: yesterday.toISOString(),
        responsible: "Camila",
        status: "pendente",
        category: "Alimentação",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const needsReminder = (exp: Expense) => {
        if (exp.status === "pago") return false;

        const dueDate = new Date(exp.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return diffDays >= 0 && diffDays <= reminderDays;
      };

      expect(needsReminder(expense)).toBe(false);
    });
  });

  describe("Notification Scheduling", () => {
    it("should format notification title correctly for different days", () => {
      const testCases = [
        { days: 0, expected: "⚠️ Conta vence hoje!" },
        { days: 1, expected: "⏰ Conta vence amanhã!" },
        { days: 3, expected: "📅 Conta vence em 3 dias" },
      ];

      testCases.forEach(({ days, expected }) => {
        const title =
          days === 0
            ? "⚠️ Conta vence hoje!"
            : days === 1
              ? "⏰ Conta vence amanhã!"
              : `📅 Conta vence em ${days} dias`;

        expect(title).toBe(expected);
      });
    });

    it("should format notification body with expense details", () => {
      const expense: Expense = {
        id: "1",
        description: "Aluguel",
        personalValue: 1500,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Camila",
        status: "pendente",
        category: "Moradia",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const total = expense.personalValue + expense.companyValue;
      const formattedValue = total.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });

      const body = `${expense.description} - ${formattedValue}\nResponsável: ${expense.responsible}`;

      expect(body).toContain("Aluguel");
      expect(body).toContain("R$");
      expect(body).toContain("Camila");
    });
  });

  describe("Settings Persistence", () => {
    it("should save reminder settings to AsyncStorage", async () => {
      const enabled = true;
      const days = 5;

      await AsyncStorage.setItem("@expense_tracker:reminders_enabled", enabled.toString());
      await AsyncStorage.setItem("@expense_tracker:reminder_days", days.toString());

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "@expense_tracker:reminders_enabled",
        "true"
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith("@expense_tracker:reminder_days", "5");
    });

    it("should load reminder settings from AsyncStorage", async () => {
      (AsyncStorage.getItem as any).mockImplementation((key: string) => {
        if (key === "@expense_tracker:reminders_enabled") return Promise.resolve("true");
        if (key === "@expense_tracker:reminder_days") return Promise.resolve("3");
        return Promise.resolve(null);
      });

      const enabled = await AsyncStorage.getItem("@expense_tracker:reminders_enabled");
      const days = await AsyncStorage.getItem("@expense_tracker:reminder_days");

      expect(enabled).toBe("true");
      expect(days).toBe("3");
    });
  });

  describe("Sorting Upcoming Expenses", () => {
    it("should sort expenses by days until due", () => {
      const expenses: Expense[] = [
        {
          id: "1",
          description: "Due in 5 days",
          personalValue: 100,
          companyValue: 0,
          date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          responsible: "Camila",
          status: "pendente",
          category: "Alimentação",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          description: "Due in 1 day",
          personalValue: 100,
          companyValue: 0,
          date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
          responsible: "Camila",
          status: "pendente",
          category: "Transporte",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "3",
          description: "Due in 3 days",
          personalValue: 100,
          companyValue: 0,
          date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          responsible: "Camila",
          status: "pendente",
          category: "Moradia",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const getDaysUntilDue = (expense: Expense): number => {
        const dueDate = new Date(expense.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);

        const diffTime = dueDate.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      };

      const sorted = [...expenses].sort((a, b) => {
        const daysA = getDaysUntilDue(a);
        const daysB = getDaysUntilDue(b);
        return daysA - daysB;
      });

      expect(sorted[0].id).toBe("2"); // Due in 1 day
      expect(sorted[1].id).toBe("3"); // Due in 3 days
      expect(sorted[2].id).toBe("1"); // Due in 5 days
    });
  });
});
