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

describe("Expense Storage", () => {
  beforeEach(async () => {
    // Limpar dados antes de cada teste
    mockStorage.clear();
  });

  it("deve adicionar uma despesa", async () => {
    const expense: Expense = {
      id: "test-1",
      description: "Supermercado",
      personalValue: 150.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Camila",
      status: "pago",
      category: "Outros",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense);
    const expenses = await storage.getExpenses();

    expect(expenses).toHaveLength(1);
    expect(expenses[0].description).toBe("Supermercado");
    expect(expenses[0].personalValue).toBe(150.0);
  });

  it("deve atualizar uma despesa existente", async () => {
    const expense: Expense = {
      id: "test-2",
      description: "Aluguel",
      personalValue: 1000.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Rogério",
      status: "pendente",
      category: "Outros",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense);

    const updatedExpense = { ...expense, status: "pago" as const };

    await storage.updateExpense(updatedExpense);

    const expenses = await storage.getExpenses();
    expect(expenses[0].status).toBe("pago");
  });

  it("deve deletar uma despesa", async () => {
    const expense: Expense = {
      id: "test-3",
      description: "Conta de Luz",
      personalValue: 200.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Camila",
      status: "pago",
      category: "Outros",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense);
    await storage.deleteExpense("test-3");

    const expenses = await storage.getExpenses();
    expect(expenses).toHaveLength(0);
  });

  it("deve retornar lista vazia quando não há despesas", async () => {
    const expenses = await storage.getExpenses();
    expect(expenses).toHaveLength(0);
  });

  it("deve adicionar múltiplas despesas", async () => {
    const expense1: Expense = {
      id: "test-4",
      description: "Internet",
      personalValue: 100.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Camila",
      status: "pago",
      category: "Outros",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const expense2: Expense = {
      id: "test-5",
      description: "Telefone",
      personalValue: 80.0,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "Casa Rogério",
      status: "pendente",
      category: "Outros",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storage.addExpense(expense1);
    await storage.addExpense(expense2);

    const expenses = await storage.getExpenses();
    expect(expenses).toHaveLength(2);
  });
});

describe("Expense Calculations", () => {
  it("deve calcular o total corretamente", () => {
    const expense: Expense = {
      id: "test-6",
      description: "Teste",
      personalValue: 100.0,
      companyValue: 50.0,
      date: new Date().toISOString(),
      responsible: "Casa Camila",
      status: "pago",
      category: "Outros",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const total = expense.personalValue + expense.companyValue;
    expect(total).toBe(150.0);
  });

  it("deve calcular resumo de múltiplas despesas", () => {
    const expenses: Expense[] = [
      {
        id: "test-7",
        description: "Despesa 1",
        personalValue: 100.0,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Casa Camila",
        status: "pago",
        category: "Alimenta\u00e7\u00e3o",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "test-8",
        description: "Despesa 2",
        personalValue: 200.0,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Casa Rogério",
        status: "pendente",
        category: "Transporte",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "test-9",
        description: "Despesa 3",
        personalValue: 150.0,
        companyValue: 0,
        date: new Date().toISOString(),
        responsible: "Casa Camila",
        status: "atrasado",
        category: "Moradia",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    const totalExpenses = expenses.reduce(
      (sum, exp) => sum + exp.personalValue + exp.companyValue,
      0
    );
    const totalPaid = expenses
      .filter((exp) => exp.status === "pago")
      .reduce((sum, exp) => sum + exp.personalValue + exp.companyValue, 0);
    const totalPending = expenses
      .filter((exp) => exp.status === "pendente")
      .reduce((sum, exp) => sum + exp.personalValue + exp.companyValue, 0);
    const totalOverdue = expenses
      .filter((exp) => exp.status === "atrasado")
      .reduce((sum, exp) => sum + exp.personalValue + exp.companyValue, 0);

    expect(totalExpenses).toBe(450.0);
    expect(totalPaid).toBe(100.0);
    expect(totalPending).toBe(200.0);
    expect(totalOverdue).toBe(150.0);
  });
});
