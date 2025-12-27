import { View, Text, ScrollView, TextInput, Pressable, Platform, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { CategorySelector } from "@/components/category-selector";
import { DatePicker } from "@/components/date-picker";
import { useColors } from "@/hooks/use-colors";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useRecurringExpenses } from "@/hooks/use-recurring-expenses";
import { RecurringExpenseFormData, RecurringFrequency } from "@/types/recurring-expense";
import { ExpenseCategory } from "@/types/expense";

const RESPONSAVEIS = ["João", "Maria", "Ambos"];
const FREQUENCIES: { value: RecurringFrequency; label: string }[] = [
  { value: "monthly", label: "Mensal" },
  { value: "weekly", label: "Semanal" },
  { value: "yearly", label: "Anual" },
];

export default function AddRecurringScreen() {
  const router = useRouter();
  const colors = useColors();
  const { addRecurringExpense } = useRecurringExpenses();

  const [formData, setFormData] = useState<RecurringExpenseFormData>({
    description: "",
    personalValue: "",
    companyValue: "",
    responsible: "João",
    category: "Outros" as ExpenseCategory,
    frequency: "monthly",
    startDate: new Date(),
    dayOfMonth: new Date().getDate(),
    notes: "",
  });

  const handleSubmit = async () => {
    if (!formData.description.trim()) {
      Alert.alert("Atenção", "Por favor, preencha a descrição.");
      return;
    }

    if (!formData.personalValue && !formData.companyValue) {
      Alert.alert("Atenção", "Por favor, preencha pelo menos um valor.");
      return;
    }

    try {
      await addRecurringExpense(formData);

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert("Sucesso", "Despesa recorrente criada com sucesso!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível criar a despesa recorrente.");
      console.error(error);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
        <View className="gap-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-foreground mb-2">
                Nova Despesa Recorrente
              </Text>
              <Text className="text-base text-muted">
                Configure uma despesa que se repete automaticamente
              </Text>
            </View>

            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
                router.back();
              }}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="w-10 h-10 rounded-full bg-surface items-center justify-center">
                <IconSymbol name="chevron.right" size={20} color={colors.foreground} />
              </View>
            </Pressable>
          </View>

          <View className="bg-surface rounded-2xl p-4 border border-border gap-4">
            <View>
              <Text className="text-sm font-semibold text-foreground mb-2">Descrição *</Text>
              <TextInput
                className="bg-background border border-border rounded-xl px-4 py-3 text-base text-foreground"
                placeholder="Ex: Aluguel, Netflix, Internet..."
                placeholderTextColor={colors.muted}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
              />
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground mb-2">Valor Pessoal</Text>
                <TextInput
                  className="bg-background border border-border rounded-xl px-4 py-3 text-base text-foreground"
                  placeholder="R$ 0,00"
                  placeholderTextColor={colors.muted}
                  keyboardType="numeric"
                  value={formData.personalValue}
                  onChangeText={(text) => setFormData({ ...formData, personalValue: text })}
                />
              </View>

              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground mb-2">Valor Empresa</Text>
                <TextInput
                  className="bg-background border border-border rounded-xl px-4 py-3 text-base text-foreground"
                  placeholder="R$ 0,00"
                  placeholderTextColor={colors.muted}
                  keyboardType="numeric"
                  value={formData.companyValue}
                  onChangeText={(text) => setFormData({ ...formData, companyValue: text })}
                />
              </View>
            </View>

            <View>
              <Text className="text-sm font-semibold text-foreground mb-2">Frequência</Text>
              <View className="flex-row gap-2">
                {FREQUENCIES.map((freq) => (
                  <Pressable
                    key={freq.value}
                    onPress={() => {
                      if (Platform.OS !== "web") {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      setFormData({ ...formData, frequency: freq.value });
                    }}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    className="flex-1"
                  >
                    <View
                      className={`py-3 px-4 rounded-xl border ${
                        formData.frequency === freq.value
                          ? "bg-primary/20 border-primary"
                          : "bg-background border-border"
                      }`}
                    >
                      <Text
                        className={`text-sm font-semibold text-center ${
                          formData.frequency === freq.value ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {freq.label}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>

            <DatePicker
              label="Data de Início"
              value={formData.startDate}
              onChange={(date: Date) => setFormData({ ...formData, startDate: date })}
            />

            {formData.frequency === "monthly" && (
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">Dia do Mês</Text>
                <TextInput
                  className="bg-background border border-border rounded-xl px-4 py-3 text-base text-foreground"
                  placeholder="1-31"
                  placeholderTextColor={colors.muted}
                  keyboardType="numeric"
                  value={formData.dayOfMonth?.toString() || ""}
                  onChangeText={(text) =>
                    setFormData({ ...formData, dayOfMonth: parseInt(text) || undefined })
                  }
                />
              </View>
            )}

            <View>
              <Text className="text-sm font-semibold text-foreground mb-2">Responsável</Text>
              <View className="flex-row gap-2">
                {RESPONSAVEIS.map((resp) => (
                  <Pressable
                    key={resp}
                    onPress={() => {
                      if (Platform.OS !== "web") {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }
                      setFormData({ ...formData, responsible: resp });
                    }}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    className="flex-1"
                  >
                    <View
                      className={`py-3 px-4 rounded-xl border ${
                        formData.responsible === resp
                          ? "bg-primary/20 border-primary"
                          : "bg-background border-border"
                      }`}
                    >
                      <Text
                        className={`text-sm font-semibold text-center ${
                          formData.responsible === resp ? "text-primary" : "text-foreground"
                        }`}
                      >
                        {resp}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>

            <CategorySelector
              label="Categoria"
              value={formData.category}
              onChange={(category: ExpenseCategory) => setFormData({ ...formData, category })}
            />

            <View>
              <Text className="text-sm font-semibold text-foreground mb-2">Observações</Text>
              <TextInput
                className="bg-background border border-border rounded-xl px-4 py-3 text-base text-foreground"
                placeholder="Observações adicionais..."
                placeholderTextColor={colors.muted}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={formData.notes}
                onChangeText={(text) => setFormData({ ...formData, notes: text })}
              />
            </View>
          </View>

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
          >
            <View className="bg-primary rounded-2xl py-4 items-center">
              <Text className="text-lg font-bold text-background">Salvar Recorrência</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
