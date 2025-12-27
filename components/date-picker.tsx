import { View, Text, Pressable, Platform, Modal } from "react-native";
import { useState } from "react";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  className?: string;
}

export function DatePicker({ label, value, onChange, className }: DatePickerProps) {
  const colors = useColors();
  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(value);

  const formatDateForDisplay = (date: Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(date);
  };

  const handleOpenPicker = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedDate(value);
    setShowPicker(true);
  };

  const handleConfirm = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onChange(selectedDate);
    setShowPicker(false);
  };

  const handleCancel = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowPicker(false);
  };

  const adjustDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const adjustMonth = (months: number) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + months);
    setSelectedDate(newDate);
  };

  const adjustYear = (years: number) => {
    const newDate = new Date(selectedDate);
    newDate.setFullYear(newDate.getFullYear() + years);
    setSelectedDate(newDate);
  };

  const setToday = () => {
    setSelectedDate(new Date());
  };

  return (
    <View className={className}>
      <Text className="text-sm font-semibold text-foreground mb-2">{label}</Text>
      <Pressable
        onPress={handleOpenPicker}
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
      >
        <View className="bg-surface rounded-xl px-4 py-3 border border-border flex-row items-center justify-between">
          <Text className="text-foreground">{formatDateForDisplay(value)}</Text>
          <IconSymbol name="calendar" size={20} color={colors.muted} />
        </View>
      </Pressable>

      <Modal
        visible={showPicker}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <Pressable
          className="flex-1 bg-black/50 items-center justify-center"
          onPress={handleCancel}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            <View className="bg-background rounded-3xl p-6 mx-4 shadow-lg border border-border min-w-[320px]">
              <Text className="text-xl font-bold text-foreground mb-6 text-center">
                Selecionar Data
              </Text>

              <View className="gap-6 mb-6">
                {/* Ano */}
                <View>
                  <Text className="text-xs text-muted mb-2 text-center">Ano</Text>
                  <View className="flex-row items-center justify-between">
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        adjustYear(-1);
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                    >
                      <View className="bg-surface rounded-xl p-3 border border-border">
                        <IconSymbol name="chevron.left.forwardslash.chevron.right" size={20} color={colors.foreground} />
                      </View>
                    </Pressable>
                    <Text className="text-2xl font-bold text-foreground">
                      {selectedDate.getFullYear()}
                    </Text>
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        adjustYear(1);
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                    >
                      <View className="bg-surface rounded-xl p-3 border border-border">
                        <IconSymbol name="chevron.right" size={20} color={colors.foreground} />
                      </View>
                    </Pressable>
                  </View>
                </View>

                {/* Mês */}
                <View>
                  <Text className="text-xs text-muted mb-2 text-center">Mês</Text>
                  <View className="flex-row items-center justify-between">
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        adjustMonth(-1);
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                    >
                      <View className="bg-surface rounded-xl p-3 border border-border">
                        <IconSymbol name="chevron.left.forwardslash.chevron.right" size={20} color={colors.foreground} />
                      </View>
                    </Pressable>
                    <Text className="text-2xl font-bold text-foreground">
                      {new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(
                        selectedDate
                      )}
                    </Text>
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        adjustMonth(1);
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                    >
                      <View className="bg-surface rounded-xl p-3 border border-border">
                        <IconSymbol name="chevron.right" size={20} color={colors.foreground} />
                      </View>
                    </Pressable>
                  </View>
                </View>

                {/* Dia */}
                <View>
                  <Text className="text-xs text-muted mb-2 text-center">Dia</Text>
                  <View className="flex-row items-center justify-between">
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        adjustDate(-1);
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                    >
                      <View className="bg-surface rounded-xl p-3 border border-border">
                        <IconSymbol name="chevron.left.forwardslash.chevron.right" size={20} color={colors.foreground} />
                      </View>
                    </Pressable>
                    <Text className="text-2xl font-bold text-foreground">
                      {selectedDate.getDate()}
                    </Text>
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }
                        adjustDate(1);
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.5 : 1 }]}
                    >
                      <View className="bg-surface rounded-xl p-3 border border-border">
                        <IconSymbol name="chevron.right" size={20} color={colors.foreground} />
                      </View>
                    </Pressable>
                  </View>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  if (Platform.OS !== "web") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  setToday();
                }}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <View className="bg-surface rounded-xl py-2 mb-4 border border-border">
                  <Text className="text-sm text-foreground text-center font-medium">
                    Hoje
                  </Text>
                </View>
              </Pressable>

              <View className="flex-row gap-3">
                <Pressable
                  onPress={handleCancel}
                  style={({ pressed }) => [
                    { opacity: pressed ? 0.7 : 1 },
                    { flex: 1 },
                  ]}
                >
                  <View className="bg-surface rounded-xl py-3 border border-border">
                    <Text className="text-base text-foreground text-center font-semibold">
                      Cancelar
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={handleConfirm}
                  style={({ pressed }) => [
                    { transform: [{ scale: pressed ? 0.97 : 1 }] },
                    { flex: 1 },
                  ]}
                >
                  <View className="bg-primary rounded-xl py-3">
                    <Text className="text-base text-background text-center font-bold">
                      Confirmar
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
