import { View, Text, ScrollView, Pressable, Platform } from "react-native";
import { useState, useMemo } from "react";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useExpenses } from "@/hooks/use-expenses";
import { LineChart } from "@/components/line-chart";
import { PieChart } from "@/components/pie-chart";
import { useRouter } from "expo-router";
import type { ExpenseCategory } from "@/types/expense";

export default function DashboardScreen() {
  const router = useRouter();
  const colors = useColors();
  const { expenses } = useExpenses();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  // Get available years from expenses
  const availableYears = useMemo(() => {
    const years = new Set(
      expenses.map((expense) => new Date(expense.date).getFullYear())
    );
    return Array.from(years).sort((a, b) => b - a);
  }, [expenses]);

  // Filter expenses by selected year
  const yearExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const expenseYear = new Date(expense.date).getFullYear();
      return expenseYear === selectedYear;
    });
  }, [expenses, selectedYear]);

  // Calculate monthly totals for the year
  const monthlyData = useMemo(() => {
    const months = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ];
    const data = months.map((month, index) => {
      const monthExpenses = yearExpenses.filter((expense) => {
        const expenseMonth = new Date(expense.date).getMonth();
        return expenseMonth === index;
      });
      const total = monthExpenses.reduce(
        (sum, expense) => sum + expense.personalValue + expense.companyValue,
        0
      );
      return { label: month, value: total };
    });
    return data;
  }, [yearExpenses]);

  // Calculate category distribution
  const categoryData = useMemo(() => {
    const categoryTotals: Record<ExpenseCategory, number> = {
      Alimentação: 0,
      Transporte: 0,
      Moradia: 0,
      Saúde: 0,
      Educação: 0,
      Lazer: 0,
      Vestuário: 0,
      Serviços: 0,
      Outros: 0,
    };

    yearExpenses.forEach((expense) => {
      const total = expense.personalValue + expense.companyValue;
      categoryTotals[expense.category] += total;
    });

    const categoryColors: Record<ExpenseCategory, string> = {
      Alimentação: "#FF6B6B",
      Transporte: "#4ECDC4",
      Moradia: "#45B7D1",
      Saúde: "#96CEB4",
      Educação: "#FFEAA7",
      Lazer: "#DFE6E9",
      Vestuário: "#A29BFE",
      Serviços: "#FD79A8",
      Outros: "#FDCB6E",
    };

    const filtered = Object.entries(categoryTotals).filter(([_, value]) => value > 0);
    const total = filtered.reduce((sum, [_, value]) => sum + value, 0);

    return filtered.map(([label, value]) => ({
      label,
      value,
      color: categoryColors[label as ExpenseCategory],
      percentage: (value / total) * 100,
    }));
  }, [yearExpenses]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = yearExpenses.reduce(
      (sum, expense) => sum + expense.personalValue + expense.companyValue,
      0
    );

    const paid = yearExpenses
      .filter((e) => e.status === "pago")
      .reduce((sum, expense) => sum + expense.personalValue + expense.companyValue, 0);

    const pending = yearExpenses
      .filter((e) => e.status === "pendente")
      .reduce((sum, expense) => sum + expense.personalValue + expense.companyValue, 0);

    const monthlyAverage = total / 12;

    // Find highest expense
    const highestExpense = yearExpenses.reduce(
      (max, expense) => {
        const expenseTotal = expense.personalValue + expense.companyValue;
        return expenseTotal > max.value ? { value: expenseTotal, expense } : max;
      },
      { value: 0, expense: null as any }
    );

    // Find most expensive category
    const categoryTotals: Record<string, number> = {};
    yearExpenses.forEach((expense) => {
      const total = expense.personalValue + expense.companyValue;
      categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + total;
    });
    const mostExpensiveCategory = Object.entries(categoryTotals).reduce(
      (max, [category, value]) => (value > max.value ? { category, value } : max),
      { category: "", value: 0 }
    );

    return {
      total,
      paid,
      pending,
      monthlyAverage,
      highestExpense,
      mostExpensiveCategory,
      expenseCount: yearExpenses.length,
    };
  }, [yearExpenses]);

  // Compare with previous year
  const yearComparison = useMemo(() => {
    const previousYear = selectedYear - 1;
    const previousYearExpenses = expenses.filter((expense) => {
      const expenseYear = new Date(expense.date).getFullYear();
      return expenseYear === previousYear;
    });

    const currentTotal = stats.total;
    const previousTotal = previousYearExpenses.reduce(
      (sum, expense) => sum + expense.personalValue + expense.companyValue,
      0
    );

    const difference = currentTotal - previousTotal;
    const percentageChange =
      previousTotal > 0 ? ((difference / previousTotal) * 100).toFixed(1) : "0";

    return {
      previousYear,
      previousTotal,
      difference,
      percentageChange,
      increased: difference > 0,
    };
  }, [expenses, selectedYear, stats.total]);

  const StatCard = ({
    icon,
    title,
    value,
    subtitle,
    color = colors.primary,
  }: {
    icon: any;
    title: string;
    value: string;
    subtitle?: string;
    color?: string;
  }) => (
    <View className="bg-surface rounded-2xl p-4 border border-border flex-1">
      <View className="flex-row items-center mb-2">
        <View
          className="w-8 h-8 rounded-full items-center justify-center mr-2"
          style={{ backgroundColor: `${color}20` }}
        >
          <IconSymbol name={icon} size={16} color={color} />
        </View>
        <Text className="text-sm text-muted flex-1">{title}</Text>
      </View>
      <Text className="text-2xl font-bold text-foreground mb-1">{value}</Text>
      {subtitle && <Text className="text-xs text-muted">{subtitle}</Text>}
    </View>
  );

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground mb-2">Dashboard</Text>
              <Text className="text-base text-muted">Visão geral anual dos seus gastos</Text>
            </View>
            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                router.back();
              }}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                  padding: 8,
                },
              ]}
            >
              <IconSymbol name="chevron.right" size={24} color={colors.muted} />
            </Pressable>
          </View>

          {/* Year Selector */}
          <View>
            <Text className="text-sm font-semibold text-muted mb-2">Ano</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {availableYears.map((year) => (
                  <Pressable
                    key={year}
                    onPress={() => {
                      if (Platform.OS !== "web") {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      setSelectedYear(year);
                    }}
                    style={({ pressed }) => [
                      {
                        paddingHorizontal: 20,
                        paddingVertical: 10,
                        borderRadius: 12,
                        backgroundColor: selectedYear === year ? colors.primary : colors.surface,
                        borderWidth: 1,
                        borderColor: selectedYear === year ? colors.primary : colors.border,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selectedYear === year ? "#FFFFFF" : colors.foreground,
                        fontWeight: selectedYear === year ? "600" : "400",
                      }}
                    >
                      {year}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Main Statistics */}
          <View className="gap-3">
            <View className="flex-row gap-3">
              <StatCard
                icon="house.fill"
                title="Total do Ano"
                value={stats.total.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
                subtitle={`${stats.expenseCount} lançamentos`}
              />
              <StatCard
                icon="chart.bar"
                title="Média Mensal"
                value={stats.monthlyAverage.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
                subtitle="Últimos 12 meses"
                color={colors.success}
              />
            </View>

            <View className="flex-row gap-3">
              <StatCard
                icon="paperplane.fill"
                title="Pago"
                value={stats.paid.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
                subtitle={`${((stats.paid / stats.total) * 100 || 0).toFixed(0)}% do total`}
                color={colors.success}
              />
              <StatCard
                icon="gear"
                title="Pendente"
                value={stats.pending.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
                subtitle={`${((stats.pending / stats.total) * 100 || 0).toFixed(0)}% do total`}
                color={colors.warning}
              />
            </View>
          </View>

          {/* Year Comparison */}
          {yearComparison.previousTotal > 0 && (
            <View className="bg-surface rounded-2xl p-4 border border-border">
              <Text className="text-base font-semibold text-foreground mb-3">
                Comparação com {yearComparison.previousYear}
              </Text>
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className="text-sm text-muted mb-1">Ano Anterior</Text>
                  <Text className="text-lg font-semibold text-foreground">
                    {yearComparison.previousTotal.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </Text>
                </View>
                <View
                  className="px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: yearComparison.increased
                      ? `${colors.error}20`
                      : `${colors.success}20`,
                  }}
                >
                  <Text
                    style={{
                      color: yearComparison.increased ? colors.error : colors.success,
                      fontWeight: "600",
                    }}
                  >
                    {yearComparison.increased ? "+" : ""}
                    {yearComparison.percentageChange}%
                  </Text>
                </View>
              </View>
              <Text className="text-sm text-muted mt-2">
                {yearComparison.increased ? "Aumento" : "Redução"} de{" "}
                {Math.abs(yearComparison.difference).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </Text>
            </View>
          )}

          {/* Monthly Trend */}
          <View className="bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-base font-semibold text-foreground mb-4">
              Gastos Mensais de {selectedYear}
            </Text>
            <LineChart data={monthlyData} height={200} />
          </View>

          {/* Category Distribution */}
          {categoryData.length > 0 && (
            <View className="bg-surface rounded-2xl p-4 border border-border">
              <Text className="text-base font-semibold text-foreground mb-4">
                Distribuição por Categoria
              </Text>
              <PieChart data={categoryData} size={200} />
              <View className="mt-4 gap-2">
                {categoryData
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 5)
                  .map((item, index) => (
                    <View key={index} className="flex-row items-center justify-between">
                      <Text className="text-sm text-foreground">{item.label}</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        {item.value.toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </Text>
                    </View>
                  ))}
              </View>
            </View>
          )}

          {/* Insights */}
          <View className="bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-base font-semibold text-foreground mb-3">Insights</Text>
            <View className="gap-3">
              {stats.highestExpense.expense && (
                <View className="flex-row">
                  <Text className="text-sm text-muted mr-1">💰</Text>
                  <Text className="text-sm text-foreground flex-1">
                    Seu maior gasto foi{" "}
                    <Text className="font-semibold">
                      {stats.highestExpense.expense.description}
                    </Text>{" "}
                    com{" "}
                    {stats.highestExpense.value.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </Text>
                </View>
              )}
              {stats.mostExpensiveCategory.category && (
                <View className="flex-row">
                  <Text className="text-sm text-muted mr-1">📊</Text>
                  <Text className="text-sm text-foreground flex-1">
                    A categoria mais cara foi{" "}
                    <Text className="font-semibold">{stats.mostExpensiveCategory.category}</Text>{" "}
                    com{" "}
                    {stats.mostExpensiveCategory.value.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </Text>
                </View>
              )}
              <View className="flex-row">
                <Text className="text-sm text-muted mr-1">📅</Text>
                <Text className="text-sm text-foreground flex-1">
                  Você registrou {stats.expenseCount} despesas em {selectedYear}, uma média de{" "}
                  {(stats.expenseCount / 12).toFixed(1)} por mês
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
