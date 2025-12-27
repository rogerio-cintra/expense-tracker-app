import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { DatePicker } from "@/components/date-picker";
import { CategorySelector } from "@/components/category-selector";
import { ImageAttachments } from "@/components/image-attachments";
import { useExpenses } from "@/hooks/use-expenses";
import { useColors } from "@/hooks/use-colors";
import { ExpenseFormData, ExpenseResponsible, ExpenseStatus } from "@/types/expense";
import { cn } from "@/lib/utils";

const RESPONSIBLE_OPTIONS: ExpenseResponsible[] = [
  "Casa Camila",
  "Casa Rogério",
  "Cartões Camila",
  "Cartões Rogério",
  "Camila",
  "Rogério",
];

const STATUS_OPTIONS: { value: ExpenseStatus; label: string }[] = [
  { value: "pago", label: "Pago" },
  { value: "pendente", label: "Pendente" },
  { value: "atrasado", label: "Atrasado" },
];

export default function EditExpenseScreen() {
  const router = useRouter();
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { expenses, updateExpense, deleteExpense } = useExpenses();
  const [loading, setLoading] = useState(false);

  const expense = expenses.find((e) => e.id === id);
  const [attachments, setAttachments] = useState<string[]>([]);

  const [formData, setFormData] = useState<ExpenseFormData>({
    description: "",
    personalValue: "",
    companyValue: "",
    date: new Date(),
    responsible: "Casa Camila",
    status: "pendente",
    category: "Outros",
    notes: "",
  });

  useEffect(() => {
    if (expense) {
      setFormData({
        description: expense.description,
        personalValue: expense.personalValue.toString(),
        companyValue: expense.companyValue.toString(),
        date: new Date(expense.date),
        responsible: expense.responsible,
        status: expense.status,
        category: expense.category,
        notes: expense.notes || "",
      });
      setAttachments(expense.attachments || []);
    }
  }, [expense]);

  const handleSubmit = async () => {
    if (!formData.description.trim()) {
      Alert.alert("Erro", "Por favor, informe a descrição da despesa.");
      return;
    }

    if (!formData.personalValue && !formData.companyValue) {
      Alert.alert("Erro", "Por favor, informe pelo menos um valor (pessoal ou empresa).");
      return;
    }

    try {
      setLoading(true);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      await updateExpense(id!, formData, attachments);

      Alert.alert("Sucesso", "Despesa atualizada com sucesso!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível atualizar a despesa. Tente novamente.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Excluir Despesa",
      "Tem certeza que deseja excluir esta despesa? Esta ação não pode ser desfeita.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
              await deleteExpense(id!);
              router.back();
            } catch (error) {
              Alert.alert("Erro", "Não foi possível excluir a despesa.");
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const formatDateForDisplay = (date: Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  if (!expense) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-muted">Despesa não encontrada</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View className="flex-1">
        <View className="px-4 pt-4 pb-3 flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <IconSymbol name="chevron.left.forwardslash.chevron.right" size={24} color={colors.foreground} />
          </Pressable>
          <Text className="text-xl font-bold text-foreground">Editar Despesa</Text>
          <Pressable
            onPress={handleDelete}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <IconSymbol name="trash" size={24} color={colors.error} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
          <View className="gap-6">
            <View className="gap-4">
              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Descrição *
                </Text>
                <TextInput
                  className="bg-surface rounded-xl px-4 py-3 border border-border text-foreground"
                  placeholder="Ex: Supermercado, Aluguel, etc."
                  placeholderTextColor={colors.muted}
                  value={formData.description}
                  onChangeText={(text) =>
                    setFormData((prev) => ({ ...prev, description: text }))
                  }
                />
              </View>

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-foreground mb-2">
                    Valor Pessoal
                  </Text>
                  <TextInput
                    className="bg-surface rounded-xl px-4 py-3 border border-border text-foreground"
                    placeholder="R$ 0,00"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                    value={formData.personalValue}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, personalValue: text }))
                    }
                  />
                </View>

                <View className="flex-1">
                  <Text className="text-sm font-semibold text-foreground mb-2">
                    Valor Empresa
                  </Text>
                  <TextInput
                    className="bg-surface rounded-xl px-4 py-3 border border-border text-foreground"
                    placeholder="R$ 0,00"
                    placeholderTextColor={colors.muted}
                    keyboardType="decimal-pad"
                    value={formData.companyValue}
                    onChangeText={(text) =>
                      setFormData((prev) => ({ ...prev, companyValue: text }))
                    }
                  />
                </View>
              </View>

              <DatePicker
                label="Data *"
                value={formData.date}
                onChange={(date) => setFormData((prev) => ({ ...prev, date }))}
              />

              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Responsável *
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {RESPONSIBLE_OPTIONS.map((option) => (
                    <Pressable
                      key={option}
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setFormData((prev) => ({ ...prev, responsible: option }));
                      }}
                      style={({ pressed }) => [
                        {
                          opacity: pressed ? 0.7 : 1,
                        },
                      ]}
                    >
                      <View
                        className={cn(
                          "px-4 py-2 rounded-full border",
                          formData.responsible === option
                            ? "bg-primary border-primary"
                            : "bg-surface border-border"
                        )}
                      >
                        <Text
                          className={cn(
                            "text-sm font-medium",
                            formData.responsible === option
                              ? "text-background"
                              : "text-foreground"
                          )}
                        >
                          {option}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Status *
                </Text>
                <View className="flex-row gap-2">
                  {STATUS_OPTIONS.map((option) => (
                    <Pressable
                      key={option.value}
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setFormData((prev) => ({ ...prev, status: option.value }));
                      }}
                      style={({ pressed }) => [
                        {
                          opacity: pressed ? 0.7 : 1,
                        },
                      ]}
                    >
                      <View
                        className={cn(
                          "px-4 py-2 rounded-full border flex-1",
                          formData.status === option.value
                            ? "bg-primary border-primary"
                            : "bg-surface border-border"
                        )}
                      >
                        <Text
                          className={cn(
                            "text-sm font-medium",
                            formData.status === option.value
                              ? "text-background"
                              : "text-foreground"
                          )}
                        >
                          {option.label}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>

              <CategorySelector
                label="Categoria *"
                value={formData.category}
                onChange={(category) => setFormData((prev) => ({ ...prev, category }))}
              />

              <View>
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Observações
                </Text>
                <TextInput
                  className="bg-surface rounded-xl px-4 py-3 border border-border text-foreground"
                  placeholder="Informações adicionais (opcional)"
                  placeholderTextColor={colors.muted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  value={formData.notes}
                  onChangeText={(text) =>
                    setFormData((prev) => ({ ...prev, notes: text }))
                  }
                />
              </View>

              <ImageAttachments
                attachments={attachments}
                onAttachmentsChange={setAttachments}
                maxImages={5}
              />
            </View>

            <Pressable
              onPress={handleSubmit}
              disabled={loading}
              style={({ pressed }) => [
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: loading ? 0.5 : 1,
                },
              ]}
            >
              <View className="bg-primary rounded-xl py-4 items-center">
                <Text className="text-background font-bold text-base">
                  {loading ? "Salvando..." : "Salvar Alterações"}
                </Text>
              </View>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
