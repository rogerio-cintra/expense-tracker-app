import { ScrollView, View, Text, ActivityIndicator, RefreshControl } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { ResponsiveContainer } from "@/components/responsive-container";
import { SummaryCard } from "@/components/summary-card";
import { ExpenseCard } from "@/components/expense-card";
import { DataSeeder } from "@/components/data-seeder";
import { BudgetCard } from "@/components/budget-card";
import { useExpenses } from "@/hooks/use-expenses";
import { useBudget } from "@/hooks/use-budget";
import { useRouter } from "expo-router";
import { useResponsive } from "@/hooks/use-responsive";

export default function HomeScreen() {
  const router = useRouter();
  const { isDesktop } = useResponsive();
  const { expenses, loading, getSummary, getRecentExpenses, refreshExpenses } = useExpenses();
  const { getCategoryBudgets, getTotalBudget, getAlertLevel, loading: budgetLoading } = useBudget();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshExpenses();
    setRefreshing(false);
  };

  const summary = getSummary();
  const recentExpenses = getRecentExpenses(5);
  const totalBudget = getTotalBudget();
  const categoryBudgets = getCategoryBudgets();
  const topBudgets = categoryBudgets
    .filter((b) => b.spent > 0)
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 3);

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" />
        <Text className="text-muted mt-4">Carregando despesas...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: isDesktop ? 48 : 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <ResponsiveContainer>
          <View className={isDesktop ? "gap-8" : "gap-6"}>
          <View>
            <Text className={isDesktop ? "text-5xl font-bold text-foreground mb-3" : "text-3xl font-bold text-foreground mb-2"}>
              Controle de Gastos
            </Text>
            <Text className={isDesktop ? "text-xl text-muted" : "text-base text-muted"}>
              Acompanhe suas despesas do dia a dia
            </Text>
          </View>

          <DataSeeder onComplete={refreshExpenses} />

          <SummaryCard summary={summary} />

          {!budgetLoading && totalBudget.limit > 0 && (
            <View className="bg-surface rounded-2xl p-4 border border-border shadow-sm">
              <Text className="text-lg font-bold text-foreground mb-3">
                Metas do M\u00eas
              </Text>

              <View className="bg-background rounded-xl p-3 mb-3">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-base font-semibold text-foreground">
                    Total Geral
                  </Text>
                  <Text
                    className={`text-sm font-bold ${
                      getAlertLevel(totalBudget.percentage) === "danger"
                        ? "text-error"
                        : getAlertLevel(totalBudget.percentage) === "warning"
                        ? "text-warning"
                        : "text-success"
                    }`}
                  >
                    {totalBudget.percentage.toFixed(0)}%
                  </Text>
                </View>

                <View className="mb-2">
                  <View className="h-3 bg-border rounded-full overflow-hidden">
                    <View
                      className={`h-full rounded-full ${
                        getAlertLevel(totalBudget.percentage) === "danger"
                          ? "bg-error"
                          : getAlertLevel(totalBudget.percentage) === "warning"
                          ? "bg-warning"
                          : "bg-success"
                      }`}
                      style={{ width: `${Math.min(totalBudget.percentage, 100)}%` }}
                    />
                  </View>
                </View>

                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-muted">
                    Gasto: R$ {totalBudget.spent.toFixed(2)}
                  </Text>
                  <Text className="text-sm text-muted">
                    Meta: R$ {totalBudget.limit.toFixed(2)}
                  </Text>
                </View>
              </View>

              {topBudgets.length > 0 && (
                <View className="gap-3">
                  <Text className="text-sm font-semibold text-muted">
                    Categorias com Maior Gasto
                  </Text>
                  {topBudgets.map((budget) => (
                    <BudgetCard
                      key={budget.category}
                      budget={budget}
                      alertLevel={getAlertLevel(budget.percentage)}
                    />
                  ))}
                </View>
              )}
            </View>
          )}

          <View>
            <Text className="text-xl font-bold text-foreground mb-3">
              Despesas Recentes
            </Text>

            {recentExpenses.length === 0 ? (
              <View className="bg-surface rounded-2xl p-6 border border-border items-center">
                <Text className="text-muted text-center">
                  Nenhuma despesa cadastrada ainda.{"\n"}
                  Toque no botão + para adicionar.
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {recentExpenses.map((expense) => (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    onPress={() => {
                      // TODO: Navigate to expense details
                      console.log("Edit expense:", expense.id);
                    }}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
        </ResponsiveContainer>
      </ScrollView>
    </ScreenContainer>
  );
}
