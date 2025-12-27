import { ScrollView, Text, View, ActivityIndicator, RefreshControl } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { SummaryCard } from "@/components/summary-card";
import { ExpenseCard } from "@/components/expense-card";
import { DataSeeder } from "@/components/data-seeder";
import { useExpenses } from "@/hooks/use-expenses";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();
  const { expenses, loading, getSummary, getRecentExpenses, refreshExpenses } = useExpenses();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshExpenses();
    setRefreshing(false);
  };

  const summary = getSummary();
  const recentExpenses = getRecentExpenses(5);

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
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View className="gap-6">
          <View>
            <Text className="text-3xl font-bold text-foreground mb-2">
              Controle de Gastos
            </Text>
            <Text className="text-base text-muted">
              Acompanhe suas despesas do dia a dia
            </Text>
          </View>

          <DataSeeder onComplete={refreshExpenses} />

          <SummaryCard summary={summary} />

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
      </ScrollView>
    </ScreenContainer>
  );
}
