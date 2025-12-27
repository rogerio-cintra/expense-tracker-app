import { View, Text } from "react-native";
import { ExpenseSummary } from "@/types/expense";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  summary: ExpenseSummary;
  className?: string;
}

export function SummaryCard({ summary, className }: SummaryCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <View
      className={cn(
        "bg-surface rounded-2xl p-6 border border-border shadow-sm",
        className
      )}
    >
      <Text className="text-xl font-bold text-foreground mb-5">
        Resumo Financeiro
      </Text>

      <View className="gap-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-base text-muted">Total de Gastos</Text>
          <Text className="text-lg font-semibold text-foreground">
            {formatCurrency(summary.totalExpenses)}
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-base text-success">Pago</Text>
          <Text className="text-lg font-semibold text-success">
            {formatCurrency(summary.totalPaid)}
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-base text-warning">Pendente</Text>
          <Text className="text-lg font-semibold text-warning">
            {formatCurrency(summary.totalPending)}
          </Text>
        </View>

        {summary.totalOverdue > 0 && (
          <View className="flex-row items-center justify-between">
            <Text className="text-base text-error">Atrasado</Text>
            <Text className="text-lg font-semibold text-error">
              {formatCurrency(summary.totalOverdue)}
            </Text>
          </View>
        )}

        <View className="border-t border-border pt-4 mt-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-base text-muted">Total de Lançamentos</Text>
            <Text className="text-lg font-semibold text-foreground">
              {summary.expenseCount}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
