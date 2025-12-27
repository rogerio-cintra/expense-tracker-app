import { View, Text, ScrollView, Pressable, Platform, Alert, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useRouter } from "expo-router";
import { useRecurringExpenses } from "@/hooks/use-recurring-expenses";
import { RecurringExpense } from "@/types/recurring-expense";
import { Switch } from "react-native";

export default function RecurringExpensesScreen() {
  const router = useRouter();
  const colors = useColors();
  const { recurringExpenses, loading, deleteRecurringExpense, toggleRecurringExpense } =
    useRecurringExpenses();

  const handleDelete = (id: string, description: string) => {
    Alert.alert(
      "Excluir Recorrência",
      `Tem certeza que deseja excluir "${description}"? As despesas já criadas não serão afetadas.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRecurringExpense(id);
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
            } catch (error) {
              Alert.alert("Erro", "Não foi possível excluir a recorrência.");
            }
          },
        },
      ]
    );
  };

  const getFrequencyLabel = (frequency: string) => {
    const labels: Record<string, string> = {
      monthly: "Mensal",
      weekly: "Semanal",
      yearly: "Anual",
    };
    return labels[frequency] || frequency;
  };

  const RecurringCard = ({ recurring }: { recurring: RecurringExpense }) => {
    const total = recurring.personalValue + recurring.companyValue;

    return (
      <View className="bg-surface rounded-2xl p-4 border border-border">
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1 mr-3">
            <Text className="text-lg font-semibold text-foreground mb-1">
              {recurring.description}
            </Text>
            <Text className="text-sm text-muted">
              {getFrequencyLabel(recurring.frequency)} · {recurring.category}
            </Text>
          </View>

          <View className="items-end">
            <Text className="text-xl font-bold text-foreground">
              {total.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between pt-3 border-t border-border">
          <View className="flex-row items-center gap-2">
            <Text className="text-sm text-muted">
              {recurring.isActive ? "Ativa" : "Pausada"}
            </Text>
            <Switch
              value={recurring.isActive}
              onValueChange={async () => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                await toggleRecurringExpense(recurring.id);
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#ffffff"
            />
          </View>

          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              handleDelete(recurring.id, recurring.description);
            }}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View className="w-9 h-9 rounded-full bg-error/20 items-center justify-center">
              <IconSymbol name="trash" size={18} color={colors.error} />
            </View>
          </Pressable>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
        <View className="gap-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground mb-2">
                Despesas Recorrentes
              </Text>
              <Text className="text-base text-muted">
                Gerencie contas que se repetem todo mês
              </Text>
            </View>

            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                router.push("/add-recurring");
              }}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <View className="w-12 h-12 rounded-full bg-primary items-center justify-center">
                <Text className="text-2xl text-background font-bold">+</Text>
              </View>
            </Pressable>
          </View>

          {recurringExpenses.length === 0 ? (
            <View className="bg-surface rounded-2xl p-8 border border-border items-center">
              <IconSymbol name="house.fill" size={48} color={colors.muted} />
              <Text className="text-lg font-semibold text-foreground mt-4 mb-2">
                Nenhuma Despesa Recorrente
              </Text>
              <Text className="text-sm text-muted text-center">
                Adicione contas que se repetem mensalmente como aluguel, internet e assinaturas
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {recurringExpenses.map((recurring) => (
                <RecurringCard key={recurring.id} recurring={recurring} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
