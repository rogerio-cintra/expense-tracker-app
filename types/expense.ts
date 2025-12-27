export type ExpenseStatus = "pago" | "pendente" | "atrasado";

export type ExpenseCategory =
  | "Alimenta\u00e7\u00e3o"
  | "Transporte"
  | "Moradia"
  | "Sa\u00fade"
  | "Educa\u00e7\u00e3o"
  | "Lazer"
  | "Vestu\u00e1rio"
  | "Servi\u00e7os"
  | "Outros";

export type ExpenseResponsible =
  | "Casa Camila"
  | "Casa Rogério"
  | "Cartões Camila"
  | "Cartões Rogério"
  | "Camila"
  | "Rogério";

export interface Expense {
  id: string;
  description: string;
  personalValue: number;
  companyValue: number;
  date: string; // ISO date string
  responsible: ExpenseResponsible;
  status: ExpenseStatus;
  category: ExpenseCategory;
  notes?: string;
  attachments?: string[]; // Array de URIs de imagens de comprovantes
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface ExpenseFormData {
  description: string;
  personalValue: string;
  companyValue: string;
  date: Date;
  responsible: ExpenseResponsible;
  status: ExpenseStatus;
  category: ExpenseCategory;
  notes: string;
}

export interface ExpenseFilters {
  startDate?: Date;
  endDate?: Date;
  responsible?: ExpenseResponsible;
  status?: ExpenseStatus;
  category?: ExpenseCategory;
  searchQuery?: string;
}

export interface ExpenseSummary {
  totalExpenses: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  expenseCount: number;
}
