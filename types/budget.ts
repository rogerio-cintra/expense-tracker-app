import { ExpenseCategory } from "./expense";

export interface CategoryBudget {
  category: ExpenseCategory;
  limit: number;
  spent: number;
  percentage: number;
}

export interface MonthlyBudget {
  month: string; // Format: "YYYY-MM"
  totalLimit: number;
  categoryLimits: Record<ExpenseCategory, number>;
}

export interface BudgetSettings {
  monthlyBudgets: MonthlyBudget[];
  defaultCategoryLimits: Record<ExpenseCategory, number>;
}
