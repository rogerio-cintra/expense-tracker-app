import { View, Text, ScrollView, ActivityIndicator, Pressable, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { ScreenContainer } from "@/components/screen-container";
import { SummaryCard } from "@/components/summary-card";
import { PieChart } from "@/components/pie-chart";
import { LineChart } from "@/components/line-chart";
import { useExpenses } from "@/hooks/use-expenses";
import { useShare } from "@/hooks/use-share";
import { Expense, ExpenseCategory } from "@/types/expense";

export default function ReportsScreen() {
  const colors = useColors();
  const { expenses, loading, getSummary } = useExpenses();
  const { shareMonthlyReport } = useShare();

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

  const getMonthlyTrend = () => {
    const monthMap = new Map<string, number>();

    expenses.forEach((expense) => {
      const date = new Date(expense.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const total = expense.personalValue + expense.companyValue;

      const current = monthMap.get(monthKey) || 0;
      monthMap.set(monthKey, current + total);
    });

    return Array.from(monthMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, value]) => ({
        label: new Date(month + "-01").toLocaleDateString("pt-BR", {
          month: "short",
        }),
        value,
      }));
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

  const getExpensesByCategory = () => {
    const categoryMap = new Map<ExpenseCategory, number>();

    expenses.forEach((expense) => {
      const total = expense.personalValue + expense.companyValue;
      const current = categoryMap.get(expense.category) || 0;
      categoryMap.set(expense.category, current + total);
    });

    const totalExpenses = Array.from(categoryMap.values()).reduce((a, b) => a + b, 0);

    const categoryColors: Record<ExpenseCategory, string> = {
      "Alimenta\u00e7\u00e3o": "#FF6B6B",
      "Transporte": "#4ECDC4",
      "Moradia": "#45B7D1",
      "Sa\u00fade": "#96CEB4",
      "Educa\u00e7\u00e3o": "#FFEAA7",
      "Lazer": "#DFE6E9",
      "Vestu\u00e1rio": "#FD79A8",
      "Servi\u00e7os": "#A29BFE",
      "Outros": "#B2BEC3",
    };

    return Array.from(categoryMap.entries())
      .map(([category, value]) => ({
        label: category,
        value,
        color: categoryColors[category],
        percentage: (value / totalExpenses) * 100,
      }))
      .sort((a, b) => b.value - a.value);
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
  const expensesByCategory = getExpensesByCategory();
  const monthlyTrend = getMonthlyTrend();

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
        <View className="gap-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground mb-2">
                Relatórios
              </Text>
              <Text className="text-base text-muted">
                Análise detalhada dos seus gastos
              </Text>
            </View>

            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                const currentMonth = new Date().toISOString().slice(0, 7);
                shareMonthlyReport(expenses, currentMonth);
              }}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <View className="w-12 h-12 rounded-full bg-primary items-center justify-center">
                <IconSymbol name="paperplane.fill" size={20} color={colors.background} />
              </View>
            </Pressable>
          </View>

          <SummaryCard summary={summary} />

          <View>
            <Text className="text-xl font-bold text-foreground mb-3">
              Tendência de Gastos
            </Text>
            {monthlyTrend.length < 2 ? (
              <View className="bg-surface rounded-2xl p-4 border border-border items-center justify-center" style={{ height: 200 }}>
                <Text className="text-muted text-center">
                  Adicione despesas de pelo menos 2 meses para ver a tendência
                </Text>
              </View>
            ) : (
              <LineChart
                data={monthlyTrend}
                title="Evolução Mensal"
                height={280}
              />
            )}
          </View>

          <View className="bg-surface rounded-2xl p-4 border border-border shadow-sm">
            <Text className="text-lg font-bold text-foreground mb-4">
              Gastos por Categoria
            </Text>

            {expensesByCategory.length === 0 ? (
              <Text className="text-muted text-center">
                Nenhum dado dispon\u00edvel
              </Text>
            ) : (
              <View className="items-center">
                <PieChart data={expensesByCategory} size={220} strokeWidth={40} />
              </View>
            )}
          </View>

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
