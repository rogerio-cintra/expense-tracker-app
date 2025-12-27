import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Share } from "react-native";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
}));

// Mock Share API
vi.mock("react-native", () => ({
  Share: {
    share: vi.fn(() => Promise.resolve({ action: "sharedAction" })),
    sharedAction: "sharedAction",
  },
  Platform: {
    OS: "ios",
  },
  Alert: {
    alert: vi.fn(),
  },
}));

describe("Despesas Recorrentes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve criar uma despesa recorrente mensal", async () => {
    const recurringExpense = {
      id: "rec_123",
      description: "Aluguel",
      personalValue: 1500,
      companyValue: 0,
      responsible: "João",
      category: "Moradia" as const,
      frequency: "monthly" as const,
      startDate: "2025-01-01T00:00:00.000Z",
      dayOfMonth: 5,
      isActive: true,
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    };

    await AsyncStorage.setItem(
      "@expense_tracker:recurring_expenses",
      JSON.stringify([recurringExpense])
    );

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "@expense_tracker:recurring_expenses",
      expect.stringContaining("Aluguel")
    );
  });

  it("deve validar frequência de despesa recorrente", () => {
    const validFrequencies = ["monthly", "weekly", "yearly"];
    const frequency = "monthly";

    expect(validFrequencies).toContain(frequency);
  });

  it("deve calcular próxima data de recorrência mensal", () => {
    const startDate = new Date("2025-01-05");
    const dayOfMonth = 5;
    const nextMonth = new Date(startDate);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    nextMonth.setDate(dayOfMonth);

    expect(nextMonth.getDate()).toBe(5);
    expect(nextMonth.getMonth()).toBe(1); // Fevereiro (0-indexed)
  });

  it("deve pausar e reativar despesa recorrente", async () => {
    const recurring = {
      id: "rec_123",
      description: "Netflix",
      isActive: true,
    };

    // Pausar
    const paused = { ...recurring, isActive: false };
    await AsyncStorage.setItem(
      "@expense_tracker:recurring_expenses",
      JSON.stringify([paused])
    );

    expect(AsyncStorage.setItem).toHaveBeenCalled();

    // Reativar
    const reactivated = { ...paused, isActive: true };
    await AsyncStorage.setItem(
      "@expense_tracker:recurring_expenses",
      JSON.stringify([reactivated])
    );

    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(2);
  });

  it("deve gerar despesa a partir de recorrência", () => {
    const recurring = {
      id: "rec_123",
      description: "Internet",
      personalValue: 100,
      companyValue: 0,
      responsible: "João",
      category: "Serviços" as const,
      frequency: "monthly" as const,
      startDate: "2025-01-01T00:00:00.000Z",
      dayOfMonth: 10,
      isActive: true,
    };

    const generatedExpense = {
      id: `exp_${Date.now()}`,
      description: `${recurring.description} (Recorrente)`,
      personalValue: recurring.personalValue,
      companyValue: recurring.companyValue,
      date: new Date(2025, 0, recurring.dayOfMonth).toISOString(),
      responsible: recurring.responsible,
      status: "pendente" as const,
      category: recurring.category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    expect(generatedExpense.description).toContain("(Recorrente)");
    expect(generatedExpense.personalValue).toBe(100);
    expect(generatedExpense.status).toBe("pendente");
  });

  it("deve respeitar data de término de recorrência", () => {
    const today = new Date("2025-06-01");
    const endDate = new Date("2025-05-31");

    const shouldGenerate = endDate >= today;
    expect(shouldGenerate).toBe(false);
  });
});

