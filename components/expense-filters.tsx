import { View, Text, Pressable, Modal, ScrollView, Platform } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { ExpenseFilters, ExpenseResponsible, ExpenseStatus, ExpenseCategory } from "@/types/expense";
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

const CATEGORY_OPTIONS: ExpenseCategory[] = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Saúde",
  "Educação",
  "Lazer",
  "Vestuário",
  "Serviços",
  "Outros",
];

const MONTHS = [
  { value: 0, label: "Janeiro" },
  { value: 1, label: "Fevereiro" },
  { value: 2, label: "Março" },
  { value: 3, label: "Abril" },
  { value: 4, label: "Maio" },
  { value: 5, label: "Junho" },
  { value: 6, label: "Julho" },
  { value: 7, label: "Agosto" },
  { value: 8, label: "Setembro" },
  { value: 9, label: "Outubro" },
  { value: 10, label: "Novembro" },
  { value: 11, label: "Dezembro" },
];

interface ExpenseFiltersProps {
  filters: ExpenseFilters;
  onFiltersChange: (filters: ExpenseFilters) => void;
  activeFilterCount: number;
}

export function ExpenseFiltersComponent({ filters, onFiltersChange, activeFilterCount }: ExpenseFiltersProps) {
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);
  const [tempFilters, setTempFilters] = useState<ExpenseFilters>(filters);

  const handleOpenModal = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTempFilters(filters);
    setShowModal(true);
  };

  const handleApplyFilters = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onFiltersChange(tempFilters);
    setShowModal(false);
  };

  const handleClearFilters = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const emptyFilters: ExpenseFilters = {};
    setTempFilters(emptyFilters);
    onFiltersChange(emptyFilters);
    setShowModal(false);
  };

  const setMonthYear = (month: number, year: number) => {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);
    setTempFilters((prev) => ({ ...prev, startDate, endDate }));
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => currentYear - i);

  return (
    <>
      <Pressable
        onPress={handleOpenModal}
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
      >
        <View className="flex-row items-center gap-3 bg-surface rounded-xl px-6 py-4 border border-border shadow-sm">
          <IconSymbol name="magnifyingglass" size={24} color={colors.foreground} />
          <Text className="text-foreground text-base font-medium flex-1">Filtrar despesas</Text>
          {activeFilterCount > 0 && (
            <View className="bg-primary rounded-full w-7 h-7 items-center justify-center">
              <Text className="text-background text-sm font-bold">{activeFilterCount}</Text>
            </View>
          )}
        </View>
      </Pressable>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-3xl max-h-[90%] min-h-[500px]">
            <View className="flex-row items-center justify-between p-6 border-b border-border">
              <Text className="text-2xl font-bold text-foreground">Filtros</Text>
              <Pressable
                onPress={() => setShowModal(false)}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <IconSymbol name="xmark" size={28} color={colors.foreground} />
              </Pressable>
            </View>

            <ScrollView className="flex-1 p-6" contentContainerStyle={{ gap: 32, paddingBottom: 24 }}>
              {/* Período */}
              <View>
                <Text className="text-lg font-semibold text-foreground mb-4">Período</Text>
                <View className="gap-4">
                  {years.map((year) => (
                    <View key={year}>
                      <Text className="text-base font-semibold text-muted mb-3">{year}</Text>
                      <View className="flex-row flex-wrap gap-3">
                        {MONTHS.map((month) => {
                          const isSelected =
                            tempFilters.startDate &&
                            tempFilters.endDate &&
                            tempFilters.startDate.getMonth() === month.value &&
                            tempFilters.startDate.getFullYear() === year;

                          return (
                            <Pressable
                              key={`${year}-${month.value}`}
                              onPress={() => {
                                if (Platform.OS !== "web") {
                                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                }
                                setMonthYear(month.value, year);
                              }}
                              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                            >
                              <View
                                className={cn(
                                  "px-4 py-3 rounded-lg border min-w-[70px] items-center",
                                  isSelected ? "bg-primary border-primary" : "bg-surface border-border"
                                )}
                              >
                                <Text
                                  className={cn(
                                    "text-sm font-semibold",
                                    isSelected ? "text-background" : "text-foreground"
                                  )}
                                >
                                  {month.label.substring(0, 3)}
                                </Text>
                              </View>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* Responsável */}
              <View>
                <Text className="text-lg font-semibold text-foreground mb-4">Responsável</Text>
                <View className="flex-row flex-wrap gap-3">
                  {RESPONSIBLE_OPTIONS.map((option) => (
                    <Pressable
                      key={option}
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setTempFilters((prev) => ({
                          ...prev,
                          responsible: prev.responsible === option ? undefined : option,
                        }));
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    >
                      <View
                        className={cn(
                          "px-5 py-3 rounded-full border",
                          tempFilters.responsible === option
                            ? "bg-primary border-primary"
                            : "bg-surface border-border"
                        )}
                      >
                        <Text
                          className={cn(
                            "text-base font-medium",
                            tempFilters.responsible === option ? "text-background" : "text-foreground"
                          )}
                        >
                          {option}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Status */}
              <View>
                <Text className="text-lg font-semibold text-foreground mb-4">Status</Text>
                <View className="flex-row gap-3">
                  {STATUS_OPTIONS.map((option) => (
                    <Pressable
                      key={option.value}
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setTempFilters((prev) => ({
                          ...prev,
                          status: prev.status === option.value ? undefined : option.value,
                        }));
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, flex: 1 }]}
                    >
                      <View
                        className={cn(
                          "px-5 py-3 rounded-full border",
                          tempFilters.status === option.value
                            ? "bg-primary border-primary"
                            : "bg-surface border-border"
                        )}
                      >
                        <Text
                          className={cn(
                            "text-sm font-medium text-center",
                            tempFilters.status === option.value ? "text-background" : "text-foreground"
                          )}
                        >
                          {option.label}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Categoria */}
              <View>
                <Text className="text-base font-semibold text-foreground mb-3">Categoria</Text>
                <View className="flex-row flex-wrap gap-2">
                  {CATEGORY_OPTIONS.map((option) => (
                    <Pressable
                      key={option}
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        setTempFilters((prev) => ({
                          ...prev,
                          category: prev.category === option ? undefined : option,
                        }));
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    >
                      <View
                        className={cn(
                          "px-5 py-3 rounded-full border",
                          tempFilters.category === option
                            ? "bg-primary border-primary"
                            : "bg-surface border-border"
                        )}
                      >
                        <Text
                          className={cn(
                            "text-base font-medium",
                            tempFilters.category === option ? "text-background" : "text-foreground"
                          )}
                        >
                          {option}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View className="p-4 border-t border-border gap-3">
              <Pressable
                onPress={handleClearFilters}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <View className="bg-surface rounded-xl py-3 border border-border">
                  <Text className="text-base text-foreground text-center font-semibold">Limpar Filtros</Text>
                </View>
              </Pressable>

              <Pressable
                onPress={handleApplyFilters}
                style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.97 : 1 }] }]}
              >
                <View className="bg-primary rounded-xl py-3">
                  <Text className="text-base text-background text-center font-bold">Aplicar Filtros</Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
