export type ExpenseStatus = "pago" | "pendente" | "atrasado";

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
  notes?: string;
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
  notes: string;
}

export interface ExpenseFilters {
  startDate?: Date;
  endDate?: Date;
  responsible?: ExpenseResponsible;
  status?: ExpenseStatus;
  searchQuery?: string;
}

export interface ExpenseSummary {
  totalExpenses: number;
  totalPaid: number;
  totalPending: number;
  totalOverdue: number;
  expenseCount: number;
}
