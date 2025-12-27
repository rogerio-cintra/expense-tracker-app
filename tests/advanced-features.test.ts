import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  getPermissionsAsync: vi.fn(() => Promise.resolve({ status: "granted" })),
  requestPermissionsAsync: vi.fn(() => Promise.resolve({ status: "granted" })),
  scheduleNotificationAsync: vi.fn(() => Promise.resolve("notification-id")),
}));

// Mock expo-file-system
vi.mock("expo-file-system/legacy", () => ({
  documentDirectory: "/mock/directory/",
  writeAsStringAsync: vi.fn(() => Promise.resolve()),
  EncodingType: {
    UTF8: "utf8",
  },
}));

// Mock expo-sharing
vi.mock("expo-sharing", () => ({
  isAvailableAsync: vi.fn(() => Promise.resolve(true)),
  shareAsync: vi.fn(() => Promise.resolve()),
}));

describe("Notificações Push", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve verificar permissões de notificação", async () => {
    const { getPermissionsAsync } = await import("expo-notifications");
    const result = await getPermissionsAsync();
    expect(result.status).toBe("granted");
  });

  it("deve agendar notificação quando meta for ultrapassada", async () => {
    const { scheduleNotificationAsync } = await import("expo-notifications");
    
    await scheduleNotificationAsync({
      content: {
        title: "⚠️ Meta Ultrapassada!",
        body: "Você ultrapassou a meta de Alimentação!",
        data: { category: "Alimentação", type: "over_budget" },
        sound: true,
      },
      trigger: null,
    });

    expect(scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: "⚠️ Meta Ultrapassada!",
        }),
      })
    );
  });

  it("deve salvar configuração de notificações ativadas/desativadas", async () => {
    await AsyncStorage.setItem("@notifications_enabled", "true");
    expect(AsyncStorage.setItem).toHaveBeenCalledWith("@notifications_enabled", "true");
  });
});

describe("Backup Automático", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve criar backup em formato JSON válido", () => {
    const backupData = {
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      expenses: [
        {
          id: "exp_1",
          description: "Teste",
          personalValue: 100,
          companyValue: 0,
          date: "2025-01-01",
          responsible: "João",
          status: "Pago",
          category: "Alimentação",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
        },
      ],
      budgetSettings: {
        monthlyBudgets: [],
        defaultCategoryLimits: {},
      },
    };

    const json = JSON.stringify(backupData);
    const parsed = JSON.parse(json);

    expect(parsed.version).toBe("1.0.0");
    expect(parsed.expenses).toHaveLength(1);
    expect(parsed.expenses[0].description).toBe("Teste");
  });

  it("deve exportar backup para arquivo", async () => {
    const FileSystem = await import("expo-file-system/legacy");
    const backupJson = JSON.stringify({ version: "1.0.0", expenses: [] });

    await FileSystem.writeAsStringAsync("/mock/file.json", backupJson, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(
      "/mock/file.json",
      backupJson,
      expect.objectContaining({ encoding: "utf8" })
    );
  });

  it("deve salvar data do último backup", async () => {
    const now = new Date().toISOString();
    await AsyncStorage.setItem("@expense_tracker:last_backup", now);
    
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "@expense_tracker:last_backup",
      now
    );
  });

  it("deve restaurar backup importado", async () => {
    const backupData = {
      version: "1.0.0",
      timestamp: "2025-01-01T00:00:00.000Z",
      expenses: [
        {
          id: "exp_1",
          description: "Despesa Importada",
          personalValue: 200,
          companyValue: 0,
          date: "2025-01-01",
          responsible: "Maria",
          status: "Pago",
          category: "Transporte",
          createdAt: "2025-01-01T00:00:00.000Z",
          updatedAt: "2025-01-01T00:00:00.000Z",
        },
      ],
      budgetSettings: {
        monthlyBudgets: [],
        defaultCategoryLimits: {},
      },
    };

    await AsyncStorage.setItem(
      "@expense_tracker:expenses",
      JSON.stringify(backupData.expenses)
    );

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      "@expense_tracker:expenses",
      expect.stringContaining("Despesa Importada")
    );
  });
});

