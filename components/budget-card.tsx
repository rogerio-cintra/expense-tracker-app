import { View, Text } from "react-native";
import { CategoryBudget } from "@/types/budget";
import { cn } from "@/lib/utils";

interface BudgetCardProps {
  budget: CategoryBudget;
  alertLevel: "safe" | "warning" | "danger";
}

export function BudgetCard({ budget, alertLevel }: BudgetCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const getProgressColor = () => {
    switch (alertLevel) {
      case "danger":
        return "bg-error";
      case "warning":
        return "bg-warning";
      default:
        return "bg-success";
    }
  };

  const getTextColor = () => {
    switch (alertLevel) {
      case "danger":
        return "text-error";
      case "warning":
        return "text-warning";
      default:
        return "text-success";
    }
  };

  return (
    <View className="bg-surface rounded-xl p-4 border border-border">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-base font-semibold text-foreground">
          {budget.category}
        </Text>
        <Text className={cn("text-sm font-bold", getTextColor())}>
          {budget.percentage.toFixed(0)}%
        </Text>
      </View>

      <View className="mb-2">
        <View className="h-2 bg-border rounded-full overflow-hidden">
          <View
            className={cn("h-full rounded-full", getProgressColor())}
            style={{ width: `${Math.min(budget.percentage, 100)}%` }}
          />
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-muted">
          Gasto: {formatCurrency(budget.spent)}
        </Text>
        <Text className="text-sm text-muted">
          Meta: {formatCurrency(budget.limit)}
        </Text>
      </View>

      {budget.percentage >= 100 && (
        <View className="mt-2 bg-error/10 rounded-lg p-2">
          <Text className="text-xs text-error font-medium text-center">
            ⚠️ Meta ultrapassada em {formatCurrency(budget.spent - budget.limit)}
          </Text>
        </View>
      )}

      {budget.percentage >= 80 && budget.percentage < 100 && (
        <View className="mt-2 bg-warning/10 rounded-lg p-2">
          <Text className="text-xs text-warning font-medium text-center">
            ⚠️ Faltam {formatCurrency(budget.limit - budget.spent)} para atingir a meta
          </Text>
        </View>
      )}
    </View>
  );
}
