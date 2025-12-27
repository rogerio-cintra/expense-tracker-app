import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { SummaryCard } from "@/components/summary-card";
import { useExpenses } from "@/hooks/use-expenses";
import { Expense } from "@/types/expense";

export default function ReportsScreen() {
  const { expenses, loading, getSummary } = useExpenses();

  const getExpensesByMonth = () => {
    const monthMap = new Map<string, Expense[]>();

    expenses.forEach((expense) => {
      const date = new Date(expense.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, []);
      }
      monthMap.get(monthKey)!.push(expense);
    });

    return Array.from(monthMap.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 6);
  };

  const getExpensesByResponsible = () => {
    const responsibleMap = new Map<string, number>();

    expenses.forEach((expense) => {
      const total = expense.personalValue + expense.companyValue;
      const current = responsibleMap.get(expense.responsible) || 0;
      responsibleMap.set(expense.responsible, current + total);
    });

    return Array.from(responsibleMap.entries()).sort((a, b) => b[1] - a[1]);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatMonthYear = (monthKey: string) => {
    const [year, month] = monthKey.split("-");
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(date);
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" />
        <Text className="text-muted mt-4">Carregando relatórios...</Text>
      </ScreenContainer>
    );
  }

  const summary = getSummary();
  const monthlyExpenses = getExpensesByMonth();
  const expensesByResponsible = getExpensesByResponsible();

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
        <View className="gap-6">
          <View>
            <Text className="text-3xl font-bold text-foreground mb-2">
              Relatórios
            </Text>
            <Text className="text-base text-muted">
              Análise detalhada dos seus gastos
            </Text>
          </View>

          <SummaryCard summary={summary} />

          <View className="bg-surface rounded-2xl p-4 border border-border shadow-sm">
            <Text className="text-lg font-bold text-foreground mb-4">
              Gastos por Mês
            </Text>

            {monthlyExpenses.length === 0 ? (
              <Text className="text-muted text-center">
                Nenhum dado disponível
              </Text>
            ) : (
              <View className="gap-3">
                {monthlyExpenses.map(([monthKey, monthExpenses]) => {
                  const monthTotal = monthExpenses.reduce(
                    (sum, exp) => sum + exp.personalValue + exp.companyValue,
                    0
                  );

                  return (
                    <View
                      key={monthKey}
                      className="flex-row items-center justify-between"
                    >
                      <View className="flex-1">
                        <Text className="text-sm font-medium text-foreground capitalize">
                          {formatMonthYear(monthKey)}
                        </Text>
                        <Text className="text-xs text-muted">
                          {monthExpenses.length} lançamento(s)
                        </Text>
                      </View>
                      <Text className="text-base font-semibold text-foreground">
                        {formatCurrency(monthTotal)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View className="bg-surface rounded-2xl p-4 border border-border shadow-sm">
            <Text className="text-lg font-bold text-foreground mb-4">
              Gastos por Responsável
            </Text>

            {expensesByResponsible.length === 0 ? (
              <Text className="text-muted text-center">
                Nenhum dado disponível
              </Text>
            ) : (
              <View className="gap-3">
                {expensesByResponsible.map(([responsible, total]) => (
                  <View
                    key={responsible}
                    className="flex-row items-center justify-between"
                  >
                    <Text className="text-sm font-medium text-foreground flex-1">
                      {responsible}
                    </Text>
                    <Text className="text-base font-semibold text-foreground">
                      {formatCurrency(total)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
