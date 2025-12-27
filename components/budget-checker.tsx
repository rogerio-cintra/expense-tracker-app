import { useEffect } from "react";
import { useExpenses } from "@/hooks/use-expenses";
import { useBudget } from "@/hooks/use-budget";
import { useNotifications } from "@/hooks/use-notifications";

/**
 * Componente invisível que verifica metas e envia notificações
 * Deve ser montado no _layout.tsx para funcionar globalmente
 */
export function BudgetChecker() {
  const { expenses } = useExpenses();
  const { getCategoryBudgets } = useBudget();
  const { checkBudgetAndNotify } = useNotifications();

  useEffect(() => {
    if (expenses.length === 0) {
      return;
    }

    // Verificar metas quando despesas mudarem
    checkBudgets();
  }, [expenses]);

  const checkBudgets = async () => {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const budgets = getCategoryBudgets(currentMonth);

    if (budgets.length === 0) {
      return;
    }

    // Verificar cada meta
    for (const budget of budgets) {
      // Enviar notifica\u00e7\u00e3o se necess\u00e1rio
      await checkBudgetAndNotify(
        budget.category,
        budget.spent,
        budget.limit,
        budget.percentage
      );
    }
  };

  return null; // Componente invisível
}
