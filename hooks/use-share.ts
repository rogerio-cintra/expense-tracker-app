import { useCallback } from "react";
import { Share, Platform, Alert } from "react-native";
import { Expense } from "@/types/expense";

export function useShare() {
  const shareExpense = useCallback(async (expense: Expense) => {
    const total = expense.personalValue + expense.companyValue;
    const formattedTotal = total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
    const formattedDate = new Date(expense.date).toLocaleDateString("pt-BR");

    const message = `
💰 *Despesa Registrada*

📝 ${expense.description}
💵 Valor: ${formattedTotal}
📅 Data: ${formattedDate}
👤 Responsável: ${expense.responsible}
📂 Categoria: ${expense.category}
${expense.status === "pago" ? "✅" : "⏳"} Status: ${expense.status === "pago" ? "Pago" : "Pendente"}
${expense.notes ? `\n📌 Obs: ${expense.notes}` : ""}

_Enviado via Controle de Gastos_
    `.trim();

    try {
      if (Platform.OS === "web") {
        // No web, copiar para clipboard
        await navigator.clipboard.writeText(message);
        Alert.alert("Copiado!", "Despesa copiada para a área de transferência.");
      } else {
        const result = await Share.share({
          message,
        });

        if (result.action === Share.sharedAction) {
          // Compartilhado com sucesso
          console.log("Despesa compartilhada");
        }
      }
    } catch (error) {
      console.error("Erro ao compartilhar:", error);
      Alert.alert("Erro", "Não foi possível compartilhar a despesa.");
    }
  }, []);

  const shareMonthlyReport = useCallback(async (expenses: Expense[], month: string) => {
    if (expenses.length === 0) {
      Alert.alert("Atenção", "Não há despesas para compartilhar neste período.");
      return;
    }

    // Calcular totais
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

    // Agrupar por categoria
    const byCategory: Record<string, number> = {};
    expenses.forEach((exp) => {
      const total = exp.personalValue + exp.companyValue;
      byCategory[exp.category] = (byCategory[exp.category] || 0) + total;
    });

    const categoriesText = Object.entries(byCategory)
      .sort((a, b) => b[1] - a[1])
      .map(
        ([cat, val]) =>
          `  • ${cat}: ${val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`
      )
      .join("\n");

    const monthName = new Date(month + "-01").toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
    });

    const message = `
📊 *Relatório Mensal de Gastos*
📅 ${monthName}

💰 *Resumo Financeiro*
Total Geral: ${totalGeral.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
✅ Pago: ${totalPago.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
⏳ Pendente: ${totalPendente.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}

📂 *Gastos por Categoria*
${categoriesText}

📝 *Total de Lançamentos*: ${expenses.length}

_Gerado via Controle de Gastos_
    `.trim();

    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(message);
        Alert.alert("Copiado!", "Relatório copiado para a área de transferência.");
      } else {
        const result = await Share.share({
          message,
        });

        if (result.action === Share.sharedAction) {
          console.log("Relatório compartilhado");
        }
      }
    } catch (error) {
      console.error("Erro ao compartilhar relatório:", error);
      Alert.alert("Erro", "Não foi possível compartilhar o relatório.");
    }
  }, []);

  const shareCategoryReport = useCallback(
    async (expenses: Expense[], category: string, month?: string) => {
      const filtered = expenses.filter((exp) => exp.category === category);

      if (month) {
        const monthFiltered = filtered.filter((exp) => exp.date.startsWith(month));
        await shareMonthlyReport(monthFiltered, month);
      } else {
        await shareMonthlyReport(filtered, new Date().toISOString().slice(0, 7));
      }
    },
    [shareMonthlyReport]
  );

  return {
    shareExpense,
    shareMonthlyReport,
    shareCategoryReport,
  };
}
