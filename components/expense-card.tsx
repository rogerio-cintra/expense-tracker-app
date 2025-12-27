import { View, Text, Pressable, Platform } from "react-native";
import { IconSymbol } from "./ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useShare } from "@/hooks/use-share";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Expense } from "@/types/expense";
import { StatusBadge } from "./status-badge";
import { cn } from "@/lib/utils";

interface ExpenseCardProps {
  expense: Expense;
  onPress?: () => void;
  className?: string;
}

export function ExpenseCard({ expense, onPress, className }: ExpenseCardProps) {
  const router = useRouter();
  const colors = useColors();
  const { shareExpense } = useShare();
  
  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (onPress) {
      onPress();
    } else {
      router.push(`/edit-expense?id=${expense.id}`);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  const totalValue = expense.personalValue + expense.companyValue;

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed, hovered }: any) => [
        {
          opacity: pressed ? 0.7 : hovered ? 0.95 : 1,
          cursor: 'pointer',
        },
      ]}
    >
      <View
        className={cn(
          "bg-surface rounded-2xl p-4 border border-border shadow-sm",
          className
        )}
      >
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1 mr-2">
            <Text
              className="text-base font-semibold text-foreground mb-1"
              numberOfLines={2}
            >
              {expense.description}
            </Text>
            <Text className="text-sm text-muted">{expense.responsible}</Text>
          </View>
          <StatusBadge status={expense.status} />
        </View>

        <View className="flex-row items-center justify-between mt-2">
          <View className="flex-row items-center gap-2">
            <Text className="text-xs text-muted">{formatDate(expense.date)}</Text>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                shareExpense(expense);
              }}
              style={({ pressed, hovered }: any) => [{ opacity: pressed ? 0.7 : hovered ? 0.8 : 1, cursor: 'pointer' }]}
            >
              <View className="w-7 h-7 rounded-full bg-primary/20 items-center justify-center">
                <IconSymbol name="paperplane.fill" size={14} color={colors.primary} />
              </View>
            </Pressable>
          </View>
          <Text className="text-lg font-bold text-foreground">
            {formatCurrency(totalValue)}
          </Text>
        </View>

        {expense.notes && (
          <Text className="text-xs text-muted mt-2" numberOfLines={1}>
            {expense.notes}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
