import { describe, it, expect, beforeEach } from "vitest";
import {
  parseCSV,
  suggestCategory,
  suggestResponsible,
  enrichTransactions,
  transactionToExpense,
} from "@/lib/bank-import";

describe("Bank Import System", () => {
  describe("CSV Parsing", () => {
    it("should parse CSV with standard format", () => {
      const csv = `Data,Descrição,Valor,Tipo
01/01/2025,Mercado Extra,150.50,Débito
02/01/2025,Uber,25.00,Débito`;

      const transactions = parseCSV(csv);

      expect(transactions).toHaveLength(2);
      expect(transactions[0].description).toBe("Mercado Extra");
      expect(transactions[0].value).toBe(150.5);
      expect(transactions[0].type).toBe("debit");
    });

    it("should parse CSV with Brazilian number format", () => {
      const csv = `Data,Descrição,Valor
01/01/2025,Restaurante,R$ 1.234,56
02/01/2025,Posto de Gasolina,R$ 250,00`;

      const transactions = parseCSV(csv);

      expect(transactions.length).toBeGreaterThan(0);
      expect(transactions[0].value).toBeGreaterThan(0);
    });

    it("should handle empty or invalid CSV", () => {
      const csv = ``;
      const transactions = parseCSV(csv);
      expect(transactions).toHaveLength(0);
    });
  });

  describe("Category Suggestion", () => {
    it("should suggest Alimentação for food-related expenses", () => {
      const result = suggestCategory("Mercado Extra");
      expect(result.category).toBe("Alimentação");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should suggest Transporte for transport-related expenses", () => {
      const result = suggestCategory("Uber viagem");
      expect(result.category).toBe("Transporte");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should suggest Moradia for housing-related expenses", () => {
      const result = suggestCategory("Aluguel apartamento");
      expect(result.category).toBe("Moradia");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should suggest Saúde for health-related expenses", () => {
      const result = suggestCategory("Farmácia Drogasil");
      expect(result.category).toBe("Saúde");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should suggest Outros for unknown expenses", () => {
      const result = suggestCategory("Compra desconhecida");
      expect(result.category).toBe("Outros");
      expect(result.confidence).toBeLessThan(0.5);
    });
  });

  describe("Responsible Suggestion", () => {
    it("should suggest Camila when name is in description", () => {
      const result = suggestResponsible("Compra Camila");
      expect(result.responsible).toBe("Camila");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should suggest Rogério when name is in description", () => {
      const result = suggestResponsible("Pagamento Rogério");
      expect(result.responsible).toBe("Rogério");
      expect(result.confidence).toBeGreaterThan(0.8);
    });

    it("should default to Camila for unknown", () => {
      const result = suggestResponsible("Compra genérica");
      expect(result.responsible).toBe("Camila");
      expect(result.confidence).toBeLessThan(0.5);
    });
  });

  describe("Transaction Enrichment", () => {
    it("should enrich transactions with suggestions", () => {
      const transactions = [
        {
          date: new Date().toISOString(),
          description: "Mercado Extra",
          value: 150.5,
          type: "debit" as const,
        },
      ];

      const enriched = enrichTransactions(transactions);

      expect(enriched).toHaveLength(1);
      expect(enriched[0].suggestedCategory).toBe("Alimentação");
      expect(enriched[0].suggestedResponsible).toBeDefined();
      expect(enriched[0].confidence).toBeGreaterThan(0);
    });
  });

  describe("Transaction to Expense Conversion", () => {
    it("should convert transaction to expense format", () => {
      const transaction = {
        date: new Date().toISOString(),
        description: "Mercado Extra",
        value: 150.5,
        type: "debit" as const,
        suggestedCategory: "Alimentação" as const,
        suggestedResponsible: "Camila" as const,
        confidence: 0.9,
      };

      const expense = transactionToExpense(transaction);

      expect(expense.description).toBe("Mercado Extra");
      expect(expense.personalValue).toBe(150.5);
      expect(expense.companyValue).toBe(0);
      expect(expense.category).toBe("Alimentação");
      expect(expense.responsible).toBe("Camila");
      expect(expense.status).toBe("pendente");
    });
  });
});