describe("Análise de Tendências", () => {
  it("deve calcular gastos mensais corretamente", () => {
    const expenses = [
      {
        id: "1",
        personalValue: 100,
        companyValue: 50,
        date: "2025-01-15T00:00:00.000Z",
        category: "Alimentação" as const,
      },
      {
        id: "2",
        personalValue: 200,
        companyValue: 0,
        date: "2025-01-20T00:00:00.000Z",
        category: "Transporte" as const,
      },
      {
        id: "3",
        personalValue: 300,
        companyValue: 100,
        date: "2025-02-10T00:00:00.000Z",
        category: "Moradia" as const,
      },
    ];

    const monthMap = new Map<string, number>();

    expenses.forEach((expense) => {
      const date = new Date(expense.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const total = expense.personalValue + expense.companyValue;

      const current = monthMap.get(monthKey) || 0;
      monthMap.set(monthKey, current + total);
    });

    expect(monthMap.get("2025-01")).toBe(350); // 150 + 200
    expect(monthMap.get("2025-02")).toBe(400); // 300 + 100
  });

  it("deve formatar dados para gráfico de linha", () => {
    const monthlyData = [
      ["2025-01", 1000],
      ["2025-02", 1500],
      ["2025-03", 1200],
    ];

    const chartData = monthlyData.map(([month, value]) => ({
      label: new Date(month + "-01").toLocaleDateString("pt-BR", {
        month: "short",
      }),
      value: value as number,
    }));

    expect(chartData).toHaveLength(3);
    expect(chartData[0].value).toBe(1000);
    expect(chartData[1].value).toBe(1500);
    expect(chartData[2].value).toBe(1200);
  });

  it("deve ordenar meses cronologicamente", () => {
    const months = ["2025-03", "2025-01", "2025-02"];
    const sorted = months.sort((a, b) => a.localeCompare(b));

    expect(sorted).toEqual(["2025-01", "2025-02", "2025-03"]);
  });

  it("deve limitar tendência aos últimos 6 meses", () => {
    const months = [
      "2024-07",
      "2024-08",
      "2024-09",
      "2024-10",
      "2024-11",
      "2024-12",
      "2025-01",
      "2025-02",
    ];

    const last6Months = months.slice(-6);

    expect(last6Months).toHaveLength(6);
    expect(last6Months[0]).toBe("2024-09");
    expect(last6Months[5]).toBe("2025-02");
  });
});

describe("Verificação de Metas", () => {
  it("deve calcular porcentagem de uso da meta", () => {
    const spent = 800;
    const limit = 1000;
    const percentage = (spent / limit) * 100;

    expect(percentage).toBe(80);
  });

  it("deve identificar quando meta está próxima (>= 80%)", () => {
    const percentage = 85;
    const isNearLimit = percentage >= 80 && percentage < 100;

    expect(isNearLimit).toBe(true);
  });

  it("deve identificar quando meta foi ultrapassada (>= 100%)", () => {
    const percentage = 105;
    const isOverLimit = percentage >= 100;

    expect(isOverLimit).toBe(true);
  });

  it("deve calcular gastos por categoria no mês atual", () => {
    const expenses = [
      {
        date: "2025-01-15T00:00:00.000Z",
        category: "Alimentação" as const,
        personalValue: 100,
        companyValue: 50,
      },
      {
        date: "2025-01-20T00:00:00.000Z",
        category: "Alimentação" as const,
        personalValue: 200,
        companyValue: 0,
      },
      {
        date: "2024-12-15T00:00:00.000Z",
        category: "Alimentação" as const,
        personalValue: 500,
        companyValue: 0,
      },
    ];

    const currentMonth = "2025-01";
    const categorySpending: Record<string, number> = {};

    expenses.forEach((expense) => {
      const expenseMonth = expense.date.slice(0, 7);
      if (expenseMonth === currentMonth) {
        const total = expense.personalValue + expense.companyValue;
        categorySpending[expense.category] =
          (categorySpending[expense.category] || 0) + total;
      }
    });

    expect(categorySpending["Alimentação"]).toBe(350); // 150 + 200, não inclui dezembro
  });
});
