import { useState, useEffect, useCallback } from "react";
import { Expense, ExpenseFilters, ExpenseSummary, ExpenseFormData } from "@/types/expense";
import { storage } from "@/lib/storage";

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await storage.getExpenses();
      setExpenses(data);
    } catch (err) {
      setError("Erro ao carregar despesas");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const addExpense = useCallback(
    async (formData: ExpenseFormData, attachments?: string[]) => {
      try {
        const now = new Date().toISOString();
        const newExpense: Expense = {
          id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          description: formData.description,
          personalValue: parseFloat(formData.personalValue) || 0,
          companyValue: parseFloat(formData.companyValue) || 0,
          date: formData.date.toISOString(),
          responsible: formData.responsible,
          status: formData.status,
          category: formData.category,
          notes: formData.notes || undefined,
          attachments: attachments && attachments.length > 0 ? attachments : undefined,
          createdAt: now,
          updatedAt: now,
        };

        await storage.addExpense(newExpense);
        setExpenses((prev) => [...prev, newExpense]);
        return newExpense;
      } catch (err) {
        setError("Erro ao adicionar despesa");
        console.error(err);
        throw err;
      }
    },
    []
  );

  const updateExpense = useCallback(
    async (id: string, formData: ExpenseFormData, attachments?: string[]) => {
      try {
        const expense = expenses.find((e) => e.id === id);
        if (!expense) {
          throw new Error("Despesa n\u00e3o encontrada");
        }

        const updatedExpense: Expense = {
          ...expense,
          description: formData.description,
          personalValue: parseFloat(formData.personalValue) || 0,
          companyValue: parseFloat(formData.companyValue) || 0,
          date: formData.date.toISOString(),
          responsible: formData.responsible,
          status: formData.status,
          category: formData.category,
          notes: formData.notes || undefined,
          attachments: attachments && attachments.length > 0 ? attachments : undefined,
          updatedAt: new Date().toISOString(),
        };

        await storage.updateExpense(updatedExpense);
        setExpenses((prev) => prev.map((e) => (e.id === id ? updatedExpense : e)));
        return updatedExpense;
      } catch (err) {
        setError("Erro ao atualizar despesa");
        console.error(err);
        throw err;
      }
    },
    [expenses]
  );

  const deleteExpense = useCallback(async (id: string) => {
    try {
      await storage.deleteExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError("Erro ao deletar despesa");
      console.error(err);
      throw err;
    }
  }, []);

  const filterExpenses = useCallback(
    (filters: ExpenseFilters): Expense[] => {
      return expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);

        if (filters.startDate && expenseDate < filters.startDate) {
          return false;
        }

        if (filters.endDate && expenseDate > filters.endDate) {
          return false;
        }

        if (filters.responsible && expense.responsible !== filters.responsible) {
          return false;
        }

        if (filters.status && expense.status !== filters.status) {
          return false;
        }

        if (filters.category && expense.category !== filters.category) {
          return false;
        }

        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          return (
            expense.description.toLowerCase().includes(query) ||
            expense.notes?.toLowerCase().includes(query) ||
            false
          );
        }

        return true;
      });
    },
    [expenses]
  );

  const getSummary = useCallback(
    (filteredExpenses?: Expense[]): ExpenseSummary => {
      const expensesToAnalyze = filteredExpenses || expenses;

      const summary = expensesToAnalyze.reduce(
        (acc, expense) => {
          const total = expense.personalValue + expense.companyValue;
          acc.totalExpenses += total;

          if (expense.status === "pago") {
            acc.totalPaid += total;
          } else if (expense.status === "pendente") {
            acc.totalPending += total;
          } else if (expense.status === "atrasado") {
            acc.totalOverdue += total;
          }

          acc.expenseCount++;
          return acc;
        },
        {
          totalExpenses: 0,
          totalPaid: 0,
          totalPending: 0,
          totalOverdue: 0,
          expenseCount: 0,
        }
      );

      return summary;
    },
    [expenses]
  );

  const getRecentExpenses = useCallback(
    (limit: number = 10): Expense[] => {
      return [...expenses]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, limit);
    },
    [expenses]
  );

  return {
    expenses,
    loading,
    error,
    addExpense,
    updateExpense,
    deleteExpense,
    filterExpenses,
    getSummary,
    getRecentExpenses,
    refreshExpenses: loadExpenses,
  };
}