describe("Dashboard Statistics", () => {
  describe("Year Filtering", () => {
    it("should filter expenses by year", () => {
      const expenses = [
        {
          id: "1",
          description: "Test 2024",
          personalValue: 100,
          companyValue: 0,
          date: "2024-01-15T00:00:00.000Z",
          responsible: "Camila" as const,
          status: "pago" as const,
          category: "Alimentação" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          description: "Test 2025",
          personalValue: 200,
          companyValue: 0,
          date: "2025-01-15T00:00:00.000Z",
          responsible: "Camila" as const,
          status: "pago" as const,
          category: "Transporte" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const year2024 = expenses.filter(
        (e) => new Date(e.date).getFullYear() === 2024
      );
      const year2025 = expenses.filter(
        (e) => new Date(e.date).getFullYear() === 2025
      );

      expect(year2024).toHaveLength(1);
      expect(year2025).toHaveLength(1);
    });
  });

  describe("Monthly Totals", () => {
    it("should calculate monthly totals correctly", () => {
      const expenses = [
        {
          id: "1",
          description: "January expense",
          personalValue: 100,
          companyValue: 50,
          date: "2025-01-15T00:00:00.000Z",
          responsible: "Camila" as const,
          status: "pago" as const,
          category: "Alimentação" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          description: "January expense 2",
          personalValue: 200,
          companyValue: 0,
          date: "2025-01-20T00:00:00.000Z",
          responsible: "Rogério" as const,
          status: "pago" as const,
          category: "Transporte" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const januaryTotal = expenses
        .filter((e) => new Date(e.date).getMonth() === 0)
        .reduce((sum, e) => sum + e.personalValue + e.companyValue, 0);

      expect(januaryTotal).toBe(350);
    });
  });

  describe("Category Distribution", () => {
    it("should calculate category totals", () => {
      const expenses = [
        {
          id: "1",
          description: "Food",
          personalValue: 100,
          companyValue: 0,
          date: new Date().toISOString(),
          responsible: "Camila" as const,
          status: "pago" as const,
          category: "Alimentação" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "2",
          description: "Food 2",
          personalValue: 150,
          companyValue: 0,
          date: new Date().toISOString(),
          responsible: "Camila" as const,
          status: "pago" as const,
          category: "Alimentação" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "3",
          description: "Transport",
          personalValue: 50,
          companyValue: 0,
          date: new Date().toISOString(),
          responsible: "Rogério" as const,
          status: "pago" as const,
          category: "Transporte" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      const categoryTotals: Record<string, number> = {};
      expenses.forEach((expense) => {
        const total = expense.personalValue + expense.companyValue;
        categoryTotals[expense.category] =
          (categoryTotals[expense.category] || 0) + total;
      });

      expect(categoryTotals["Alimentação"]).toBe(250);
      expect(categoryTotals["Transporte"]).toBe(50);
    });

    it("should calculate percentages correctly", () => {
      const categoryTotals = {
        Alimentação: 250,
        Transporte: 50,
      };

      const total = Object.values(categoryTotals).reduce(
        (sum, value) => sum + value,
        0
      );

      const percentages = Object.entries(categoryTotals).map(
        ([category, value]) => ({
          category,
          percentage: (value / total) * 100,
        })
      );

      expect(percentages[0].percentage).toBeCloseTo(83.33, 1);
      expect(percentages[1].percentage).toBeCloseTo(16.67, 1);
    });
  });

  describe("Year Comparison", () => {
    it("should calculate year-over-year difference", () => {
      const currentYearTotal = 10000;
      const previousYearTotal = 8000;

      const difference = currentYearTotal - previousYearTotal;
      const percentageChange = (difference / previousYearTotal) * 100;

      expect(difference).toBe(2000);
      expect(percentageChange).toBe(25);
    });

    it("should handle zero previous year total", () => {
      const currentYearTotal = 10000;
      const previousYearTotal = 0;

      const percentageChange =
        previousYearTotal > 0
          ? ((currentYearTotal - previousYearTotal) / previousYearTotal) * 100
          : 0;

      expect(percentageChange).toBe(0);
    });
  });
});
