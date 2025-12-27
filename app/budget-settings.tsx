import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useBudget } from "@/hooks/use-budget";
import { ExpenseCategory } from "@/types/expense";

const CATEGORIES: ExpenseCategory[] = [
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

export default function BudgetSettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { settings, updateCategoryLimit } = useBudget();
  const [limits, setLimits] = useState(settings.defaultCategoryLimits);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setSaving(true);
    try {
      for (const category of CATEGORIES) {
        await updateCategoryLimit(category, limits[category]);
      }

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert("Sucesso", "Metas atualizadas com sucesso!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar as metas");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <View className="flex-1">
        <View className="flex-row items-center px-4 py-3 border-b border-border">
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              router.back();
            }}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <Text className="text-xl font-bold text-foreground ml-3">
            Configurar Metas
          </Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20 }}>
          <View className="gap-6">
            <View className="bg-primary/10 rounded-xl p-4">
              <Text className="text-sm text-foreground">
                💡 <Text className="font-semibold">Dica:</Text> Defina metas mensais para cada
                categoria de gastos. O aplicativo irá alertá-lo quando você atingir 80% ou
                ultrapassar a meta estabelecida.
              </Text>
            </View>

            <View className="gap-4">
              {CATEGORIES.map((category) => (
                <View
                  key={category}
                  className="bg-surface rounded-xl p-4 border border-border"
                >
                  <Text className="text-base font-semibold text-foreground mb-2">
                    {category}
                  </Text>

                  <View className="flex-row items-center gap-2">
                    <Text className="text-foreground font-medium">R$</Text>
                    <TextInput
                      className="flex-1 bg-background rounded-lg px-3 py-2 text-foreground border border-border"
                      placeholder="0,00"
                      placeholderTextColor={colors.muted}
                      keyboardType="numeric"
                      value={limits[category]?.toString() || ""}
                      onChangeText={(text) => {
                        const value = parseFloat(text.replace(/[^0-9.]/g, "")) || 0;
                        setLimits((prev) => ({ ...prev, [category]: value }));
                      }}
                    />
                  </View>
                </View>
              ))}
            </View>

            <View className="gap-3 pb-6">
              <Pressable
                onPress={handleSave}
                disabled={saving}
                style={({ pressed }) => [
                  {
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                    opacity: saving ? 0.6 : 1,
                  },
                ]}
              >
                <View className="bg-primary rounded-xl py-3">
                  <Text className="text-base text-background text-center font-bold">
                    {saving ? "Salvando..." : "Salvar Metas"}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={() => router.back()}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <View className="bg-surface rounded-xl py-3 border border-border">
                  <Text className="text-base text-foreground text-center font-semibold">
                    Cancelar
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