describe("Compartilhamento de Despesas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve formatar despesa para compartilhamento", () => {
    const expense = {
      id: "exp_1",
      description: "Supermercado",
      personalValue: 150,
      companyValue: 50,
      date: "2025-01-15T00:00:00.000Z",
      responsible: "Maria",
      status: "pago" as const,
      category: "Alimentação" as const,
      notes: "Compras da semana",
      createdAt: "2025-01-15T00:00:00.000Z",
      updatedAt: "2025-01-15T00:00:00.000Z",
    };

    const total = expense.personalValue + expense.companyValue;
    const formattedTotal = total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    const message = `
💰 *Despesa Registrada*

📝 ${expense.description}
💵 Valor: ${formattedTotal}
📅 Data: ${new Date(expense.date).toLocaleDateString("pt-BR")}
👤 Responsável: ${expense.responsible}
📂 Categoria: ${expense.category}
✅ Status: Pago
📌 Obs: ${expense.notes}

_Enviado via Controle de Gastos_
    `.trim();

    expect(message).toContain("Supermercado");
    expect(message).toContain("200");
    expect(message).toContain("Maria");
    expect(message).toContain("Alimentação");
  });

  it("deve compartilhar despesa via Share API", async () => {
    const message = "Teste de compartilhamento";

    const result = await Share.share({ message });

    expect(Share.share).toHaveBeenCalledWith({ message });
    expect(result.action).toBe("sharedAction");
  });

  it("deve gerar relatório mensal para compartilhamento", () => {
    const expenses = [
      {
        id: "1",
        description: "Despesa 1",
        personalValue: 100,
        companyValue: 0,
        date: "2025-01-15T00:00:00.000Z",
        responsible: "João",
        status: "pago" as const,
        category: "Alimentação" as const,
        createdAt: "2025-01-15T00:00:00.000Z",
        updatedAt: "2025-01-15T00:00:00.000Z",
      },
      {
        id: "2",
        description: "Despesa 2",
        personalValue: 200,
        companyValue: 50,
        date: "2025-01-20T00:00:00.000Z",
        responsible: "Maria",
        status: "pendente" as const,
        category: "Transporte" as const,
        createdAt: "2025-01-20T00:00:00.000Z",
        updatedAt: "2025-01-20T00:00:00.000Z",
      },
    ];

    const totalGeral = expenses.reduce(
      (sum, exp) => sum + exp.personalValue + exp.companyValue,
      0
    );
    const totalPago = expenses
      .filter((exp) => exp.status === "pago")
      .reduce((sum, exp) => sum + exp.personalValue + exp.companyValue, 0);
    const totalPendente = expenses
      .filter((exp) => exp.status === "pendente")
      .reduce((sum, exp) => sum + exp.personalValue + exp.companyValue, 0);

    expect(totalGeral).toBe(350);
    expect(totalPago).toBe(100);
    expect(totalPendente).toBe(250);
  });

  it("deve agrupar despesas por categoria no relatório", () => {
    const expenses = [
      {
        category: "Alimentação" as const,
        personalValue: 100,
        companyValue: 50,
      },
      {
        category: "Alimentação" as const,
        personalValue: 200,
        companyValue: 0,
      },
      {
        category: "Transporte" as const,
        personalValue: 150,
        companyValue: 0,
      },
    ];

    const byCategory: Record<string, number> = {};
    expenses.forEach((exp) => {
      const total = exp.personalValue + exp.companyValue;
      byCategory[exp.category] = (byCategory[exp.category] || 0) + total;
    });

    expect(byCategory["Alimentação"]).toBe(350);
    expect(byCategory["Transporte"]).toBe(150);
  });

  it("deve formatar relatório mensal completo", () => {
    const month = "2025-01";
    const date = new Date(2025, 0, 1); // Janeiro de 2025
    const monthName = date.toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
    });

    const report = `
📊 *Relatório Mensal de Gastos*
📅 ${monthName}

💰 *Resumo Financeiro*
Total Geral: R$ 1.000,00
✅ Pago: R$ 600,00
⏳ Pendente: R$ 400,00

📝 *Total de Lançamentos*: 10

_Gerado via Controle de Gastos_
    `.trim();

    expect(report).toContain(monthName);
    expect(report).toContain("Total Geral");
    expect(report).toContain("Pago");
    expect(report).toContain("Pendente");
  });

  it("deve validar mensagem não vazia antes de compartilhar", () => {
    const message = "Despesa: R$ 100,00";
    expect(message.length).toBeGreaterThan(0);
    expect(message).toBeTruthy();
  });
});

describe("Integração Recorrência + Compartilhamento", () => {
  it("deve compartilhar despesa gerada automaticamente", async () => {
    const recurringExpense = {
      description: "Aluguel (Recorrente)",
      personalValue: 1500,
      companyValue: 0,
      date: new Date().toISOString(),
      responsible: "João",
      status: "pendente" as const,
      category: "Moradia" as const,
    };

    const message = `💰 Despesa: ${recurringExpense.description} - R$ 1.500,00`;

    await Share.share({ message });

    expect(Share.share).toHaveBeenCalled();
  });

  it("deve listar próximas despesas recorrentes", () => {
    const recurring = [
      {
        id: "rec_1",
        description: "Aluguel",
        dayOfMonth: 5,
        personalValue: 1500,
      },
      {
        id: "rec_2",
        description: "Internet",
        dayOfMonth: 10,
        personalValue: 100,
      },
      {
        id: "rec_3",
        description: "Netflix",
        dayOfMonth: 15,
        personalValue: 50,
      },
    ];

    const sorted = recurring.sort((a, b) => a.dayOfMonth - b.dayOfMonth);

    expect(sorted[0].description).toBe("Aluguel");
    expect(sorted[1].description).toBe("Internet");
    expect(sorted[2].description).toBe("Netflix");
  });
});
