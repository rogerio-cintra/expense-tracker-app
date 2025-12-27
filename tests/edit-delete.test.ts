import { describe, it, expect, beforeEach, vi } from "vitest";
import { Expense } from "@/types/expense";

// Mock AsyncStorage
const mockStorage = new Map<string, string>();

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async (key: string) => mockStorage.get(key) || null),
    setItem: vi.fn(async (key: string, value: string) => {
      mockStorage.set(key, value);
    }),
    removeItem: vi.fn(async (key: string) => {
      mockStorage.delete(key);
    }),
  },
}));

import { storage } from "@/lib/storage";

describe("Edit and Delete Expenses", () => {
  beforeEach(async () => {
    mockStorage.clear();
  });

  it("deve editar uma despesa existente", async () => {
    const expense: Expense = {
      id: "test-edit-1",
      description: "Supermercado Original",
      personalValue: 150.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Camila",
      status: "pendente",
      category: "Outros" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense);

    const updatedExpense = {
      ...expense,
      description: "Supermercado Atualizado",
      personalValue: 200.0,
      status: "pago" as const,
      category: "Outros" as const,
    };

    await storage.updateExpense(updatedExpense);

    const expenses = await storage.getExpenses();
    expect(expenses).toHaveLength(1);
    expect(expenses[0].description).toBe("Supermercado Atualizado");
    expect(expenses[0].personalValue).toBe(200.0);
    expect(expenses[0].status).toBe("pago");
  });

  it("deve excluir uma despesa existente", async () => {
    const expense1: Expense = {
      id: "test-delete-1",
      description: "Despesa 1",
      personalValue: 100.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Camila",
      status: "pago",
      category: "Outros" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const expense2: Expense = {
      id: "test-delete-2",
      description: "Despesa 2",
      personalValue: 200.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Rogério",
      status: "pendente",
      category: "Outros" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense1);
    await storage.addExpense(expense2);

    let expenses = await storage.getExpenses();
    expect(expenses).toHaveLength(2);

    await storage.deleteExpense("test-delete-1");

    expenses = await storage.getExpenses();
    expect(expenses).toHaveLength(1);
    expect(expenses[0].id).toBe("test-delete-2");
    expect(expenses[0].description).toBe("Despesa 2");
  });

  it("deve manter outras despesas ao excluir uma específica", async () => {
    const expenses: Expense[] = [
      {
        id: "keep-1",
        description: "Manter 1",
        personalValue: 100.0,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Casa Camila",
        status: "pago",
      category: "Outros" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "delete-me",
        description: "Deletar",
        personalValue: 200.0,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Casa Rogério",
        status: "pendente",
      category: "Outros" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "keep-2",
        description: "Manter 2",
        personalValue: 300.0,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Camila",
        status: "atrasado",
      category: "Outros" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    for (const expense of expenses) {
      await storage.addExpense(expense);
    }

    await storage.deleteExpense("delete-me");

    const remaining = await storage.getExpenses();
    expect(remaining).toHaveLength(2);
    expect(remaining.find((e) => e.id === "keep-1")).toBeDefined();
    expect(remaining.find((e) => e.id === "keep-2")).toBeDefined();
    expect(remaining.find((e) => e.id === "delete-me")).toBeUndefined();
  });

  it("deve atualizar apenas os campos modificados", async () => {
    const expense: Expense = {
      id: "test-partial-1",
      description: "Original",
      personalValue: 100.0,
      companyValue: 50.0,
      date: "2025-01-01",
      responsible: "Casa Camila",
      status: "pendente",
      category: "Outros" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense);

    const partialUpdate = {
      ...expense,
      status: "pago" as const,
      category: "Outros" as const,
    };

    await storage.updateExpense(partialUpdate);

    const expenses = await storage.getExpenses();
    expect(expenses[0].description).toBe("Original");
    expect(expenses[0].personalValue).toBe(100.0);
    expect(expenses[0].companyValue).toBe(50.0);
    expect(expenses[0].status).toBe("pago");
  });

  it("não deve falhar ao tentar excluir despesa inexistente", async () => {
    const expense: Expense = {
      id: "exists",
      description: "Existe",
      personalValue: 100.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Camila",
      status: "pago",
      category: "Outros" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense);

    await expect(storage.deleteExpense("nao-existe")).resolves.not.toThrow();

    const expenses = await storage.getExpenses();
    expect(expenses).toHaveLength(1);
    expect(expenses[0].id).toBe("exists");
  });
});
