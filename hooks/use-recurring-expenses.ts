import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RecurringExpense, RecurringExpenseFormData } from "@/types/recurring-expense";
import { useExpenses } from "./use-expenses";

const RECURRING_EXPENSES_KEY = "@expense_tracker:recurring_expenses";

export function useRecurringExpenses() {
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const { addExpense } = useExpenses();

  useEffect(() => {
    loadRecurringExpenses();
  }, []);

  const loadRecurringExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const data = await AsyncStorage.getItem(RECURRING_EXPENSES_KEY);
      if (data) {
        setRecurringExpenses(JSON.parse(data));
      }
    } catch (error) {
      console.error("Erro ao carregar despesas recorrentes:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveRecurringExpenses = async (expenses: RecurringExpense[]) => {
    try {
      await AsyncStorage.setItem(RECURRING_EXPENSES_KEY, JSON.stringify(expenses));
      setRecurringExpenses(expenses);
    } catch (error) {
      console.error("Erro ao salvar despesas recorrentes:", error);
      throw error;
    }
  };

  const addRecurringExpense = useCallback(
    async (formData: RecurringExpenseFormData) => {
      try {
        const now = new Date().toISOString();
        const newRecurring: RecurringExpense = {
          id: `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          description: formData.description,
          personalValue: parseFloat(formData.personalValue) || 0,
          companyValue: parseFloat(formData.companyValue) || 0,
          responsible: formData.responsible,
          category: formData.category,
          frequency: formData.frequency,
          startDate: formData.startDate.toISOString(),
          endDate: formData.endDate?.toISOString(),
          dayOfMonth: formData.dayOfMonth,
          dayOfWeek: formData.dayOfWeek,
          monthOfYear: formData.monthOfYear,
          notes: formData.notes,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        };

        await saveRecurringExpenses([...recurringExpenses, newRecurring]);
        return newRecurring;
      } catch (error) {
        console.error("Erro ao adicionar despesa recorrente:", error);
        throw error;
      }
    },
    [recurringExpenses]
  );

  const updateRecurringExpense = useCallback(
    async (id: string, formData: RecurringExpenseFormData) => {
      try {
        const updated = recurringExpenses.map((rec) =>
          rec.id === id
            ? {
                ...rec,
                description: formData.description,
                personalValue: parseFloat(formData.personalValue) || 0,
                companyValue: parseFloat(formData.companyValue) || 0,
                responsible: formData.responsible,
                category: formData.category,
                frequency: formData.frequency,
                startDate: formData.startDate.toISOString(),
                endDate: formData.endDate?.toISOString(),
                dayOfMonth: formData.dayOfMonth,
                dayOfWeek: formData.dayOfWeek,
                monthOfYear: formData.monthOfYear,
                notes: formData.notes,
                updatedAt: new Date().toISOString(),
              }
            : rec
        );

        await saveRecurringExpenses(updated);
      } catch (error) {
        console.error("Erro ao atualizar despesa recorrente:", error);
        throw error;
      }
    },
    [recurringExpenses]
  );

  const deleteRecurringExpense = useCallback(
    async (id: string) => {
      try {
        const filtered = recurringExpenses.filter((rec) => rec.id !== id);
        await saveRecurringExpenses(filtered);
      } catch (error) {
        console.error("Erro ao deletar despesa recorrente:", error);
        throw error;
      }
    },
    [recurringExpenses]
  );

  const toggleRecurringExpense = useCallback(
    async (id: string) => {
      try {
        const updated = recurringExpenses.map((rec) =>
          rec.id === id
            ? { ...rec, isActive: !rec.isActive, updatedAt: new Date().toISOString() }
            : rec
        );

        await saveRecurringExpenses(updated);
      } catch (error) {
        console.error("Erro ao alternar despesa recorrente:", error);
        throw error;
      }
    },
    [recurringExpenses]
  );

  const generateDueExpenses = useCallback(async () => {
    const today = new Date();
    const generatedCount = 0;

    for (const recurring of recurringExpenses) {
      if (!recurring.isActive) continue;

      const startDate = new Date(recurring.startDate);
      if (startDate > today) continue;

      if (recurring.endDate) {
        const endDate = new Date(recurring.endDate);
        if (endDate < today) continue;
      }

      const lastGenerated = recurring.lastGenerated
        ? new Date(recurring.lastGenerated)
        : new Date(0);

      let shouldGenerate = false;
      let expenseDate = new Date(today);

      if (recurring.frequency === "monthly") {
        // Verificar se já gerou este mês
        const lastMonth = `${lastGenerated.getFullYear()}-${String(lastGenerated.getMonth() + 1).padStart(2, "0")}`;
        const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;

        if (lastMonth !== currentMonth) {
          shouldGenerate = true;
          const dayOfMonth = recurring.dayOfMonth || today.getDate();
          expenseDate = new Date(today.getFullYear(), today.getMonth(), dayOfMonth);
        }
      }

      if (shouldGenerate) {
        await addExpense({
          description: `${recurring.description} (Recorrente)`,
          personalValue: recurring.personalValue.toString(),
          companyValue: recurring.companyValue.toString(),
          date: expenseDate,
          responsible: recurring.responsible as any,
          status: "pendente" as any,
          category: recurring.category,
          notes: recurring.notes || "",
        });

        // Atualizar lastGenerated
        const updated = recurringExpenses.map((rec) =>
          rec.id === recurring.id
            ? { ...rec, lastGenerated: today.toISOString() }
            : rec
        );
        await saveRecurringExpenses(updated);
      }
    }

    return generatedCount;
  }, [recurringExpenses, addExpense]);

  return {
    recurringExpenses,
    loading,
    addRecurringExpense,
    updateRecurringExpense,
    deleteRecurringExpense,
    toggleRecurringExpense,
    generateDueExpenses,
    refreshRecurringExpenses: loadRecurringExpenses,
  };
}
