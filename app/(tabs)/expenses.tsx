import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TextInput,
  Pressable,
  Platform,
} from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { ExpenseCard } from "@/components/expense-card";
import { ExpenseFiltersComponent } from "@/components/expense-filters";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useExpenses } from "@/hooks/use-expenses";
import { useColors } from "@/hooks/use-colors";
import { ExpenseFilters } from "@/types/expense";
import { exportToCSV, exportToExcel } from "@/lib/export";
import { Alert } from "react-native";

export default function ExpensesScreen() {
  const colors = useColors();
  const { expenses, loading, filterExpenses } = useExpenses();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<ExpenseFilters>({});

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.startDate || filters.endDate) count++;
    if (filters.responsible) count++;
    if (filters.status) count++;
    if (filters.category) count++;
    return count;
  };

  const filteredExpenses = filterExpenses({ ...filters, searchQuery });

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
      <View className="flex-1">
        <View className="px-4 pt-4 pb-3 gap-3">
          <Text className="text-3xl font-bold text-foreground">Despesas</Text>

          <ExpenseFiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
            activeFilterCount={getActiveFilterCount()}
          />

          <View className="bg-surface rounded-xl px-3 py-2 border border-border flex-row items-center">
            <IconSymbol
              name="magnifyingglass"
              size={20}
              color={colors.muted}
            />
            <TextInput
              className="flex-1 ml-2 text-foreground"
              placeholder="Buscar despesas..."
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
          </View>

          {filteredExpenses.length > 0 && (
            <View className="flex-row gap-2">
              <Pressable
                onPress={async () => {
                  if (Platform.OS !== "web") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  try {
                    await exportToCSV(filteredExpenses);
                  } catch (error) {
                    Alert.alert("Erro", "N\u00e3o foi poss\u00edvel exportar para CSV");
                  }
                }}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, flex: 1 }]}
              >
                <View className="bg-surface rounded-xl px-4 py-2 border border-border items-center">
                  <Text className="text-foreground text-sm font-semibold">Exportar CSV</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={async () => {
                  if (Platform.OS !== "web") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  try {
                    await exportToExcel(filteredExpenses);
                  } catch (error) {
                    Alert.alert("Erro", "N\u00e3o foi poss\u00edvel exportar para Excel");
                  }
                }}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, flex: 1 }]}
              >
                <View className="bg-surface rounded-xl px-4 py-2 border border-border items-center">
                  <Text className="text-foreground text-sm font-semibold">Exportar Excel</Text>
                </View>
              </Pressable>
            </View>
          )}
        </View>

        {filteredExpenses.length === 0 ? (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-muted text-center text-base">
              {searchQuery
                ? "Nenhuma despesa encontrada com esse termo."
                : "Nenhuma despesa cadastrada ainda."}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredExpenses}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ExpenseCard
                expense={item}
                onPress={() => {
                  // TODO: Navigate to expense details
                  console.log("Edit expense:", item.id);
                }}
                className="mx-4 mb-3"
              />
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
