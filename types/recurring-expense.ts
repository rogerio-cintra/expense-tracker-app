import { ExpenseCategory } from "./expense";

export type RecurringFrequency = "monthly" | "weekly" | "yearly";

export interface RecurringExpense {
  id: string;
  description: string;
  personalValue: number;
  companyValue: number;
  responsible: string;
  category: ExpenseCategory;
  frequency: RecurringFrequency;
  startDate: string; // ISO string
  endDate?: string; // ISO string, opcional (null = sem fim)
  dayOfMonth?: number; // Para mensal: dia do mês (1-31)
  dayOfWeek?: number; // Para semanal: dia da semana (0-6, 0=domingo)
  monthOfYear?: number; // Para anual: mês do ano (1-12)
  notes?: string;
  isActive: boolean;
  lastGenerated?: string; // ISO string da última despesa gerada
  createdAt: string;
  updatedAt: string;
}

export interface RecurringExpenseFormData {
  description: string;
  personalValue: string;
  companyValue: string;
  responsible: string;
  category: ExpenseCategory;
  frequency: RecurringFrequency;
  startDate: Date;
  endDate?: Date;
  dayOfMonth?: number;
  dayOfWeek?: number;
  monthOfYear?: number;
  notes?: string;
}
