import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BudgetSettings, CategoryBudget } from "@/types/budget";
import { ExpenseCategory } from "@/types/expense";
import { useExpenses } from "./use-expenses";

const BUDGET_SETTINGS_KEY = "@expense_tracker:budget_settings";

const DEFAULT_CATEGORY_LIMITS: Record<ExpenseCategory, number> = {
  "Alimentação": 1000,
  "Transporte": 500,
  "Moradia": 2000,
  "Saúde": 500,
  "Educação": 300,
  "Lazer": 400,
  "Vestuário": 300,
  "Serviços": 500,
  "Outros": 500,
};

export function useBudget() {
  const { expenses } = useExpenses();
  const [settings, setSettings] = useState<BudgetSettings>({
    monthlyBudgets: [],
    defaultCategoryLimits: DEFAULT_CATEGORY_LIMITS,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await AsyncStorage.getItem(BUDGET_SETTINGS_KEY);
      if (data) {
        setSettings(JSON.parse(data));
      }
    } catch (error) {
      console.error("Error loading budget settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings: BudgetSettings) => {
    try {
      await AsyncStorage.setItem(BUDGET_SETTINGS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error("Error saving budget settings:", error);
      throw error;
    }
  };

  const updateCategoryLimit = useCallback(
    async (category: ExpenseCategory, limit: number) => {
      const newSettings: BudgetSettings = {
        ...settings,
        defaultCategoryLimits: {
          ...settings.defaultCategoryLimits,
          [category]: limit,
        },
      };
      await saveSettings(newSettings);
    },
    [settings]
  );

  const getCategoryBudgets = useCallback(
    (month?: string): CategoryBudget[] => {
      const targetMonth = month || new Date().toISOString().slice(0, 7);
      
      // Filtrar despesas do mês
      const monthExpenses = expenses.filter((expense) => {
        const expenseMonth = expense.date.slice(0, 7);
        return expenseMonth === targetMonth;
      });

      // Calcular gastos por categoria
      const categorySpending = monthExpenses.reduce((acc, expense) => {
        const total = expense.personalValue + expense.companyValue;
        acc[expense.category] = (acc[expense.category] || 0) + total;
        return acc;
      }, {} as Record<ExpenseCategory, number>);

      // Criar array de budgets
      const categories: ExpenseCategory[] = [
        "Alimentação",
        "Transporte",
        "Moradia",
        "Saúde",
        "Educação",
        "Lazer",
        "Vestuário",
        "Serviços",
        "Outros",
      ];

      return categories.map((category) => {
        const limit = settings.defaultCategoryLimits[category] || 0;
        const spent = categorySpending[category] || 0;
        const percentage = limit > 0 ? (spent / limit) * 100 : 0;

        return {
          category,
          limit,
          spent,
          percentage,
        };
      });
    },
    [expenses, settings]
  );

  const getTotalBudget = useCallback(
    (month?: string): { limit: number; spent: number; percentage: number } => {
      const categoryBudgets = getCategoryBudgets(month);
      
      const limit = categoryBudgets.reduce((sum, budget) => sum + budget.limit, 0);
      const spent = categoryBudgets.reduce((sum, budget) => sum + budget.spent, 0);
      const percentage = limit > 0 ? (spent / limit) * 100 : 0;

      return { limit, spent, percentage };
    },
    [getCategoryBudgets]
  );

  const getAlertLevel = (percentage: number): "safe" | "warning" | "danger" => {
    if (percentage >= 100) return "danger";
    if (percentage >= 80) return "warning";
    return "safe";
  };

  return {
    settings,
    loading,
    updateCategoryLimit,
    getCategoryBudgets,
    getTotalBudget,
    getAlertLevel,
  };
}
